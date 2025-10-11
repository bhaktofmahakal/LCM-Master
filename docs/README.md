# LCM Master Pro - Professional Educational Game

A professional educational game for learning Least Common Multiple (LCM) with AI-powered assistance, advanced sound effects, and enterprise-grade database architecture.

## 🚀 Features

- **Professional Icon System** using Lucide Icons
- **Advanced Sound Effects** with Tone.js integration  
- **AI-Powered Assistant** using Groq API for intelligent tutoring
- **MySQL Database** with professional schema design
- **Responsive Design** with professional UI/UX
- **Offline Support** with Service Worker
- **Analytics & Performance Monitoring**
- **Security-First Configuration**

## ⚙️ Setup Instructions

### 1. Environment Configuration

1. Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```

2. Update `.env` with your configuration:
   ```env
   # Database Configuration
   DB_HOST=localhost
   DB_PORT=3306
   DB_NAME=lcm_master_pro
   DB_USERNAME=root
   DB_PASSWORD=your_mysql_password

   # AI Assistant Configuration
   GROQ_API_KEY=your_groq_api_key_here
   GROQ_MODEL=llama-3.3-70b-versatile
   ```

### 2. Database Setup

1. Create MySQL database:
   ```sql
   CREATE DATABASE lcm_master_pro;
   ```

2. Run the database setup script:
   ```bash
   mysql -u root -p lcm_master_pro < database-setup.sql
   ```

### 3. Get Groq API Key

1. Visit [Groq Console](https://groq.com)
2. Sign up and create a new API key
3. Add the key to your `.env` file as `GROQ_API_KEY`

### 4. Start the Application

1. Start your web server (Apache/Nginx/PHP built-in server) or run php -S localhost:8000 -t public
2. Navigate to `http://localhost/your-project-path`
3. The application will auto-initialize the database on first run

## 🏗️ Architecture

### Database Schema
- **users** - User profiles and authentication
- **game_sessions** - Game session tracking
- **question_attempts** - Individual question performance
- **ai_conversations** - AI assistant interactions
- **achievements** - User achievements system
- **leaderboards** - Global and weekly rankings
- **game_statistics** - Detailed performance metrics
- **system_settings** - Application configuration
- **audit_logs** - Security and activity tracking

### Security Features
- Environment-based configuration
- SQL injection protection with prepared statements
- CSRF token validation
- Input sanitization and validation
- Secure session management
- Rate limiting for API calls

### Performance Optimizations  
- Database connection pooling
- Query optimization with indexes
- Asset minification and caching
- Service Worker for offline support
- Lazy loading for heavy components

## 🎵 Audio System

The application uses a sophisticated audio system:
- **Primary**: Tone.js for professional sound synthesis
- **Fallback**: Web Audio API for basic browser support
- **Features**: Dynamic sound effects, achievement fanfares, ambient music

## 🤖 AI Assistant

Powered by Groq's Mixtral model for:
- Step-by-step LCM explanations
- Contextual learning assistance  
- Age-appropriate tutoring (9-13 years)
- Mathematical concept reinforcement

## 📱 Browser Compatibility

- Chrome 60+
- Firefox 55+
- Safari 12+
- Edge 79+
- Mobile browsers with modern JavaScript support

## 🛡️ Security Notice

⚠️ **IMPORTANT**: Never commit your `.env` file to version control. It contains sensitive API keys and database credentials.

## 🔧 Development

### Debug Mode
Set `APP_DEBUG=true` in `.env` to enable:
- Console logging for localhost
- Detailed error messages
- Performance monitoring
- Development tools access

### Code Standards
- Clean, professional code structure
- Environment-based configuration
- Secure database practices
- Modern JavaScript (ES6+)
- Responsive CSS design

## 📄 License

This project is for educational purposes. Commercial use requires proper licensing.

---

**Built with ❤️ for mathematics education**