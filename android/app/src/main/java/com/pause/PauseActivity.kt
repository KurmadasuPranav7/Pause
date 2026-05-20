package com.pause

import android.os.Bundle
import android.widget.TextView
import androidx.appcompat.app.AppCompatActivity

class PauseActivity : AppCompatActivity() {

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        val textView = TextView(this)
        textView.text = "Take a Breath"

        textView.textSize = 30f

        setContentView(textView)
    }
}