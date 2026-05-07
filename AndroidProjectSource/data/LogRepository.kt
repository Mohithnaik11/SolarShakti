package com.suryashakti.data

import kotlinx.coroutines.flow.Flow

class LogRepository(private val dailyLogDao: DailyLogDao) {

    val allLogs: Flow<List<DailyLog>> = dailyLogDao.getAllLogs()

    suspend fun insertOrUpdateLog(log: DailyLog) {
        // Simple logic: if a log exists for today, we replace it (Room REPLACE strategy via same primary key would need the ID)
        val existing = dailyLogDao.getLogByDate(log.date)
        if (existing != null) {
            dailyLogDao.insertLog(log.copy(id = existing.id))
        } else {
            dailyLogDao.insertLog(log)
        }
    }

    suspend fun getLogForToday(todayDateStr: String): DailyLog? {
        return dailyLogDao.getLogByDate(todayDateStr)
    }

    fun getLogsSince(dateFrom: String): Flow<List<DailyLog>> {
        return dailyLogDao.getLogsSince(dateFrom)
    }
}
