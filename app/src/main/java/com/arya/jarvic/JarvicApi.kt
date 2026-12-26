package com.arya.jarvic

import org.json.JSONArray
import org.json.JSONObject
import java.net.HttpURLConnection
import java.net.URL

/** Lightweight HTTP client; no additional networking dependency is bundled in the APK. */
object JarvicApi {
    private val baseUrl: String get() = BuildConfig.HURRY_BACKEND_URL.trim().trimEnd('/')
    private val token: String get() = BuildConfig.HURRY_SYNC_TOKEN
    val isConfigured: Boolean get() = baseUrl.isNotBlank()

    fun chat(messages: List<ChatMessage>): String? {
        if (!isConfigured) return null
        val body = JSONObject().put("messages", JSONArray().apply {
            messages.takeLast(12).forEach { put(JSONObject().put("role", if (it.fromUser) "user" else "assistant").put("content", it.text)) }
        })
        val response = request("POST", "/chat", body)
        return response?.optString("reply")?.takeIf { it.isNotBlank() }
    }

    fun pushSync(messages: List<ChatMessage>) {
        if (!isConfigured || token.isBlank()) return
        val body = JSONObject().put("profileId", "personal").put("messages", JSONArray().apply {
            messages.takeLast(100).forEach { put(JSONObject().put("text", it.text).put("fromUser", it.fromUser)) }
        })
        request("POST", "/sync/push", body)
    }

    fun pullSync(): List<ChatMessage> {
        if (!isConfigured || token.isBlank()) return emptyList()
        val result = request("GET", "/sync/pull?profileId=personal", null) ?: return emptyList()
        val arr = result.optJSONArray("messages") ?: return emptyList()
        return buildList {
            for (i in 0 until arr.length()) {
                val item = arr.optJSONObject(i) ?: continue
                add(ChatMessage(item.optString("text"), item.optBoolean("fromUser")))
            }
        }
    }

    private fun request(method: String, path: String, body: JSONObject?): JSONObject? {
        var connection: HttpURLConnection? = null
        return try {
            connection = (URL(baseUrl + path).openConnection() as HttpURLConnection).apply {
                requestMethod = method
                connectTimeout = 10_000
                readTimeout = 20_000
                setRequestProperty("Accept", "application/json")
                if (token.isNotBlank()) setRequestProperty("Authorization", "Bearer $token")
                if (body != null) {
                    doOutput = true
                    setRequestProperty("Content-Type", "application/json; charset=utf-8")
                    outputStream.use { it.write(body.toString().toByteArray(Charsets.UTF_8)) }
                }
            }
            val code = connection.responseCode
            val stream = if (code in 200..299) connection.inputStream else connection.errorStream
            val text = stream?.bufferedReader()?.use { it.readText() }.orEmpty()
            if (code in 200..299 && text.isNotBlank()) JSONObject(text) else null
        } catch (_: Exception) { null }
        finally { connection?.disconnect() }
    }
}
