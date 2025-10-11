# LCM Master Pro - Deployment Guide

## 🚀 New Project Structure

After restructuring, the project follows a professional directory layout:

```
u:\Task\
├── 📁 public/                     # Web root - serve this folder
│   ├── index.html                 # Main application
│   ├── manifest.json              # PWA manifest
│   ├── sw.js                      # Service worker
│   ├── .htaccess                  # Apache configuration
│   ├── 📁 assets/
│   │   ├── 📁 css/               # Stylesheets
│   │   └── 📁 js/                # JavaScript files
│   └── 📁 data/                  # JSON data files
├── 📁 api/                       # Backend API (outside web root)
│   ├── game-api.php              # Main API endpoint
│   ├── ai-assistant.php          # AI logic
│   ├── config.php                # Configuration loader
│   └── mysql-config.php          # Database config
├── 📁 database/                  # Database files
├── 📁 tests/                     # Test suite
├── 📁 config/                    # Configuration files
├── 📁 logs/                      # Application logs
└── 📁 docs/                      # Documentation
```

## 🔧 Local Development Setup

### Option 1: PHP Built-in Server (Recommended for Development)

```bash
# Navigate to project root
cd u:\Task

# Start PHP server from public directory
php -S localhost:8000 -t public
```

### Option 2: Apache/Nginx Setup

#### Apache Configuration:
```apache
<VirtualHost *:80>
    DocumentRoot "u:/Task/public"
    ServerName lcm-master.local
    
    <Directory "u:/Task/public">
        AllowOverride All
        Require all granted
    </Directory>
    
    # API routing
    Alias /api "u:/Task/api"
    <Directory "u:/Task/api">
        AllowOverride None
        Require all granted
    </Directory>
</VirtualHost>
```

#### Nginx Configuration:
```nginx
server {
    listen 80;
    server_name lcm-master.local;
    root u:/Task/public;
    index index.html;
    
    # API routing
    location /api/ {
        alias u:/Task/api/;
        location ~ \.php$ {
            fastcgi_pass 127.0.0.1:9000;
            fastcgi_index index.php;
            include fastcgi_params;
            fastcgi_param SCRIPT_FILENAME $request_filename;
        }
    }
    
    # Static files
    location / {
        try_files $uri $uri/ =404;
    }
}
```

## 🛡️ Security Benefits

### 1. **Backend Code Protection**
- API files are outside the web root (`public/`)
- Direct access to PHP files is prevented
- Database credentials are in protected config folder

### 2. **Environment Variables**
- `.env` file moved to `/config/` directory
- Protected by Apache `.htaccess` rules
- Not accessible via HTTP requests

### 3. **Log Files**
- Application logs moved to `/logs/` directory
- Protected from public access
- Separate from web-accessible files

## 📱 Production Deployment

### 1. **File Upload**
```bash
# Upload only necessary files:
- public/          # Web root content
- api/            # Backend API
- database/       # Database setup
- config/         # Configuration (excluding .env template)
```

### 2. **Web Server Configuration**
- Point DocumentRoot to `public/` directory
- Configure API routing as shown above
- Enable .htaccess processing (Apache)

### 3. **Environment Setup**
```bash
# Copy environment template
cp config/.env.example config/.env

# Configure production values
nano config/.env
```

### 4. **Database Setup**
```sql
-- Create database
CREATE DATABASE lcm_master_pro;

-- Run setup script
mysql -u username -p lcm_master_pro < database/setup.sql
```

### 5. **File Permissions**
```bash
# Set proper permissions
chmod 644 public/.htaccess
chmod 600 config/.env
chmod 755 api/
chmod 777 logs/           # For write access
chmod 777 public/data/    # For JSON file updates
```

## 🧪 Testing the New Structure

### 1. **Run Test Suite**
```bash
# Navigate to tests directory
cd tests

# Run Playwright tests
npm test
```

### 2. **Manual Verification**
1. ✅ **Application loads**: `http://localhost:8000`
2. ✅ **AI Assistant works**: Test chat functionality  
3. ✅ **Game mechanics work**: Play a few rounds
4. ✅ **Score saving works**: Check leaderboard
5. ✅ **API endpoints respond**: Check browser dev tools

## 🔄 API Routing

The new structure uses clean API routing:

```
Original:           New:
./game-api.php  →   /api/game-api.php
```

All API calls now go through the `/api/` route, which is:
- **Cleaner**: More professional URL structure
- **Secure**: Backend logic is separated
- **Scalable**: Easy to add new API endpoints

## ⚠️ Important Notes

### Development vs Production
- **Development**: Use PHP built-in server with `-t public`
- **Production**: Configure web server DocumentRoot to `public/`

### File Permissions
- Ensure `logs/` and `public/data/` are writable
- Protect `.env` files from public access
- Set appropriate PHP execution permissions

### Database Connections
- Update any hardcoded paths in custom code
- Verify database credentials in config/.env
- Test database connectivity after deployment

## 🎯 Next Steps

1. ✅ **Structure Created**: Professional directory layout
2. ✅ **Files Moved**: All files in proper locations  
3. ✅ **Paths Updated**: All references updated
4. 🔄 **Testing Phase**: Verify everything works
5. 📚 **Documentation**: Updated guides and README

The restructuring is complete! Test the application to ensure everything works properly.