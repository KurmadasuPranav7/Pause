package com.pause

import android.content.Intent
import android.content.pm.PackageManager
import android.util.Log

import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod

class PauseModule(
    reactContext: ReactApplicationContext
) : ReactContextBaseJavaModule(reactContext) {

    override fun getName(): String {
        return "PauseModule"
    }

    @ReactMethod
    fun continueToApp(packageName: String) {

        Log.d("PAUSE_MODULE", "continueToApp called")

        AccessibilityManager.allowTemporarily()

        val pm: PackageManager =
            reactApplicationContext.packageManager

        val intent =
            pm.getLaunchIntentForPackage(packageName)

        if (intent != null) {

            intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)

            reactApplicationContext.startActivity(intent)

        } else {

            Log.d("PAUSE_MODULE", "APP NOT FOUND")
        }
    }
}