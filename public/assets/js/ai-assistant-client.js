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
        
        // Visual Analysis Enhancement - Like Leeco AI
        this.visualContext = {};
        this.hoveredElement = null;
        this.screenAnalysisEnabled = true;
        this.autoAnalyzeTimeout = null;
        
        this.initializeEventListeners();
        this.initializeVisualAnalysis();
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
        document.getElementById('aiInput')?.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                e.stopPropagation();
                this.sendMessage();
            }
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
            
            // Load conversation history if available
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
            
            // Play UI sound
            if (soundEngine) {
                soundEngine.playUISound('click');
            }
        }
    }
    
    async sendMessage() {
        const input = document.getElementById('aiInput');
        const message = input?.value.trim();
        
        if (!message) return;
        
        // Clear input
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
        }
    }
    
    async sendQuickQuestion(question) {
        document.getElementById('aiInput').value = question;
        await this.sendMessage();
    }
    
    async callAIAPI(message, context = {}) {
        // Include selected content if available
        if (this.selectedContent) {
            context.selected_text = this.selectedContent.text;
            context.selected_numbers = this.selectedContent.numbers;
        }
        
        const response = await fetch('game-api.php', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                action: 'ai_chat',
                message: message,
                context: context,
                session_id: this.currentSessionId,
                user_id: this.userId
            })
        });
        
        if (!response.ok) {
            throw new Error('Network response was not ok');
        }
        
        const data = await response.json();
        
        if (!data.success) {
            throw new Error(data.message || 'AI request failed');
        }
        
        return data.response;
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
        try {
            const response = await fetch('game-api.php', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    action: 'get_ai_history',
                    user_id: this.userId,
                    limit: 5
                })
            });
            
            if (response.ok) {
                const data = await response.json();
                if (data.success && data.history) {
                    // Clear existing messages except welcome message
                    const messagesContainer = document.getElementById('aiMessages');
                    const welcomeMessage = messagesContainer?.querySelector('.ai-message.assistant');
                    if (messagesContainer) {
                        messagesContainer.innerHTML = '';
                        if (welcomeMessage) {
                            messagesContainer.appendChild(welcomeMessage);
                        }
                    }
                    
                    // Add history messages
                    data.history.reverse().forEach(item => {
                        this.addMessageToUI('user', item.user_message);
                        this.addMessageToUI('assistant', item.ai_response);
                    });
                }
            }
        } catch (error) {
            console.warn('Could not load conversation history:', error);
        }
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
            // Keep only the welcome message
            const welcomeMessage = messagesContainer.querySelector('.ai-message.assistant');
            messagesContainer.innerHTML = '';
            if (welcomeMessage) {
                messagesContainer.appendChild(welcomeMessage);
            }
        }
        this.conversationHistory = [];
    }
    
    // ===== VISUAL ANALYSIS ENHANCEMENT - LIKE LEECO AI =====
    
    initializeVisualAnalysis() {
        this.setupHoverDetection();
        this.setupScreenContextAnalysis();
        this.addVisualAnalysisUI();
    }
    
    setupHoverDetection() {
        // Detect hover on mathematical elements, questions, or numbers
        document.addEventListener('mouseover', (e) => {
            if (!this.screenAnalysisEnabled) return;
            
            const target = e.target;
            const mathElement = this.detectMathematicalContent(target);
            
            if (mathElement) {
                this.hoveredElement = mathElement;
                this.analyzeHoveredContent(mathElement);
            }
        });
        
        document.addEventListener('mouseout', (e) => {
            if (this.hoveredElement && !e.relatedTarget?.contains?.(this.hoveredElement.element)) {
                this.hoveredElement = null;
                this.clearAutoAnalysis();
            }
        });
    }
    
    detectMathematicalContent(element) {
        // Check if element or its content contains mathematical information
        const text = element.textContent?.trim() || '';
        const className = element.className?.toString() || '';
        const id = element.id?.toString() || '';
        
        // Patterns to detect mathematical content
        const mathPatterns = [
            /\b\d+\b/g, // Numbers
            /LCM|lcm/i, // LCM related
            /multiple|factor|prime/i, // Math terms
            /find|solve|calculate/i, // Action words
        ];
        
        // Check for specific game elements
        const isMathElement = 
            className.includes('question') ||
            className.includes('number') ||
            className.includes('problem') ||
            className.includes('answer') ||
            id.includes('num') ||
            mathPatterns.some(pattern => pattern.test(text));
            
        if (isMathElement) {
            return {
                element: element,
                text: text,
                type: this.classifyMathContent(element, text),
                numbers: this.extractNumbers(text),
                context: this.getElementContext(element)
            };
        }
        
        return null;
    }
    
    classifyMathContent(element, text) {
        const className = element.className?.toString() || '';
        
        if (className.includes('question')) return 'question';
        if (className.includes('answer')) return 'answer';
        if (className.includes('number')) return 'number';
        if (/\d+\s*(and|&)\s*\d+/.test(text)) return 'number_pair';
        if (/LCM|lcm/i.test(text)) return 'lcm_reference';
        if (/\b\d+\b/.test(text)) return 'numeric';
        
        return 'general_math';
    }
    
    extractNumbers(text) {
        const matches = text.match(/\b\d+\b/g);
        return matches ? matches.map(num => parseInt(num)) : [];
    }
    
    getElementContext(element) {
        // Get surrounding context
        const parent = element.parentElement;
        const siblings = parent ? Array.from(parent.children) : [];
        const context = {
            parent: parent?.tagName || '',
            siblings: siblings.length,
            position: siblings.indexOf(element),
            nearbyText: this.getNearbyText(element)
        };
        
        return context;
    }
    
    getNearbyText(element, radius = 2) {
        const walker = document.createTreeWalker(
            document.body,
            NodeFilter.SHOW_TEXT,
            null,
            false
        );
        
        const textNodes = [];
        let node;
        while (node = walker.nextNode()) {
            textNodes.push(node);
        }
        
        const elementIndex = textNodes.findIndex(node => 
            element.contains(node) || node.parentElement === element
        );
        
        if (elementIndex === -1) return '';
        
        const start = Math.max(0, elementIndex - radius);
        const end = Math.min(textNodes.length, elementIndex + radius + 1);
        
        return textNodes.slice(start, end)
            .map(node => node.textContent?.trim())
            .filter(text => text)
            .join(' ');
    }
    
    analyzeHoveredContent(mathElement) {
        // Clear previous timeout
        if (this.autoAnalyzeTimeout) {
            clearTimeout(this.autoAnalyzeTimeout);
        }
        
        // Auto-analyze after hover delay
        this.autoAnalyzeTimeout = setTimeout(() => {
            this.performVisualAnalysis(mathElement);
        }, 1000); // 1 second hover delay
    }
    
    async performVisualAnalysis(mathElement) {
        if (!this.isOpen) return;
        
        const analysisPrompt = this.generateAnalysisPrompt(mathElement);
        
        try {
            // Show analysis indicator
            this.showAnalysisIndicator();
            
            // Send analysis request to AI
            const response = await this.callAIAPI(analysisPrompt);
            
            // Hide analysis indicator  
            this.hideAnalysisIndicator();
            
            // Add analysis result to conversation
            this.addMessageToUI('assistant', response);
            
            // Play success sound
            if (soundEngine) {
                soundEngine.playUISound('sparkle');
            }
            
        } catch (error) {
            console.error('Visual Analysis Error:', error);
            this.hideAnalysisIndicator();
        }
    }
    
    generateAnalysisPrompt(mathElement) {
        const { text, type, numbers, context } = mathElement;
        
        let prompt = `🔍 I can see you're looking at: "${text}"\n\n`;
        
        switch (type) {
            case 'number_pair':
                if (numbers.length >= 2) {
                    prompt += `This looks like a pair of numbers (${numbers[0]} and ${numbers[1]}). Would you like me to:\n`;
                    prompt += `• Find the LCM of ${numbers[0]} and ${numbers[1]}\n`;
                    prompt += `• Explain the step-by-step process\n`;
                    prompt += `• Show different methods to solve this`;
                }
                break;
                
            case 'question':
                prompt += `This appears to be a mathematical question. Let me help you understand and solve it step-by-step.`;
                break;
                
            case 'number':
            case 'numeric':
                if (numbers.length > 0) {
                    prompt += `I see the number ${numbers[0]}. This could be part of an LCM problem. `;
                    prompt += `Are you trying to find multiples of ${numbers[0]} or working with LCM calculations?`;
                }
                break;
                
            case 'lcm_reference':
                prompt += `I see LCM mentioned! Let me explain what LCM means and how to calculate it with examples.`;
                break;
                
            default:
                prompt += `Let me analyze this mathematical content and provide relevant help.`;
        }
        
        return prompt;
    }
    
    setupScreenContextAnalysis() {
        // Add selection listener for selected text only
        document.addEventListener('selectionchange', () => {
            this.handleTextSelection();
        });
        
        // Lightweight analysis - only when needed
        this.screenAnalysisEnabled = true;
    }
    
    handleTextSelection() {
        const selection = window.getSelection();
        const selectedText = selection.toString().trim();
        
        if (selectedText && selectedText.length > 0) {
            this.selectedContent = {
                text: selectedText,
                element: selection.anchorNode?.parentElement,
                type: 'selected_text',
                numbers: this.extractNumbers(selectedText),
                timestamp: Date.now()
            };
            
            // Show visual feedback for selection
            if (this.screenAnalysisEnabled && this.isOpen) {
                this.showSelectionFeedback(selectedText);
            }
        } else {
            this.selectedContent = null;
        }
    }
    
    showSelectionFeedback(text) {
        // Provide visual feedback when text is selected
        const mathNumbers = this.extractNumbers(text);
        if (mathNumbers.length > 0) {
            this.showQuickTooltip(`🔍 I can see numbers: ${mathNumbers.join(', ')}. Ask me about LCM!`);
        } else if (/LCM|lcm/i.test(text)) {
            this.showQuickTooltip(`🔍 I can help with LCM calculations!`);
        }
    }
    
    showQuickTooltip(message) {
        // Create a temporary tooltip
        const tooltip = document.createElement('div');
        tooltip.className = 'ai-selection-tooltip';
        tooltip.textContent = message;
        tooltip.style.cssText = `
            position: fixed;
            top: 10px;
            right: 10px;
            background: rgba(59, 130, 246, 0.9);
            color: white;
            padding: 8px 12px;
            border-radius: 6px;
            font-size: 12px;
            z-index: 10000;
            transition: all 0.3s ease;
        `;
        
        document.body.appendChild(tooltip);
        
        setTimeout(() => {
            tooltip.style.opacity = '0';
            setTimeout(() => tooltip.remove(), 300);
        }, 2000);
    }
    
    updateVisualContext() {
        this.visualContext = {
            currentNumbers: this.scanForNumbers(),
            currentQuestions: this.scanForQuestions(),
            gameState: this.getGameState(),
            userActivity: this.detectUserActivity(),
            timestamp: Date.now()
        };
    }
    
    scanForNumbers() {
        const numbers = [];
        const elements = document.querySelectorAll('*');
        
        elements.forEach(element => {
            const text = element.textContent?.trim() || '';
            const foundNumbers = this.extractNumbers(text);
            
            if (foundNumbers.length > 0) {
                numbers.push(...foundNumbers.map(num => ({
                    value: num,
                    element: element,
                    context: element.className || element.id || 'unknown'
                })));
            }
        });
        
        return numbers.slice(0, 20); // Limit to prevent performance issues
    }
    
    scanForQuestions() {
        const questions = [];
        const questionElements = document.querySelectorAll('.question, [class*="question"], [id*="question"]');
        
        questionElements.forEach(element => {
            questions.push({
                text: element.textContent?.trim() || '',
                element: element,
                numbers: this.extractNumbers(element.textContent || '')
            });
        });
        
        return questions;
    }
    
    getGameState() {
        return {
            isPlaying: !!window.game?.isPlaying,
            currentMode: window.game?.currentMode || 'unknown',
            score: window.game?.score || 0,
            level: window.game?.level || 1
        };
    }
    
    detectUserActivity() {
        // Detect if user seems stuck or needs help
        const lastActivity = Date.now() - (this.lastUserActivity || 0);
        return {
            idleTime: lastActivity,
            needsHelp: lastActivity > 30000 // 30 seconds of inactivity
        };
    }
    
    addVisualAnalysisUI() {
        // Add visual analysis toggle to AI Assistant
        const aiAssistant = document.getElementById('aiAssistantModal');
        if (!aiAssistant) return;
        
        const header = aiAssistant.querySelector('.modal-header');
        if (!header) return;
        
        const toggleButton = document.createElement('button');
        toggleButton.className = 'visual-analysis-toggle';
        toggleButton.innerHTML = `<i data-lucide="eye"></i>`;
        toggleButton.title = 'Toggle Visual Analysis (Like Leeco AI)';
        toggleButton.style.cssText = `
            background: none;
            border: none;
            color: var(--primary-color);
            cursor: pointer;
            padding: 8px;
            margin-left: auto;
            border-radius: 4px;
            transition: all 0.3s ease;
        `;
        
        toggleButton.addEventListener('click', () => {
            this.toggleVisualAnalysis();
        });
        
        header.appendChild(toggleButton);
        
        // Initialize Lucide icons
        if (typeof lucide !== 'undefined') {
            lucide.createIcons();
        }
    }
    
    toggleVisualAnalysis() {
        this.screenAnalysisEnabled = !this.screenAnalysisEnabled;
        
        const toggle = document.querySelector('.visual-analysis-toggle');
        if (toggle) {
            const icon = toggle.querySelector('i');
            if (this.screenAnalysisEnabled) {
                icon.setAttribute('data-lucide', 'eye');
                toggle.style.color = 'var(--primary-color)';
                toggle.title = 'Visual Analysis ON (Like Leeco AI)';
                this.addMessageToUI('assistant', '🔍 Visual Analysis activated! I can now see and analyze content you hover over.');
            } else {
                icon.setAttribute('data-lucide', 'eye-off');
                toggle.style.color = '#666';
                toggle.title = 'Visual Analysis OFF';
                this.addMessageToUI('assistant', '👁️ Visual Analysis deactivated.');
            }
            
            if (typeof lucide !== 'undefined') {
                lucide.createIcons();
            }
        }
        
        // Play sound
        if (soundEngine) {
            soundEngine.playUISound('click');
        }
    }
    
    showAnalysisIndicator() {
        // Show that AI is analyzing visual content
        const indicator = document.createElement('div');
        indicator.id = 'visualAnalysisIndicator';
        indicator.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: var(--primary-color);
            color: white;
            padding: 10px 15px;
            border-radius: 20px;
            font-size: 12px;
            z-index: 10000;
            animation: pulse 1s infinite;
        `;
        indicator.innerHTML = '🔍 Analyzing visual content...';
        
        document.body.appendChild(indicator);
    }
    
    hideAnalysisIndicator() {
        const indicator = document.getElementById('visualAnalysisIndicator');
        if (indicator) {
            indicator.remove();
        }
    }
    
    clearAutoAnalysis() {
        if (this.autoAnalyzeTimeout) {
            clearTimeout(this.autoAnalyzeTimeout);
            this.autoAnalyzeTimeout = null;
        }
    }
}