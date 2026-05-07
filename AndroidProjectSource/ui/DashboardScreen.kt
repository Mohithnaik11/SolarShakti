package com.suryashakti.ui

import androidx.compose.foundation.Canvas
import androidx.compose.foundation.layout.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.unit.dp
import androidx.lifecycle.compose.collectAsStateWithLifecycle

@Composable
fun DashboardScreen(viewModel: DashboardViewModel) {
    val logs by viewModel.past30DaysLogs.collectAsStateWithLifecycle()
    val todayLog = logs.lastOrNull { it.date == java.time.LocalDate.now().toString() }

    val todayScore = if (todayLog == null || todayLog.consumptionKwh == 0.0) 0 
                     else Math.min(100, ((todayLog.generationKwh / todayLog.consumptionKwh) * 100).toInt())

    Column(
        modifier = Modifier
            .fillMaxSize()
            .padding(16.dp),
        horizontalAlignment = Alignment.CenterHorizontally
    ) {
        Text("Today's Independence", style = MaterialTheme.typography.titleMedium)
        
        Spacer(modifier = Modifier.height(16.dp))
        
        // Circular Progress Bar Custom View
        Box(contentAlignment = Alignment.Center, modifier = Modifier.size(200.dp)) {
            Canvas(modifier = Modifier.fillMaxSize()) {
                drawCircle(
                    color = Color.DarkGray,
                    style = Stroke(width = 16.dp.toPx())
                )
                drawArc(
                    color = Color.Yellow,
                    startAngle = -90f,
                    sweepAngle = 360f * (todayScore / 100f),
                    useCenter = false,
                    style = Stroke(width = 16.dp.toPx(), cap = StrokeCap.Round)
                )
            }
            Text(
                text = "$todayScore%",
                style = MaterialTheme.typography.displayMedium,
                color = Color.White
            )
        }

        Spacer(modifier = Modifier.height(32.dp))

        // Metrics...
        Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceEvenly) {
            MetricCard("Generated", "${todayLog?.generationKwh ?: 0.0} kWh")
            MetricCard("Consumed", "${todayLog?.consumptionKwh ?: 0.0} kWh")
        }
    }
}

@Composable
fun MetricCard(title: String, value: String) {
    Card(
        colors = CardDefaults.cardColors(containerColor = Color(0xFF1E1E1E)),
        modifier = Modifier.padding(8.dp)
    ) {
        Column(modifier = Modifier.padding(16.dp), horizontalAlignment = Alignment.CenterHorizontally) {
            Text(title, color = Color.Gray, style = MaterialTheme.typography.labelSmall)
            Spacer(modifier = Modifier.height(8.dp))
            Text(value, color = Color.Yellow, style = MaterialTheme.typography.titleLarge)
        }
    }
}
