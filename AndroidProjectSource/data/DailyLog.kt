package com.suryashakti.data

import androidx.room.Entity
import androidx.room.PrimaryKey
import java.time.LocalDate

@Entity(tableName = "daily_logs")
data class DailyLog(
    @PrimaryKey(autoGenerate = true)
    val id: Int = 0,
    val date: String, // Stored as ISO string YYYY-MM-DD
    val generationKwh: Double,
    val consumptionKwh: Double,
    val netKwh: Double,
    val savingsTotalInr: Double,
    val exportTotalInr: Double,
    val weatherCondition: String // SUNNY, CLOUDY, PARTLY_CLOUDY
)
