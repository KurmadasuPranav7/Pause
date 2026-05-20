package com.pause

object AccessibilityManager {

    var allowUntil = 0L
    var lastPackage: String? = null

    fun allowTemporarily() {
        allowUntil = System.currentTimeMillis() + 30000
    }

    fun isAllowed(): Boolean {
        return System.currentTimeMillis() < allowUntil
    }
}