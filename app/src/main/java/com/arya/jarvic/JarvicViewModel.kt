package com.arya.jarvic

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext

class JarvicViewModel : ViewModel() {
    private val _messages = MutableStateFlow(listOf(ChatMessage("Hello! Main HURRY hoon. Aap mujhse Hindi ya English mein baat kar sakte hain.", false)))
    val messages = _messages.asStateFlow()
    private val _busy = MutableStateFlow(false)
    val busy = _busy.asStateFlow()
    private val _connection = MutableStateFlow(if (JarvicApi.isConfigured) "Cloud sync configured" else "Offline/basic mode")
    val connection = _connection.asStateFlow()

    init {
        if (JarvicApi.isConfigured) viewModelScope.launch(Dispatchers.IO) {
            val remote = JarvicApi.pullSync()
            if (remote.isNotEmpty()) _messages.value = remote
        }
    }


    fun sendLocal(command: String, result: String) {
        if (_busy.value) return
        _messages.value = _messages.value + ChatMessage(command, true) + ChatMessage(result, false)
        viewModelScope.launch(Dispatchers.IO) { JarvicApi.pushSync(_messages.value) }
    }

    fun send(text: String) {
        val clean = text.trim()
        if (clean.isEmpty() || _busy.value) return
        val history = _messages.value + ChatMessage(clean, true)
        _messages.value = history
        _busy.value = true
        viewModelScope.launch {
            try {
                val answer = withContext(Dispatchers.IO) { JarvicApi.chat(history) } ?: getOfflineResponse(clean)
                _messages.value = _messages.value + ChatMessage(answer, false)
                withContext(Dispatchers.IO) { JarvicApi.pushSync(_messages.value) }
            } catch (_: Exception) {
                _messages.value = _messages.value + ChatMessage("Abhi response nahi mil paya. Internet aur backend configuration check karein.", false)
            } finally { _busy.value = false }
        }
    }

    private fun getOfflineResponse(message: String): String {
        val q = message.lowercase()
        return when {
            listOf("hello", "hi", "hey", "namaste", "नमस्ते").any(q::contains) -> "Hello! Main HURRY hoon. Aaj kya karna hai?"
            listOf("your name", "tumhara naam", "naam kya").any(q::contains) -> "Mera naam HURRY hai, aapka personal assistant."
            listOf("time", "samay", "kitne baje").any(q::contains) -> "Abhi ${java.text.SimpleDateFormat("hh:mm a", java.util.Locale.getDefault()).format(java.util.Date())} baj rahe hain."
            listOf("date", "today", "aaj ki date").any(q::contains) -> "Aaj ${java.text.SimpleDateFormat("dd MMMM yyyy", java.util.Locale.getDefault()).format(java.util.Date())} hai."
            listOf("how are you", "kaise ho").any(q::contains) -> "Main ready hoon! Aap bataiye."
            else -> "Main basic offline mode mein hoon. Full AI ke liye HURRY backend URL configure karein; cloud AI provider backend par set hota hai."
        }
    }
}
