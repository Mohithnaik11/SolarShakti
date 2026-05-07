package com.suryashakti.ui

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.suryashakti.data.DailyLog
import com.suryashakti.data.LogRepository
import kotlinx.coroutines.flow.SharingStarted
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.stateIn
import kotlinx.coroutines.launch
import java.time.LocalDate
import java.time.format.DateTimeFormatter

class DashboardViewModel(private val repository: LogRepository) : ViewModel() {

    private val todayStr = LocalDate.now().format(DateTimeFormatter.ISO_DATE)

    // Expose past 30 days data for the dashboard
    val past30DaysLogs: StateFlow<List<DailyLog>> = repository.getLogsSince(
        LocalDate.now().minusDays(30).format(DateTimeFormatter.ISO_DATE)
    ).stateIn(
        scope = viewModelScope,
        started = SharingStarted.WhileSubscribed(5000),
        initialValue = emptyList()
    )

    fun addReading(generation: Double, consumption: Double, weather: String) {
        viewModelScope.launch {
            val netKwh = consumption - generation
            var savings = 0.0
            var export = 0.0

            val unitRate = 8.0
            val exportRate = 3.0

            if (netKwh > 0) {
                savings = generation * unitRate
            } else {
                savings = consumption * unitRate
                export = Math.abs(netKwh) * exportRate
            }

            val log = DailyLog(
                date = todayStr,
                generationKwh = generation,
                consumptionKwh = consumption,
                netKwh = netKwh,
                savingsTotalInr = savings,
                exportTotalInr = export,
                weatherCondition = weather
            )
            
            repository.insertOrUpdateLog(log)
        }
    }
}
