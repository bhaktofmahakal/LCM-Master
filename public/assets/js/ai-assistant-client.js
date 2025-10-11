/**
 * AI Assistant Client for LCM Master Pro
 * Frontend integration with AI backend
 */

class AIAssistantClient {
    constructor() {
        this.isOpen = false;
        this.conversationHistory = [];
        this.currentSessionId = null;
        this.userId = null;
        this.isProcessingMessage = false; // Prevent duplicate messages
        
        this.initializeEventListeners();
    }
    
    initializeEventListeners() {
        // AI Assistant button
        document.getElementById('aiAssistantBtn')?.addEventListener('click', () => {
            this.toggleAssistant();
        });
        
        // Send message button
        document.getElementById('sendAIMessage')?.addEventListener('click', () => {
            this.sendMessage();
        });
        
        // Enter key to send message (only when input is focused)
        const aiInput = document.getElementById('aiInput');
        aiInput?.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                e.stopPropagation();
                this.sendMessage();
            }
        });
        
        // Prevent all key events from bubbling when AI input is focused
        aiInput?.addEventListener('keydown', (e) => {
            e.stopPropagation();
        });
        
        aiInput?.addEventListener('keyup', (e) => {
            e.stopPropagation();
        });
        
        // Quick question buttons
        document.querySelectorAll('.quick-question-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                this.sendQuickQuestion(btn.textContent);
            });
        });
        
        // Close modal
        document.getElementById('closeAIAssistant')?.addEventListener('click', () => {
            this.closeAssistant();
        });
    }
    
    toggleAssistant() {
        if (this.isOpen) {
            this.closeAssistant();
        } else {
            this.openAssistant();
        }
    }
    
    openAssistant() {
        if (this.isOpen) {
            return;
        }
        
        const modal = document.getElementById('aiAssistantModal');
        const overlay = document.getElementById('modalOverlay');
        
        if (modal && overlay) {
            
            modal.style.display = 'block';
            modal.style.visibility = 'visible';
            overlay.style.display = 'flex';
            overlay.classList.add('active');
            this.isOpen = true;
            
            // Focus on input
            setTimeout(() => {
                document.getElementById('aiInput')?.focus();
            }, 300);
            
            // Play UI sound
            if (soundEngine) {
                soundEngine.playUISound('pop');
            }
            
            // Clear all messages completely
            this.clearConversation();
            
            // Load fresh welcome message
            this.loadConversationHistory();
        }
    }
    
    closeAssistant() {
        const modal = document.getElementById('aiAssistantModal');
        const overlay = document.getElementById('modalOverlay');
        
        if (modal && overlay) {
            modal.style.display = 'none';
            overlay.style.display = 'none';
            overlay.classList.remove('active');
            this.isOpen = false;
            
            // Clear any pending processing state
            this.historyLoaded = false;
            
            // Play UI sound
            if (soundEngine) {
                soundEngine.playUISound('click');
            }
        }
    }
    
    async sendMessage() {
        // Prevent duplicate messages
        if (this.isProcessingMessage) {
            return;
        }
        
        const input = document.getElementById('aiInput');
        const message = input?.value.trim();
        
        if (!message) return;
        
        // Set processing flag
        this.isProcessingMessage = true;
        
        // Clear input immediately
        input.value = '';
        
        // Add user message to UI
        this.addMessageToUI('user', message);
        
        // Show typing indicator
        this.showTypingIndicator();
        
        try {
            // Send to backend
            const response = await this.callAIAPI(message);
            
            // Remove typing indicator
            this.hideTypingIndicator();
            
            // Add AI response to UI
            this.addMessageToUI('assistant', response);
            
            // Save to history
            this.conversationHistory.push({ user: message, ai: response });
            
            // Play success sound
            if (soundEngine) {
                soundEngine.playUISound('pop');
            }
            
        } catch (error) {
            console.error('AI Assistant Error:', error);
            this.hideTypingIndicator();
            this.addMessageToUI('assistant', 'Sorry, I\'m having trouble right now. Please try again in a moment.');
            
            // Play error sound
            if (soundEngine) {
                soundEngine.playIncorrectAnswer('gentle');
            }
        } finally {
            // Reset processing flag after a short delay
            setTimeout(() => {
                this.isProcessingMessage = false;
            }, 500);
        }
    }
    
    async sendQuickQuestion(question) {
        // Prevent sending if already processing
        if (this.isProcessingMessage) {
            return;
        }
        
        // Set processing flag
        this.isProcessingMessage = true;
        
        // Add user message to UI (the quick question)
        this.addMessageToUI('user', question);
        
        // Show typing indicator
        this.showTypingIndicator();
        
        try {
            // Send to backend directly without adding to UI again
            const response = await this.callAIAPI(question);
            
            // Remove typing indicator
            this.hideTypingIndicator();
            
            // Add AI response to UI
            this.addMessageToUI('assistant', response);
            
            // Save to history
            this.conversationHistory.push({ user: question, ai: response });
            
            // Play success sound
            if (soundEngine) {
                soundEngine.playUISound('pop');
            }
            
        } catch (error) {
            console.error('AI Assistant Error:', error);
            this.hideTypingIndicator();
            this.addMessageToUI('assistant', 'Sorry, I\'m having trouble right now. Please try again in a moment.');
            
            // Play error sound
            if (soundEngine) {
                soundEngine.playIncorrectAnswer('gentle');
            }
        } finally {
            // Reset processing flag after a short delay
            setTimeout(() => {
                this.isProcessingMessage = false;
            }, 500);
        }
    }
    
    resetApiCallCounter() {
        const now = Date.now();
        // Reset counter every 60 seconds
        if (now - this.lastResetTime > 60000) {
            this.apiCallCount = 0;
            this.lastResetTime = now;
        }
    }
    
    async callAIAPI(message, context = {}) {
        try {
            const response = await fetch('/api/ai-assistant.php', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    message: message,
                    context: context,
                    session_id: this.currentSessionId,
                    user_id: this.userId
                })
            });

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const data = await response.json();
            
            if (data.success) {
                return data.response;
            } else {
                throw new Error(data.error || 'AI Assistant error');
            }
        } catch (error) {
            console.error('AI API Error:', error);
            return 'Sorry, I\'m having trouble connecting right now. Please try again in a moment.';
        }
    }
    
    addMessageToUI(sender, message) {
        const messagesContainer = document.getElementById('aiMessages');
        if (!messagesContainer) return;
        
        const messageDiv = document.createElement('div');
        messageDiv.className = `ai-message ${sender}`;
        
        const avatar = sender === 'user' ? 
            '<i data-lucide="user"></i>' : 
            '<i data-lucide="bot"></i>';
        
        messageDiv.innerHTML = `
            <div class="message-avatar">${avatar}</div>
            <div class="message-content">
                ${this.formatMessage(message)}
            </div>
        `;
        
        messagesContainer.appendChild(messageDiv);
        
        // Initialize icons for new message
        if (typeof lucide !== 'undefined') {
            lucide.createIcons();
        }
        
        // Scroll to bottom
        messagesContainer.scrollTop = messagesContainer.scrollHeight;
        
        // Animate in
        requestAnimationFrame(() => {
            messageDiv.style.opacity = '0';
            messageDiv.style.transform = 'translateY(20px)';
            messageDiv.style.transition = 'all 0.3s ease';
            
            requestAnimationFrame(() => {
                messageDiv.style.opacity = '1';
                messageDiv.style.transform = 'translateY(0)';
            });
        });
    }
    
    formatMessage(message) {
        // Convert markdown-style formatting
        return message
            .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
            .replace(/\*(.*?)\*/g, '<em>$1</em>')
            .replace(/`(.*?)`/g, '<code>$1</code>')
            .replace(/\n/g, '<br>')
            .replace(/(\d+\.\s)/g, '<br>$1'); // Line breaks for numbered lists
    }
    
    showTypingIndicator() {
        const messagesContainer = document.getElementById('aiMessages');
        if (!messagesContainer) return;
        
        const typingDiv = document.createElement('div');
        typingDiv.className = 'ai-message assistant typing-indicator';
        typingDiv.id = 'typingIndicator';
        
        typingDiv.innerHTML = `
            <div class="message-avatar"><i data-lucide="bot"></i></div>
            <div class="message-content">
                <div class="typing-dots">
                    <span></span><span></span><span></span>
                </div>
            </div>
        `;
        
        messagesContainer.appendChild(typingDiv);
        
        // Initialize icons
        if (typeof lucide !== 'undefined') {
            lucide.createIcons();
        }
        
        // Scroll to bottom
        messagesContainer.scrollTop = messagesContainer.scrollHeight;
    }
    
    hideTypingIndicator() {
        const typingIndicator = document.getElementById('typingIndicator');
        if (typingIndicator) {
            typingIndicator.remove();
        }
    }
    
    async loadConversationHistory() {
        // Start fresh each session to prevent issues
        // Add welcome message only
        this.addMessageToUI('assistant', 'Hi! I\'m your AI math assistant. I can help you with LCM problems, explain step-by-step solutions, and answer any questions about least common multiples. What would you like to learn today?');
    }
    
    // Get context-aware help for current question
    async getQuestionHelp(num1, num2, userAnswer = null) {
        const context = {
            current_question: { num1, num2, user_answer: userAnswer },
            difficulty: window.game?.gameState?.selectedDifficulty,
            user_progress: {
                correct_answers: window.game?.gameState?.correctAnswers || 0,
                total_attempts: window.game?.gameState?.totalAnswers || 0
            }
        };
        
        let message = `I need help finding the LCM of ${num1} and ${num2}. Can you explain step-by-step?`;
        
        if (userAnswer !== null) {
            message += ` I answered ${userAnswer}, but I'm not sure if it's correct.`;
        }
        
        // Open assistant if not already open
        if (!this.isOpen) {
            this.openAssistant();
        }
        
        // Add message to input and send
        const input = document.getElementById('aiInput');
        if (input) {
            input.value = message;
            await this.sendMessage();
        }
    }
    
    // Set current game session context
    setGameContext(sessionId, userId) {
        this.currentSessionId = sessionId;
        this.userId = userId;
    }
    
    // Clear conversation
    clearConversation() {
        const messagesContainer = document.getElementById('aiMessages');
        if (messagesContainer) {
            // Clear all messages completely
            messagesContainer.innerHTML = '';
        }
        this.conversationHistory = [];
    }
    
}

// Initialize AI Assistant
document.addEventListener('DOMContentLoaded', () => {
    window.aiAssistant = new AIAssistantClient();
});

