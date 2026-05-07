package com.suryashakti.ui

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.suryashakti.data.DailyLog
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch

class ChatbotViewModel : ViewModel() {

    private val _chatMessages = MutableStateFlow<List<ChatMessage>>(emptyList())
    val chatMessages: StateFlow<List<ChatMessage>> = _chatMessages.asStateFlow()

    init {
        _chatMessages.value = listOf(
            ChatMessage("assistant", "Hello! I am your Surya-Shakti assistant. Ask me anything about your energy usage, savings, or general solar tips!")
        )
    }

    fun sendMessage(message: String, recentLogs: List<DailyLog>) {
        val userMsg = ChatMessage("user", message)
        _chatMessages.value = _chatMessages.value + userMsg

        viewModelScope.launch {
            // Note: Replace "YOUR_API_KEY" with the actual Gemini API key provided by the user/system
            // You can use the official Google GenAI SDK for Android
            val assistantResponse = simulateGeminiResponse(message, recentLogs)
            _chatMessages.value = _chatMessages.value + ChatMessage("assistant", assistantResponse)
        }
    }

    private suspend fun simulateGeminiResponse(message: String, logs: List<DailyLog>): String {
        // Here you would integrate the Gemini SDK e.g.:
        // val generativeModel = GenerativeModel(modelName = "gemini-pro", apiKey = BuildConfig.GEMINI_API_KEY)
        // val response = generativeModel.generateContent(message)
        // return response.text
        return "This is a placeholder response from Gemini. To enable real responses, integrate the generativeai package and insert your API key."
    }
}

data class ChatMessage(val role: String, val content: String)
