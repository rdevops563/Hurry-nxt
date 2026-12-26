package com.arya.jarvic

import android.content.Context
import android.content.Intent
import android.net.Uri
import android.provider.AlarmClock
import android.provider.Settings

/** Explicit, user-triggered Android intents. No hidden taps or Accessibility automation. */
object AndroidActionRouter {
    fun handle(context: Context, raw: String): String? {
        val q = raw.trim().lowercase()
        return try {
            when {
                q.matches(Regex("(open|launch) (chrome|browser)")) -> launchPackage(context, "com.android.chrome", "Chrome")
                q.matches(Regex("(open|launch) youtube")) -> launchPackage(context, "com.google.android.youtube", "YouTube")
                q.matches(Regex("(open|launch) whatsapp")) -> launchPackage(context, "com.whatsapp", "WhatsApp")
                q.matches(Regex("(open|show) settings")) -> {
                    context.startActivity(Intent(Settings.ACTION_SETTINGS).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)); "Opening Android Settings."
                }
                q.matches(Regex("(open|launch) camera")) -> {
                    context.startActivity(Intent("android.media.action.IMAGE_CAPTURE").addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)); "Opening Camera."
                }
                q.startsWith("call ") -> {
                    val number = raw.substringAfter(' ').trim()
                    if (number.isBlank() || !number.matches(Regex("[+0-9() .-]{5,25}"))) {
                        "Please say a phone number for now. Contact-name lookup is not enabled in this build."
                    } else {
                        context.startActivity(Intent(Intent.ACTION_DIAL, Uri.parse("tel:${Uri.encode(number)}")).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK))
                        "Opening the dialer. Please review the number and place the call."
                    }
                }
                q.startsWith("open https://") || q.startsWith("open http://") -> {
                    val url = raw.substringAfter(' ', "").trim()
                    context.startActivity(Intent(Intent.ACTION_VIEW, Uri.parse(url)).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)); "Opening the link."
                }
                q.startsWith("set alarm") -> {
                    val time = Regex("(\\d{1,2})(?::(\\d{2}))?").find(q)
                    if (time == null) "Please say a time, for example: set alarm 6:30." else {
                        val hour = time.groupValues[1].toInt().coerceIn(0, 23)
                        val minute = time.groupValues[2].ifBlank { "0" }.toInt().coerceIn(0, 59)
                        context.startActivity(Intent(AlarmClock.ACTION_SET_ALARM).putExtra(AlarmClock.EXTRA_HOUR, hour).putExtra(AlarmClock.EXTRA_MINUTES, minute).putExtra(AlarmClock.EXTRA_MESSAGE, "HURRY reminder").addFlags(Intent.FLAG_ACTIVITY_NEW_TASK))
                        "Opening the alarm confirmation screen for %02d:%02d.".format(hour, minute)
                    }
                }
                else -> null
            }
        } catch (_: Exception) { "I couldn't open that app or action on this device. Please check that the app is installed." }
    }

    private fun launchPackage(context: Context, packageName: String, label: String): String {
        val intent = context.packageManager.getLaunchIntentForPackage(packageName)
            ?: return "$label is not installed on this device."
        context.startActivity(intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK))
        return "Opening $label."
    }
}
