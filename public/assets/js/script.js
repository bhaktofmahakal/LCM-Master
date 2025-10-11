
let soundEngine = null;

// Game Configuration and Constants
const GAME_CONFIG = {
    difficulties: {
        beginner: { min: 2, max: 10, questions: 10, timeLimit: null, pointsBase: 10 },
        intermediate: { min: 5, max: 20, questions: 15, timeLimit: 30, pointsBase: 15 },
        advanced: { min: 10, max: 50, questions: 20, timeLimit: 20, pointsBase: 20 },
        expert: { min: 20, max: 100, questions: 25, timeLimit: 15, pointsBase: 25 }
    },
    modes: {
        practice: { hasTimer: false, saveScore: false, showHints: true },
        challenge: { hasTimer: true, saveScore: true, showHints: false },
        tutorial: { hasTimer: false, saveScore: false, showHints: true, guided: true }
    },
    achievements: {
        firstCorrect: { id: 'first_correct', name: 'First Success', icon: 'target', description: 'Answer your first question correctly' },
        streak5: { id: 'streak_5', name: 'Hot Streak', icon: 'zap', description: 'Get 5 correct answers in a row' },
        streak10: { id: 'streak_10', name: 'Unstoppable', icon: 'trending-up', description: 'Get 10 correct answers in a row' },
        speedDemon: { id: 'speed_demon', name: 'Speed Demon', icon: 'clock', description: 'Answer 5 questions in under 10 seconds each' },
        perfectGame: { id: 'perfect_game', name: 'Perfect Game', icon: 'star', description: 'Complete a game with 100% accuracy' },
        mathematician: { id: 'mathematician', name: 'Mathematician', icon: 'calculator', description: 'Complete 10 games' },
        expert: { id: 'expert_level', name: 'Expert Level', icon: 'award', description: 'Complete expert difficulty' }
    },
    soundEffects: {
        correct: { frequency: 523.25, duration: 0.2, type: 'sine' },
        incorrect: { frequency: 220, duration: 0.3, type: 'triangle' },
        achievement: { frequency: 659.25, duration: 0.5, type: 'sine' },
        levelUp: { frequencies: [523.25, 659.25, 783.99], duration: 0.8, type: 'sine' }
    }
};

// LCM Game Engine Class
class LCMGameEngine {
    constructor() {
        this.initializeState();
        this.initializeSystems();
        this.initializeEventListeners();
        this.initializeServiceWorker();
        this.loadUserData();
        this.showLoadingScreen();
    }

    initializeState() {
        this.gameState = {
            currentScreen: 'loading',
            selectedMode: null,
            selectedDifficulty: null,
            currentQuestion: 0,
            totalQuestions: 0,
            score: 0,
            streak: 0,
            maxStreak: 0,
            correctAnswers: 0,
            totalAnswers: 0,
            startTime: null,
            questionStartTime: null,
            timeRemaining: null,
            isGameActive: false,
            isPaused: false,
            questions: [],
            currentQuestionData: null,
            hintsUsed: 0,
            averageTime: 0,
            gameId: this.generateGameId()
        };

        this.userData = {
            totalScore: 0,
            gamesPlayed: 0,
            achievements: [],
            settings: {
                soundEnabled: true,
                autoHints: false,
                animationSpeed: 'normal',
                theme: 'default'
            },
            statistics: {
                totalQuestionsAnswered: 0,
                totalCorrectAnswers: 0,
                averageAccuracy: 0,
                bestStreak: 0,
                fastestTime: Infinity,
                difficultiesCompleted: [],
                modesPlayed: []
            }
        };

        this.timerInterval = null;
        this.currentAudioContext = null;
        this.progressAnimationFrame = null;
    }

    async initializeSystems() {
        // Initialize sound effects system
        try {
            if (typeof SoundEffectsEngine !== 'undefined') {
                soundEngine = new SoundEffectsEngine();
                await soundEngine.initializeAudio();
            }
        } catch (error) {
            this.initializeFallbackAudio();
        }
        
        // Initialize professional icons
        this.initializeLucideIcons();
        
        // AI assistant will be initialized globally in ai-assistant-client.js
    }
    
    initializeFallbackAudio() {
        try {
            this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
            this.audioEnabled = true;
        } catch (e) {
            this.audioEnabled = false;
        }
    }
    
    initializeLucideIcons() {
        // Initialize Lucide icons if available
        if (typeof lucide !== 'undefined') {
            setTimeout(() => {
                lucide.createIcons();
            }, 100);
        }
    }

    initializeEventListeners() {
        // Navigation events
        document.addEventListener('click', this.handleGlobalClick.bind(this));
        document.addEventListener('keydown', this.handleKeyDown.bind(this));
        
        // Window events
        window.addEventListener('beforeunload', this.handleBeforeUnload.bind(this));
        window.addEventListener('resize', this.handleResize.bind(this));
        window.addEventListener('focus', this.handleWindowFocus.bind(this));
        window.addEventListener('blur', this.handleWindowBlur.bind(this));

        // Settings change events for real-time updates
        this.initializeSettingsListeners();

        // Prevent context menu on game area
        document.querySelector('.game-container')?.addEventListener('contextmenu', e => e.preventDefault());
    }

    initializeSettingsListeners() {
        // Set up listeners after DOM is ready
        document.addEventListener('DOMContentLoaded', () => {
            this.setupSettingsChangeListeners();
        });
        
        // Also set them up now in case DOM is already ready
        if (document.readyState === 'loading') {
            // DOM hasn't finished loading
            return;
        }
        this.setupSettingsChangeListeners();
    }

    setupSettingsChangeListeners() {
        const themeSelect = document.getElementById('themeSelect');
        const soundToggle = document.getElementById('soundEnabled');
        const autoHints = document.getElementById('autoHints');
        const animationSpeed = document.getElementById('animationSpeed');

        if (themeSelect) {
            themeSelect.addEventListener('change', () => {
                this.userData.settings.theme = themeSelect.value;
                this.applyTheme();
                this.saveUserData();
            });
        }

        if (soundToggle) {
            soundToggle.addEventListener('change', () => {
                this.userData.settings.soundEnabled = soundToggle.checked;
                this.saveUserData();
            });
        }

        if (autoHints) {
            autoHints.addEventListener('change', () => {
                this.userData.settings.autoHints = autoHints.checked;
                this.saveUserData();
            });
        }

        if (animationSpeed) {
            animationSpeed.addEventListener('change', () => {
                this.userData.settings.animationSpeed = animationSpeed.value;
                this.saveUserData();
            });
        }
    }

    initializeServiceWorker() {
        if ('serviceWorker' in navigator) {
            navigator.serviceWorker.register('./sw.js').catch(() => {
                // Service worker registration failed silently
            });
        }
    }

    generateGameId() {
        return `game_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    }

    showLoadingScreen() {
        setTimeout(() => {
            this.hideLoadingScreen();
            this.showHomeScreen();
        }, 2000);
    }

    hideLoadingScreen() {
        const loadingScreen = document.getElementById('loadingScreen');
        const gameContainer = document.getElementById('gameContainer');
        
        if (loadingScreen && gameContainer) {
            loadingScreen.classList.add('hidden');
            gameContainer.style.display = 'flex';
            this.gameState.currentScreen = 'home';
        }
    }

    showHomeScreen() {
        this.switchScreen('homeScreen');
        this.updateDashboard();
    }

    switchScreen(screenId) {
        const screens = document.querySelectorAll('.screen');
        screens.forEach(screen => screen.classList.remove('active'));
        
        const targetScreen = document.getElementById(screenId);
        if (targetScreen) {
            targetScreen.classList.add('active');
            this.gameState.currentScreen = screenId;
        }
    }

    updateDashboard() {
        const elements = {
            totalScore: document.getElementById('totalScore'),
            currentLevel: document.getElementById('currentLevel'),
            currentStreak: document.getElementById('currentStreak'),
            accuracy: document.getElementById('accuracy')
        };

        if (elements.totalScore) elements.totalScore.textContent = this.userData.totalScore.toLocaleString();
        if (elements.currentLevel) elements.currentLevel.textContent = this.calculateLevel();
        if (elements.currentStreak) elements.currentStreak.textContent = this.userData.statistics.bestStreak || 0;
        if (elements.accuracy) elements.accuracy.textContent = `${this.calculateAccuracy()}%`;

        this.updateProgressBar();
    }

    calculateLevel() {
        return Math.floor(this.userData.totalScore / 1000) + 1;
    }

    calculateAccuracy() {
        if (this.userData.statistics.totalQuestionsAnswered === 0) return 0;
        return Math.round((this.userData.statistics.totalCorrectAnswers / this.userData.statistics.totalQuestionsAnswered) * 100);
    }

    updateProgressBar() {
        const currentLevel = this.calculateLevel();
        const pointsForCurrentLevel = (currentLevel - 1) * 1000;
        const pointsForNextLevel = currentLevel * 1000;
        const currentProgress = this.userData.totalScore - pointsForCurrentLevel;
        const totalNeeded = pointsForNextLevel - pointsForCurrentLevel;
        const percentage = (currentProgress / totalNeeded) * 100;

        const progressFill = document.getElementById('progressFill');
        const progressPercent = document.getElementById('progressPercent');

        if (progressFill) progressFill.style.width = `${Math.min(percentage, 100)}%`;
        if (progressPercent) progressPercent.textContent = `${Math.round(percentage)}%`;
    }

    handleGlobalClick(event) {
        const target = event.target;
        const button = target.closest('button') || target; // Handle clicks on button children
        const action = target.dataset.action || target.dataset.mode || target.dataset.difficulty;
        
        // Mode selection - check for mode-card class on target or parent
        const modeCard = target.closest('.mode-card');
        if (modeCard) {
            this.selectMode(modeCard.dataset.mode);
        }
        
        // Difficulty selection - check for difficulty-card class on target or parent
        const difficultyCard = target.closest('.difficulty-card');
        if (difficultyCard) {
            this.selectDifficulty(difficultyCard.dataset.difficulty);
        }
        
        // Navigation buttons - check both target and closest button
        if (target.id === 'backToDashboard' || target.id === 'backFromLeaderboard' || 
            button.id === 'backToDashboard' || button.id === 'backFromLeaderboard') {
            this.showHomeScreen();
        }
        
        // Game controls
        if (target.id === 'pauseBtn' || button.id === 'pauseBtn') this.togglePause();
        if (target.id === 'hintBtn' || button.id === 'hintBtn') this.showHint();
        if (target.id === 'skipBtn' || button.id === 'skipBtn') this.skipQuestion();
        
        // Answer options
        if (target.classList.contains('option-btn') || button.classList.contains('option-btn')) {
            const answerButton = target.classList.contains('option-btn') ? target : button;
            this.selectAnswer(parseInt(answerButton.dataset.answer));
        }
        
        // Result actions
        if (target.id === 'continueBtn' || button.id === 'continueBtn') this.nextQuestion();
        if (target.id === 'reviewBtn' || button.id === 'reviewBtn') this.showConceptReview();
        
        // Settings - check both target and closest button
        if (target.id === 'settingsBtn' || button.id === 'settingsBtn') {
            event.preventDefault();
            this.showSettings();
        }
        if (target.id === 'closeSettings' || button.id === 'closeSettings') {
            event.preventDefault();
            this.hideSettings();
        }
        
        // Help and profile - check both target and closest button
        if (target.id === 'helpBtn' || button.id === 'helpBtn') {
            event.preventDefault();
            this.showHelp();
        }
        if (target.id === 'profileBtn' || button.id === 'profileBtn') {
            event.preventDefault();
            this.showProfile();
        }
    }

    handleKeyDown(event) {
        // Game shortcuts
        if (this.gameState.isGameActive && !this.gameState.isPaused) {
            if (event.key >= '1' && event.key <= '4') {
                event.preventDefault();
                const answerIndex = parseInt(event.key) - 1;
                const options = document.querySelectorAll('.option-btn');
                if (options[answerIndex]) {
                    this.selectAnswer(parseInt(options[answerIndex].dataset.answer));
                }
            }
            
            if (event.key === 'h' || event.key === 'H') {
                event.preventDefault();
                this.showHint();
            }
            
            if (event.key === ' ') {
                event.preventDefault();
                this.togglePause();
            }
        }
        
        // Global shortcuts
        if (event.key === 'Escape') {
            this.handleEscape();
        }
    }

    handleEscape() {
        if (this.gameState.currentScreen === 'gameScreen' && this.gameState.isGameActive) {
            this.togglePause();
        } else if (document.getElementById('modalOverlay').classList.contains('active')) {
            this.hideSettings();
        }
    }

    handleWindowFocus() {
        if (this.gameState.isGameActive && this.gameState.isPaused) {
            // Resume game when window regains focus
            this.resumeGame();
        }
    }

    handleWindowBlur() {
        if (this.gameState.isGameActive && !this.gameState.isPaused) {
            // Auto-pause when window loses focus
            this.pauseGame();
        }
    }

    handleResize() {
        // Adjust layout for different screen sizes
        this.adjustLayoutForScreenSize();
    }

    handleBeforeUnload(event) {
        if (this.gameState.isGameActive) {
            event.preventDefault();
            event.returnValue = 'Are you sure you want to leave? Your progress will be lost.';
            return event.returnValue;
        }
    }

    selectMode(mode) {
        this.gameState.selectedMode = mode;
        this.showNotification('Mode Selected', `${mode.charAt(0).toUpperCase() + mode.slice(1)} mode selected!`, 'success');
        this.switchScreen('difficultyScreen');
        
        // Add mode to user stats if not already played
        if (!this.userData.statistics.modesPlayed.includes(mode)) {
            this.userData.statistics.modesPlayed.push(mode);
        }
    }

    selectDifficulty(difficulty) {
        this.gameState.selectedDifficulty = difficulty;
        const config = GAME_CONFIG.difficulties[difficulty];
        this.gameState.totalQuestions = config.questions;
        
        this.showNotification('Difficulty Set', `${difficulty.charAt(0).toUpperCase() + difficulty.slice(1)} difficulty selected!`, 'success');
        this.startGame();
    }

    startGame() {
        this.gameState.isGameActive = true;
        this.gameState.startTime = Date.now();
        this.gameState.currentQuestion = 0;
        this.gameState.score = 0;
        this.gameState.streak = 0;
        this.gameState.correctAnswers = 0;
        this.gameState.totalAnswers = 0;
        this.gameState.hintsUsed = 0;
        
        this.generateQuestions();
        this.switchScreen('gameScreen');
        this.updateGameUI();
        this.displayCurrentQuestion();
        
        this.playSound('levelUp');
    }

    generateQuestions() {
        const difficulty = GAME_CONFIG.difficulties[this.gameState.selectedDifficulty];
        this.gameState.questions = [];
        
        for (let i = 0; i < this.gameState.totalQuestions; i++) {
            let num1, num2;
            
            // Ensure variety in questions
            do {
                num1 = this.getRandomNumber(difficulty.min, difficulty.max);
                num2 = this.getRandomNumber(difficulty.min, difficulty.max);
            } while (this.isDuplicateQuestion(num1, num2) || num1 === num2);
            
            const correctAnswer = this.calculateLCM(num1, num2);
            const options = this.generateAnswerOptions(correctAnswer, difficulty);
            
            this.gameState.questions.push({
                num1,
                num2,
                correctAnswer,
                options,
                factors1: this.getFactors(num1),
                factors2: this.getFactors(num2),
                multiples1: this.getFirstNMultiples(num1, 10),
                multiples2: this.getFirstNMultiples(num2, 10)
            });
        }
    }

    isDuplicateQuestion(num1, num2) {
        return this.gameState.questions.some(q => 
            (q.num1 === num1 && q.num2 === num2) || 
            (q.num1 === num2 && q.num2 === num1)
        );
    }

    getRandomNumber(min, max) {
        return Math.floor(Math.random() * (max - min + 1)) + min;
    }

    // Advanced Mathematical Functions
    calculateGCD(a, b) {
        // Euclidean algorithm with optimizations
        while (b !== 0) {
            [a, b] = [b, a % b];
        }
        return a;
    }

    calculateLCM(a, b) {
        // Using the identity: LCM(a,b) = (a * b) / GCD(a,b)
        return Math.abs(a * b) / this.calculateGCD(a, b);
    }

    getFactors(num) {
        const factors = [];
        for (let i = 1; i <= Math.sqrt(num); i++) {
            if (num % i === 0) {
                factors.push(i);
                if (i !== num / i) {
                    factors.push(num / i);
                }
            }
        }
        return factors.sort((a, b) => a - b);
    }

    getFirstNMultiples(num, n) {
        const multiples = [];
        for (let i = 1; i <= n; i++) {
            multiples.push(num * i);
        }
        return multiples;
    }

    isPrime(num) {
        if (num < 2) return false;
        for (let i = 2; i <= Math.sqrt(num); i++) {
            if (num % i === 0) return false;
        }
        return true;
    }

    getPrimeFactorization(num) {
        const factors = {};
        let divisor = 2;
        
        while (num > 1) {
            while (num % divisor === 0) {
                factors[divisor] = (factors[divisor] || 0) + 1;
                num /= divisor;
            }
            divisor++;
        }
        
        return factors;
    }

    generateAnswerOptions(correctAnswer, difficulty) {
        const options = new Set([correctAnswer]);
        const range = Math.max(10, correctAnswer * 0.2);
        
        // Generate plausible wrong answers
        while (options.size < 4) {
            let wrongAnswer;
            
            // Different strategies for generating wrong answers
            const strategy = Math.random();
            
            if (strategy < 0.3) {
                // Common mistakes: GCD instead of LCM
                const gcd = this.calculateGCD(
                    this.gameState.currentQuestionData?.num1 || correctAnswer,
                    this.gameState.currentQuestionData?.num2 || correctAnswer
                );
                wrongAnswer = gcd;
            } else if (strategy < 0.5) {
                // Product of numbers
                wrongAnswer = (this.gameState.currentQuestionData?.num1 || correctAnswer) * 
                             (this.gameState.currentQuestionData?.num2 || correctAnswer);
            } else if (strategy < 0.7) {
                // Random multiple of one number
                const baseNum = this.gameState.currentQuestionData?.num1 || correctAnswer;
                wrongAnswer = baseNum * this.getRandomNumber(2, 5);
            } else {
                // Random number in range
                wrongAnswer = correctAnswer + this.getRandomNumber(-range, range);
            }
            
            if (wrongAnswer > 0 && wrongAnswer !== correctAnswer) {
                options.add(Math.floor(wrongAnswer));
            }
        }
        
        return Array.from(options).sort(() => Math.random() - 0.5);
    }

    nextQuestion() {
        // Check if game should end first
        if (this.gameState.currentQuestion >= this.gameState.totalQuestions) {
            this.endGame();
            return;
        }
        
        this.displayCurrentQuestion();
    }

    displayCurrentQuestion() {
        // Reset answer flag for new question
        this.gameState.isAnswering = false;
        
        this.gameState.currentQuestionData = this.gameState.questions[this.gameState.currentQuestion];
        this.gameState.questionStartTime = Date.now();
        
        // Set timer if needed
        const modeConfig = GAME_CONFIG.modes[this.gameState.selectedMode];
        const difficultyConfig = GAME_CONFIG.difficulties[this.gameState.selectedDifficulty];
        
        if (modeConfig.hasTimer && difficultyConfig.timeLimit) {
            this.gameState.timeRemaining = difficultyConfig.timeLimit;
            this.startTimer();
        }
        
        this.updateQuestionDisplay();
        this.updateGameProgress();
    }

    updateQuestionDisplay() {
        const question = this.gameState.currentQuestionData;
        
        // Update question numbers and visual elements (currentQuestion is 0-based, so add 1 for display)
        document.getElementById('currentQuestionNum').textContent = this.gameState.currentQuestion + 1;
        document.getElementById('totalQuestions').textContent = this.gameState.totalQuestions;
        
        // Update number displays
        document.getElementById('number1').querySelector('.number-value').textContent = question.num1;
        document.getElementById('number2').querySelector('.number-value').textContent = question.num2;
        
        // Update factors display
        document.getElementById('factors1').textContent = `Factors: ${question.factors1.join(', ')}`;
        document.getElementById('factors2').textContent = `Factors: ${question.factors2.join(', ')}`;
        
        // Update question prompt
        document.getElementById('promptNum1').textContent = question.num1;
        document.getElementById('promptNum2').textContent = question.num2;
        
        // Generate answer options
        this.generateAnswerButtons(question.options);
        
        // Clear previous hints
        this.clearHints();
    }

    generateAnswerButtons(options) {
        const container = document.getElementById('optionsGrid');
        container.innerHTML = '';
        
        options.forEach(option => {
            const button = document.createElement('button');
            button.className = 'option-btn';
            button.dataset.answer = option;
            button.textContent = option;
            button.addEventListener('click', () => this.selectAnswer(option));
            container.appendChild(button);
        });
    }

    selectAnswer(selectedAnswer) {
        if (!this.gameState.isGameActive || this.gameState.isPaused || this.gameState.isAnswering) return;
        
        // Prevent multiple answers for the same question
        this.gameState.isAnswering = true;
        
        this.clearTimer();
        
        const isCorrect = selectedAnswer === this.gameState.currentQuestionData.correctAnswer;
        const timeTaken = Date.now() - this.gameState.questionStartTime;
        
        this.gameState.totalAnswers++;
        
        if (isCorrect) {
            this.handleCorrectAnswer(timeTaken);
        } else {
            this.handleIncorrectAnswer(selectedAnswer, timeTaken);
        }
        
        // Update statistics
        this.updateGameStatistics(isCorrect, timeTaken);
        
        // Show result feedback
        this.showAnswerFeedback(isCorrect, selectedAnswer);
        
        // Progress to next question after delay
        setTimeout(() => {
            // Increment question counter after processing current answer
            this.gameState.currentQuestion++;
            this.nextQuestion();
        }, 2500);
    }

    handleCorrectAnswer(timeTaken) {
        this.gameState.correctAnswers++;
        this.gameState.streak++;
        this.gameState.maxStreak = Math.max(this.gameState.maxStreak, this.gameState.streak);
        
        // Calculate points with bonuses
        const basePoints = GAME_CONFIG.difficulties[this.gameState.selectedDifficulty].pointsBase;
        let points = basePoints;
        
        // Streak bonus
        if (this.gameState.streak >= 5) points += 5;
        if (this.gameState.streak >= 10) points += 10;
        
        // Speed bonus
        if (timeTaken < 10000) points += 5; // Under 10 seconds
        if (timeTaken < 5000) points += 10; // Under 5 seconds
        
        this.gameState.score += points;
        
        // Check for achievements
        this.checkAchievements('correct', timeTaken);
        
        this.playSound('correct');
        this.animateCorrectAnswer();
    }

    handleIncorrectAnswer(selectedAnswer, timeTaken) {
        this.gameState.streak = 0;
        this.playSound('incorrect');
        this.animateIncorrectAnswer();
    }

    animateCorrectAnswer() {
        const options = document.querySelectorAll('.option-btn');
        options.forEach(btn => {
            if (parseInt(btn.dataset.answer) === this.gameState.currentQuestionData.correctAnswer) {
                btn.classList.add('correct');
            }
        });
    }

    animateIncorrectAnswer() {
        const options = document.querySelectorAll('.option-btn');
        options.forEach(btn => {
            const answer = parseInt(btn.dataset.answer);
            if (answer === this.gameState.currentQuestionData.correctAnswer) {
                btn.classList.add('correct');
            } else if (answer === parseInt(btn.textContent)) {
                btn.classList.add('incorrect');
            }
        });
    }

    updateGameStatistics(isCorrect, timeTaken) {
        // Update running average time
        const totalTime = (this.gameState.averageTime * (this.gameState.totalAnswers - 1)) + timeTaken;
        this.gameState.averageTime = totalTime / this.gameState.totalAnswers;
        
        // Update user statistics
        this.userData.statistics.totalQuestionsAnswered++;
        if (isCorrect) {
            this.userData.statistics.totalCorrectAnswers++;
        }
        
        this.userData.statistics.averageAccuracy = 
            (this.userData.statistics.totalCorrectAnswers / this.userData.statistics.totalQuestionsAnswered) * 100;
        
        if (timeTaken < this.userData.statistics.fastestTime) {
            this.userData.statistics.fastestTime = timeTaken;
        }
        
        this.userData.statistics.bestStreak = Math.max(
            this.userData.statistics.bestStreak, 
            this.gameState.streak
        );
    }

    showAnswerFeedback(isCorrect, selectedAnswer) {
        const question = this.gameState.currentQuestionData;
        
        if (isCorrect) {
            this.showCorrectFeedback(question);
        } else {
            this.showIncorrectFeedback(question, selectedAnswer);
        }
    }

    showCorrectFeedback(question) {
        // Implementation for detailed correct answer feedback
        this.showNotification('Correct!', `Great job! LCM(${question.num1}, ${question.num2}) = ${question.correctAnswer}`, 'success');
    }

    showIncorrectFeedback(question, selectedAnswer) {
        // Implementation for detailed incorrect answer feedback
        const explanation = this.generateExplanation(question.num1, question.num2, question.correctAnswer);
        this.showNotification('Try Again!', `The correct answer is ${question.correctAnswer}. ${explanation}`, 'error');
    }

    generateExplanation(num1, num2, correctAnswer) {
        const gcd = this.calculateGCD(num1, num2);
        return `To find LCM(${num1}, ${num2}): Use the formula LCM = (${num1} × ${num2}) ÷ GCD(${num1}, ${num2}) = (${num1 * num2}) ÷ ${gcd} = ${correctAnswer}`;
    }

    showHint() {
        if (!this.gameState.isGameActive) return;
        
        const question = this.gameState.currentQuestionData;
        const hintPanel = document.getElementById('hintPanel');
        const hintContent = document.getElementById('hintContent');
        
        this.gameState.hintsUsed++;
        
        const hints = [
            `The LCM is the smallest number that both ${question.num1} and ${question.num2} divide into evenly.`,
            `Try listing multiples of each number: ${question.num1}: ${question.multiples1.slice(0, 5).join(', ')}... | ${question.num2}: ${question.multiples2.slice(0, 5).join(', ')}...`,
            `Use the formula: LCM(a,b) = (a × b) ÷ GCD(a,b). The GCD of ${question.num1} and ${question.num2} is ${this.calculateGCD(question.num1, question.num2)}.`
        ];
        
        const randomHint = hints[Math.floor(Math.random() * hints.length)];
        hintContent.textContent = randomHint;
        hintPanel.classList.add('active');
        
        this.playSound('achievement');
    }

    clearHints() {
        const hintPanel = document.getElementById('hintPanel');
        if (hintPanel) {
            hintPanel.classList.remove('active');
        }
    }

    togglePause() {
        if (!this.gameState.isGameActive) return;
        
        if (this.gameState.isPaused) {
            this.resumeGame();
        } else {
            this.pauseGame();
        }
    }

    pauseGame() {
        this.gameState.isPaused = true;
        this.clearTimer();
        
        // Show pause overlay
        this.showNotification('Game Paused', 'Press space or click pause button to resume', 'info');
    }

    resumeGame() {
        this.gameState.isPaused = false;
        
        // Resume timer if needed
        const modeConfig = GAME_CONFIG.modes[this.gameState.selectedMode];
        const difficultyConfig = GAME_CONFIG.difficulties[this.gameState.selectedDifficulty];
        
        if (modeConfig.hasTimer && this.gameState.timeRemaining > 0) {
            this.startTimer();
        }
        
        this.hideNotification();
    }

    skipQuestion() {
        if (!this.gameState.isGameActive || this.gameState.isPaused) return;
        
        this.clearTimer();
        this.gameState.totalAnswers++;
        this.gameState.streak = 0;
        
        this.showNotification('Question Skipped', `The answer was ${this.gameState.currentQuestionData.correctAnswer}`, 'warning');
        
        setTimeout(() => {
            // Increment question counter after skipping
            this.gameState.currentQuestion++;
            this.nextQuestion();
        }, 1500);
    }

    startTimer() {
        this.clearTimer();
        
        this.timerInterval = setInterval(() => {
            this.gameState.timeRemaining--;
            this.updateTimerDisplay();
            
            if (this.gameState.timeRemaining <= 0) {
                this.handleTimeUp();
            }
        }, 1000);
    }

    clearTimer() {
        if (this.timerInterval) {
            clearInterval(this.timerInterval);
            this.timerInterval = null;
        }
    }

    updateTimerDisplay() {
        const timerElement = document.getElementById('timerValue');
        if (timerElement) {
            timerElement.textContent = this.gameState.timeRemaining;
            
            // Add urgency styling for last 10 seconds
            if (this.gameState.timeRemaining <= 10) {
                timerElement.style.color = '#ef4444';
                timerElement.style.fontWeight = '700';
            }
        }
    }

    handleTimeUp() {
        this.clearTimer();
        this.selectAnswer(-1); // Invalid answer to trigger incorrect flow
    }

    updateGameProgress() {
        const progressBar = document.getElementById('gameProgressBar');
        if (progressBar) {
            const progress = ((this.gameState.currentQuestion + 1) / this.gameState.totalQuestions) * 100;
            progressBar.style.width = `${progress}%`;
        }
    }

    updateGameUI() {
        // Update score displays
        const scoreElements = document.querySelectorAll('[data-score]');
        scoreElements.forEach(el => {
            el.textContent = this.gameState.score;
        });
        
        // Update streak displays
        const streakElements = document.querySelectorAll('[data-streak]');
        streakElements.forEach(el => {
            el.textContent = this.gameState.streak;
        });
    }

    checkAchievements(type, data) {
        const newAchievements = [];
        
        // First correct answer
        if (type === 'correct' && this.gameState.correctAnswers === 1) {
            newAchievements.push('firstCorrect');
        }
        
        // Streak achievements
        if (this.gameState.streak === 5) {
            newAchievements.push('streak5');
        }
        if (this.gameState.streak === 10) {
            newAchievements.push('streak10');
        }
        
        // Speed achievement
        if (type === 'correct' && data < 10000) {
            // Check if player has answered 5 questions quickly
            const recentFastAnswers = this.gameState.questions.slice(0, this.gameState.currentQuestion + 1)
                .filter(q => q.timeTaken && q.timeTaken < 10000).length;
            
            if (recentFastAnswers >= 5) {
                newAchievements.push('speedDemon');
            }
        }
        
        // Award new achievements
        newAchievements.forEach(achievementId => {
            if (!this.userData.achievements.includes(achievementId)) {
                this.userData.achievements.push(achievementId);
                this.showAchievementUnlocked(achievementId);
            }
        });
    }

    showAchievementUnlocked(achievementId) {
        const achievement = GAME_CONFIG.achievements[achievementId];
        if (!achievement) return;
        
        this.playSound('achievement');
        
        // Create achievement notification
        const notification = document.createElement('div');
        notification.className = 'achievement-notification';
        notification.innerHTML = `
            <div class="achievement-icon"><i data-lucide="${achievement.icon}"></i></div>
            <div class="achievement-text">
                <div class="achievement-title">${achievement.name}</div>
                <div class="achievement-desc">${achievement.description}</div>
            </div>
        `;
        
        document.body.appendChild(notification);
        
        // Initialize Lucide icons for achievement
        if (typeof lucide !== 'undefined') {
            lucide.createIcons();
        }
        
        // Animate in
        setTimeout(() => notification.classList.add('show'), 100);
        
        // Remove after delay
        setTimeout(() => {
            notification.classList.remove('show');
            setTimeout(() => document.body.removeChild(notification), 500);
        }, 4000);
    }

    endGame() {
        this.gameState.isGameActive = false;
        this.clearTimer();
        
        // Calculate final statistics
        const finalStats = this.calculateFinalStats();
        
        // Update user data
        this.updateUserDataAfterGame(finalStats);
        
        // Save progress
        this.saveUserData();
        
        // Show final results
        this.showFinalResults(finalStats);
        
        // Check for end-game achievements
        this.checkEndGameAchievements(finalStats);
    }

    calculateFinalStats() {
        const accuracy = (this.gameState.correctAnswers / this.gameState.totalAnswers) * 100;
        const totalTime = Date.now() - this.gameState.startTime;
        const averageTime = this.gameState.averageTime / 1000; // Convert to seconds
        
        let grade = 'F';
        if (accuracy >= 90) grade = 'A';
        else if (accuracy >= 80) grade = 'B';
        else if (accuracy >= 70) grade = 'C';
        else if (accuracy >= 60) grade = 'D';
        
        return {
            accuracy: Math.round(accuracy),
            totalTime,
            averageTime: Math.round(averageTime),
            grade,
            perfectGame: accuracy === 100
        };
    }

    updateUserDataAfterGame(stats) {
        this.userData.totalScore += this.gameState.score;
        this.userData.gamesPlayed++;
        
        // Update difficulty completion
        if (!this.userData.statistics.difficultiesCompleted.includes(this.gameState.selectedDifficulty)) {
            this.userData.statistics.difficultiesCompleted.push(this.gameState.selectedDifficulty);
        }
    }

    checkEndGameAchievements(stats) {
        const newAchievements = [];
        
        // Perfect game
        if (stats.perfectGame) {
            newAchievements.push('perfectGame');
        }
        
        // Games played milestone
        if (this.userData.gamesPlayed === 10) {
            newAchievements.push('mathematician');
        }
        
        // Expert level completion
        if (this.gameState.selectedDifficulty === 'expert') {
            newAchievements.push('expert');
        }
        
        newAchievements.forEach(id => {
            if (!this.userData.achievements.includes(id)) {
                this.userData.achievements.push(id);
                this.showAchievementUnlocked(id);
            }
        });
    }

    showFinalResults(stats) {
        this.switchScreen('finalResultsScreen');
        
        // Update final results display
        document.getElementById('finalScoreValue').textContent = this.gameState.score.toLocaleString();
        document.getElementById('finalCorrectCount').textContent = `${this.gameState.correctAnswers}/${this.gameState.totalQuestions}`;
        document.getElementById('finalTotalTime').textContent = this.formatTime(stats.totalTime);
        document.getElementById('finalGrade').textContent = stats.grade;
        
        // Show achievements
        this.displayAchievements();
        
        // Save score to leaderboard
        this.saveScore();
    }

    displayAchievements() {
        const container = document.querySelector('.achievements-grid');
        if (!container) return;
        
        container.innerHTML = '';
        
        this.userData.achievements.forEach(achievementId => {
            const achievement = GAME_CONFIG.achievements[achievementId];
            if (!achievement) return;
            
            const div = document.createElement('div');
            div.className = 'achievement';
            div.innerHTML = `
                <div class="achievement-icon"><i data-lucide="${achievement.icon}"></i></div>
                <div class="achievement-title">${achievement.name}</div>
                <div class="achievement-description">${achievement.description}</div>
            `;
            
            container.appendChild(div);
        });
        
        // Initialize Lucide icons for achievements
        if (typeof lucide !== 'undefined') {
            lucide.createIcons();
        }
    }

    formatTime(milliseconds) {
        const minutes = Math.floor(milliseconds / 60000);
        const seconds = Math.floor((milliseconds % 60000) / 1000);
        return `${minutes}m ${seconds}s`;
    }

    // Audio System
    playSound(type) {
        if (!this.audioEnabled || !this.userData.settings.soundEnabled) return;
        
        try {
            const config = GAME_CONFIG.soundEffects[type];
            if (!config) return;
            
            const oscillator = this.audioContext.createOscillator();
            const gainNode = this.audioContext.createGain();
            
            oscillator.connect(gainNode);
            gainNode.connect(this.audioContext.destination);
            
            oscillator.type = config.type;
            oscillator.frequency.setValueAtTime(config.frequency, this.audioContext.currentTime);
            
            gainNode.gain.setValueAtTime(0.3, this.audioContext.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + config.duration);
            
            oscillator.start(this.audioContext.currentTime);
            oscillator.stop(this.audioContext.currentTime + config.duration);
            
        } catch (error) {
            console.warn('Audio playback failed:', error);
        }
    }

    // Data Management
    saveUserData() {
        try {
            localStorage.setItem('lcm_master_user_data', JSON.stringify(this.userData));
        } catch (error) {
            console.warn('Failed to save user data:', error);
        }
    }

    loadUserData() {
        try {
            const saved = localStorage.getItem('lcm_master_user_data');
            if (saved) {
                const parsed = JSON.parse(saved);
                this.userData = { ...this.userData, ...parsed };
            }
        } catch (error) {
            console.warn('Failed to load user data:', error);
        }
    }

    saveScore() {
        if (!GAME_CONFIG.modes[this.gameState.selectedMode].saveScore) return;
        
        const scoreData = {
            playerName: 'Player', // TODO: Implement user names
            score: this.gameState.score,
            difficulty: this.gameState.selectedDifficulty,
            accuracy: (this.gameState.correctAnswers / this.gameState.totalAnswers) * 100,
            timestamp: Date.now(),
            gameId: this.gameState.gameId
        };
        
        // Save to backend API
        this.submitScore(scoreData);
    }

    async submitScore(scoreData) {
        try {
            const response = await fetch('../api/game-api.php', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    action: 'save_score',
                    ...scoreData
                })
            });
            
            const result = await response.json();
            
            if (result.success) {
                this.showNotification('Score Saved', 'Your score has been saved to the leaderboard!', 'success');
            } else {
                throw new Error(result.error || 'Failed to save score');
            }
        } catch (error) {
            console.error('Score submission failed:', error);
            this.showNotification('Save Failed', 'Unable to save score. Please try again later.', 'error');
        }
    }

    // Notification System
    showNotification(title, message, type = 'info') {
        const container = document.getElementById('notificationContainer');
        if (!container) return;
        
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        
        const icons = {
            success: 'check-circle',
            error: 'x-circle',
            warning: 'alert-triangle',
            info: 'info'
        };
        
        notification.innerHTML = `
            <div class="notification-icon"><i data-lucide="${icons[type] || icons.info}"></i></div>
            <div class="notification-content">
                <div class="notification-title">${title}</div>
                <div class="notification-message">${message}</div>
            </div>
        `;
        
        container.appendChild(notification);
        
        // Initialize Lucide icons for notification
        if (typeof lucide !== 'undefined') {
            lucide.createIcons();
        }
        
        // Animate in
        setTimeout(() => notification.classList.add('show'), 100);
        
        // Auto-remove after delay
        setTimeout(() => {
            notification.classList.remove('show');
            setTimeout(() => {
                if (notification.parentNode) {
                    container.removeChild(notification);
                }
            }, 500);
        }, 4000);
    }

    hideNotification() {
        const notifications = document.querySelectorAll('.notification');
        notifications.forEach(notification => {
            notification.classList.remove('show');
        });
    }

    // Settings Management
    showSettings() {
        const modal = document.getElementById('settingsModal');
        const overlay = document.getElementById('modalOverlay');
        
        if (modal && overlay) {
            modal.style.display = 'block';
            modal.style.visibility = 'visible';
            overlay.style.display = 'flex';
            overlay.classList.add('active');
            this.loadSettingsValues();
        }
    }

    hideSettings() {
        const modal = document.getElementById('settingsModal');
        const overlay = document.getElementById('modalOverlay');
        
        if (modal && overlay) {
            modal.style.display = 'none';
            modal.style.visibility = 'hidden';
            overlay.style.display = 'none';
            overlay.classList.remove('active');
            this.saveSettingsValues();
        }
    }

    loadSettingsValues() {
        const soundToggle = document.getElementById('soundEnabled');
        const autoHints = document.getElementById('autoHints');
        const animationSpeed = document.getElementById('animationSpeed');
        const theme = document.getElementById('themeSelect');
        
        if (soundToggle) soundToggle.checked = this.userData.settings.soundEnabled;
        if (autoHints) autoHints.checked = this.userData.settings.autoHints;
        if (animationSpeed) animationSpeed.value = this.userData.settings.animationSpeed;
        if (theme) theme.value = this.userData.settings.theme;
    }

    saveSettingsValues() {
        const soundToggle = document.getElementById('soundEnabled');
        const autoHints = document.getElementById('autoHints');
        const animationSpeed = document.getElementById('animationSpeed');
        const theme = document.getElementById('themeSelect');
        
        if (soundToggle) this.userData.settings.soundEnabled = soundToggle.checked;
        if (autoHints) this.userData.settings.autoHints = autoHints.checked;
        if (animationSpeed) this.userData.settings.animationSpeed = animationSpeed.value;
        if (theme) this.userData.settings.theme = theme.value;
        
        this.saveUserData();
        this.applyTheme();
    }

    applyTheme() {
        document.body.className = `theme-${this.userData.settings.theme}`;
    }

    // Utility Methods
    adjustLayoutForScreenSize() {
        const container = document.querySelector('.game-container');
        if (!container) return;
        
        const width = window.innerWidth;
        
        if (width < 768) {
            container.classList.add('mobile-layout');
        } else {
            container.classList.remove('mobile-layout');
        }
    }

    showHelp() {
        this.showNotification('Help', 'Use keyboard shortcuts: 1-4 for answers, H for hints, Space to pause', 'info');
    }

    showProfile() {
        // TODO: Implement profile screen
        this.showNotification('Profile', 'Profile screen coming soon!', 'info');
    }

    showConceptReview() {
        // TODO: Implement concept review
        this.showNotification('Review', 'Concept review coming soon!', 'info');
    }

    // Debug Methods (for development)
    debug() {
        if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
            console.log('Game State:', this.gameState);
            console.log('User Data:', this.userData);
        }
    }

    reset() {
        localStorage.clear();
        location.reload();
    }
}

// Enhanced Analytics and Performance Monitoring
class GameAnalytics {
    constructor(gameEngine) {
        this.gameEngine = gameEngine;
        this.events = [];
        this.sessionStart = Date.now();
        this.performanceMetrics = {
            renderTimes: [],
            loadTimes: [],
            errorCount: 0
        };
        
        this.setupAnalytics();
    }

    setupAnalytics() {
        // Track page performance
        window.addEventListener('load', () => {
            const loadTime = performance.timing.loadEventEnd - performance.timing.navigationStart;
            this.performanceMetrics.loadTimes.push(loadTime);
            this.trackEvent('page_load', { loadTime });
        });

        // Track errors
        window.addEventListener('error', (event) => {
            this.performanceMetrics.errorCount++;
            this.trackEvent('error', {
                message: event.message,
                filename: event.filename,
                lineno: event.lineno,
                colno: event.colno
            });
        });

        // Track user interactions
        this.setupInteractionTracking();
    }

    setupInteractionTracking() {
        document.addEventListener('click', (event) => {
            if (event.target.matches('.option-btn, .mode-card, .difficulty-card')) {
                this.trackEvent('user_interaction', {
                    type: 'click',
                    target: event.target.className,
                    timestamp: Date.now()
                });
            }
        });
    }

    trackEvent(eventName, data = {}) {
        const event = {
            name: eventName,
            timestamp: Date.now(),
            sessionDuration: Date.now() - this.sessionStart,
            ...data
        };
        
        this.events.push(event);
        
        // Send to analytics service (if implemented)
        this.sendAnalytics(event);
    }

    sendAnalytics(event) {
        // TODO: Implement analytics service integration
        // Silent analytics collection for production
    }

    shouldLogAnalytics() {
        return typeof window !== 'undefined' && window.location.hostname !== 'localhost';
    }

    generateReport() {
        return {
            events: this.events,
            performance: this.performanceMetrics,
            sessionDuration: Date.now() - this.sessionStart,
            userAgent: navigator.userAgent,
            screenResolution: `${screen.width}x${screen.height}`,
            timestamp: new Date().toISOString()
        };
    }
}

// Service Worker registration is handled in initializeServiceWorker() method

// Initialize the game when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    // Initialize Lucide icons
    if (typeof lucide !== 'undefined') {
        lucide.createIcons();
    }
    
    // Initialize game engine
    window.gameEngine = new LCMGameEngine();
    
    // Initialize analytics
    window.analytics = new GameAnalytics(window.gameEngine);
    
    // AI Assistant initialization is handled in ai-assistant-client.js
    
    // Expose to global scope for debugging
    if (typeof process !== 'undefined' && process?.env?.NODE_ENV === 'development') {
        window.debug = {
            game: window.gameEngine,
            analytics: window.analytics
        };
    }
    
    // Game initialized successfully
});

// Export for module systems
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { LCMGameEngine, GameAnalytics };
}