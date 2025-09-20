# 🚀 Alpha FX Trader - Complete Setup Guide

This guide will help you set up the Alpha FX Trader application with MySQL database integration.

## 📋 Prerequisites

- **Node.js** (v16 or higher)
- **MySQL Server** (v8.0 or higher)
- **MySQL Workbench** (for database management)

## 🗄️ Database Setup

### Step 1: Create MySQL Database

1. Open MySQL Workbench
2. Connect to your MySQL server
3. Create a new query tab
4. Copy and paste the entire content from `mysql-database-schema.sql`
5. Execute the SQL script

This will create:
- `alpha_fx_trader` database
- All necessary tables (users, trading_accounts, trades, trade_history)
- Sample data for testing

### Step 2: Verify Database Setup

Run these queries in MySQL Workbench to verify:

```sql
-- Check if database exists
SHOW DATABASES;

-- Check tables
USE alpha_fx_trader;
SHOW TABLES;

-- Check sample data
SELECT * FROM users;
SELECT * FROM trading_accounts;
```

## 🔧 Backend Setup

### Step 1: Install Backend Dependencies

```bash
cd server
npm install
```

### Step 2: Configure Environment Variables

1. Copy `env.example` to `.env`:
```bash
cp env.example .env
```

2. Edit `.env` file with your MySQL credentials:
```env
# Database Configuration
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=alpha_fx_trader
DB_PORT=3306

# JWT Secret (generate a strong secret)
JWT_SECRET=your_super_secret_jwt_key_here

# Server Configuration
PORT=5000
NODE_ENV=development

# CORS Configuration
CORS_ORIGIN=http://localhost:5173
```

### Step 3: Start Backend Server

```bash
# Development mode (with auto-restart)
npm run dev

# Production mode
npm start
```

The server will start on `http://localhost:5000`

## 🎨 Frontend Setup

### Step 1: Install Frontend Dependencies

```bash
# From project root
npm install
```

### Step 2: Configure Environment Variables

Create a `.env.local` file in the project root:

```env
VITE_API_URL=http://localhost:5000/api
```

### Step 3: Start Frontend Development Server

```bash
npm run dev
```

The frontend will start on `http://localhost:5173`

## 🧪 Testing the Application

### Step 1: Test Backend API

Visit `http://localhost:5000/health` - you should see:
```json
{
  "success": true,
  "message": "Alpha FX Trader API is running",
  "timestamp": "2024-01-01T00:00:00.000Z",
  "environment": "development"
}
```

### Step 2: Test Frontend

1. Open `http://localhost:5173`
2. Try creating a new account
3. Login with the created account
4. Check if data is saved in MySQL database

### Step 3: Verify Database Integration

1. Create a new user account through the frontend
2. Check MySQL Workbench:
   ```sql
   SELECT * FROM users WHERE email = 'your_test_email@example.com';
   SELECT * FROM trading_accounts WHERE user_id = 'user_id_from_above';
   ```

## 🔍 Troubleshooting

### Common Issues

1. **Database Connection Failed**
   - Check MySQL server is running
   - Verify credentials in `.env` file
   - Ensure database exists

2. **CORS Errors**
   - Check `CORS_ORIGIN` in backend `.env`
   - Ensure frontend URL matches

3. **Authentication Issues**
   - Check JWT_SECRET is set
   - Verify token is stored in localStorage

4. **API Not Found**
   - Ensure backend server is running on port 5000
   - Check `VITE_API_URL` in frontend `.env.local`

### Debug Mode

Enable debug logging by setting:
```env
NODE_ENV=development
```

## 📊 Database Schema

The application uses these main tables:

- **users**: User account information
- **trading_accounts**: Trading balances and statistics
- **trades**: Active trades
- **trade_history**: Completed trades

## 🚀 Production Deployment

### Backend Deployment

1. Set `NODE_ENV=production`
2. Use a production MySQL database
3. Set strong JWT_SECRET
4. Configure proper CORS origins
5. Use PM2 or similar for process management

### Frontend Deployment

1. Build the application: `npm run build`
2. Deploy the `dist` folder to your hosting service
3. Update `VITE_API_URL` to point to your production API

## 📝 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/profile` - Get user profile
- `PUT /api/auth/profile` - Update user profile

### Trading
- `GET /api/trading/account` - Get trading account
- `PUT /api/trading/account/balance` - Update balance
- `PUT /api/trading/account/profit` - Update profit
- `POST /api/trading/trades` - Create trade
- `GET /api/trading/trades` - Get active trades
- `GET /api/trading/trade-history` - Get trade history
- `PUT /api/trading/trades/:id/close` - Close trade

## 🎉 Success!

If everything is set up correctly, you should have:

✅ MySQL database with all tables created
✅ Backend API server running on port 5000
✅ Frontend application running on port 5173
✅ User registration and login working
✅ Data being saved to MySQL database
✅ Trading functionality working with database persistence

Your Alpha FX Trader application is now fully integrated with MySQL! 🚀
