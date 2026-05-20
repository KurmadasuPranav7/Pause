package com.pause

import android.accessibilityservice.AccessibilityService
import android.util.Log
import android.view.accessibility.AccessibilityEvent
import android.content.Intent

class PauseAccessibilityService : AccessibilityService() {
    private var lastLaunchTime = 0L
    private var lastPackage: String? = null

    private val blockedApps = setOf(
        "com.whatsapp"
    )

    override fun onServiceConnected() {
        super.onServiceConnected()

        Log.d("APP_TRACK", "SERVICE CONNECTED")
    }

    override fun onAccessibilityEvent(event: AccessibilityEvent?) {

        if (event?.eventType != AccessibilityEvent.TYPE_WINDOW_STATE_CHANGED){
            return
        }

        val pkg = event.packageName?.toString() ?: return
        if (pkg == lastPackage) return

        lastPackage = pkg
        if (pkg == packageName) return

        Log.d("APP_TRACK", "Opened app: $pkg")


        if (AccessibilityManager.isAllowed()){
            Log.d("APP_TRACK", "TEMPORARILY ALLOWED")
            return
        }

        val now = System.currentTimeMillis()

        if (now - lastLaunchTime < 1000){
            return
        }

        lastLaunchTime = now

        if (pkg in blockedApps){

            val intent = Intent(this, MainActivity::class.java)
            intent.putExtra("TARGET_PACKAGE", pkg)
            intent.putExtra("OPEN_PAUSE", true)

            intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
            intent.addFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP)
            intent.addFlags(Intent.FLAG_ACTIVITY_CLEAR_TOP)
            startActivity(intent)
        }
    }


    override fun onInterrupt() {}
}