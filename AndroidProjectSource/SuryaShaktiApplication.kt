package com.suryashakti

import android.app.Application
import android.app.NotificationChannel
import android.app.NotificationManager
import android.content.Context
import android.os.Build
import com.suryashakti.data.AppDatabase
import com.suryashakti.data.LogRepository

class SuryaShaktiApplication : Application() {

    val database by lazy { AppDatabase.getDatabase(this) }
    val repository by lazy { LogRepository(database.dailyLogDao()) }

    override fun onCreate() {
        super.onCreate()
        createNotificationChannel()
    }

    private fun createNotificationChannel() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            val name = "Surya-Shakti Notifications"
            val descriptionText = "Notifications for peak sun hours"
            val importance = NotificationManager.IMPORTANCE_DEFAULT
            val channel = NotificationChannel("SURYA_SHAKTI_CHANNEL", name, importance).apply {
                description = descriptionText
            }
            val notificationManager: NotificationManager =
                getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
            notificationManager.createNotificationChannel(channel)
        }
    }
}
