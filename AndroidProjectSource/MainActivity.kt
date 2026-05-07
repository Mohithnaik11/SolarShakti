package com.suryashakti

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.compose.foundation.layout.padding
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.lifecycle.viewmodel.compose.viewModel
import androidx.lifecycle.ViewModel
import androidx.lifecycle.ViewModelProvider
import com.suryashakti.ui.*

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        
        val app = application as SuryaShaktiApplication
        val repository = app.repository
        
        setContent {
            MaterialTheme(
                colorScheme = darkColorScheme(
                    primary = androidx.compose.ui.graphics.Color.Yellow,
                    background = androidx.compose.ui.graphics.Color(0xFF0A0A0A),
                    surface = androidx.compose.ui.graphics.Color(0xFF121212)
                )
            ) {
                val dashboardViewModel: DashboardViewModel = viewModel(
                    factory = object : ViewModelProvider.Factory {
                        override fun <T : ViewModel> create(modelClass: Class<T>): T {
                            return DashboardViewModel(repository) as T
                        }
                    }
                )
                val chatbotViewModel: ChatbotViewModel = viewModel()
                
                MainScreen(dashboardViewModel, chatbotViewModel)
            }
        }
    }
}

@Composable
fun MainScreen(dashboardViewModel: DashboardViewModel, chatbotViewModel: ChatbotViewModel) {
    var selectedTab by remember { mutableStateOf(0) }
    
    Scaffold(
        bottomBar = {
            NavigationBar(containerColor = MaterialTheme.colorScheme.surface) {
                NavigationBarItem(
                    selected = selectedTab == 0,
                    onClick = { selectedTab = 0 },
                    icon = { Text("Dashboard") }
                )
                NavigationBarItem(
                    selected = selectedTab == 1,
                    onClick = { selectedTab = 1 },
                    icon = { Text("Report") }
                )
                NavigationBarItem(
                    selected = selectedTab == 2,
                    onClick = { selectedTab = 2 },
                    icon = { Text("Assistant") }
                )
            }
        }
    ) { paddingValues ->
        Surface(modifier = Modifier.padding(paddingValues)) {
            when (selectedTab) {
                0 -> DashboardScreen(dashboardViewModel)
                1 -> ReportScreen(dashboardViewModel)
                2 -> {
                    val logs by dashboardViewModel.past30DaysLogs.collectAsStateWithLifecycle()
                    ChatbotScreen(chatbotViewModel, logs)
                }
            }
        }
    }
}
