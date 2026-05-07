package com.suryashakti.notifications

import android.content.Context
import android.util.Log
import androidx.core.app.NotificationCompat
import androidx.core.app.NotificationManagerCompat
import androidx.work.Worker
import androidx.work.WorkerParameters

class PeakHourWorker(context: Context, workerParams: WorkerParameters) :
    Worker(context, workerParams) {

    override fun doWork(): Result {
        Log.d("PeakHourWorker", "Doing work: Sending peak hour notification")
        sendNotification(
            "High Sun: Ideal time for heavy appliances",
            "Solar generation is peaking! Run your washing machine or water pump now to maximize savings."
        )
        return Result.success()
    }

    private fun sendNotification(title: String, content: String) {
        val notificationId = 101
        // Ensure channel is created in Application class for API 26+
        val builder = NotificationCompat.Builder(applicationContext, "SURYA_SHAKTI_CHANNEL")
            .setSmallIcon(android.R.drawable.ic_dialog_info) // Placeholder
            .setContentTitle(title)
            .setContentText(content)
            .setPriority(NotificationCompat.PRIORITY_DEFAULT)
            .setAutoCancel(true)

        try {
            with(NotificationManagerCompat.from(applicationContext)) {
                // Must handle runtime permissions on API 33+
                notify(notificationId, builder.build())
            }
        } catch (e: SecurityException) {
            Log.e("PeakHourWorker", "Missing notification permissions", e)
        }
    }
}
