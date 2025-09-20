const mysql = require('mysql2/promise');
require('dotenv').config();

const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || 'Bhavya@123',
  database: 'alpha_fx_trader',
  port: process.env.DB_PORT || 3306,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  acquireTimeout: 60000,
  timeout: 60000,
};

const pool = mysql.createPool(dbConfig);


const testConnection = async () => {
  try {
    const connection = await pool.getConnection();
    console.log('✅ Database connected successfully');
    connection.release();
    return true;
  } catch (error) {
    console.error('❌ Database connection failed:', error.message);
    return false;
  }
};


const initializeDatabase = async () => {
  try {
    const connection = await pool.getConnection();
    

    await connection.query(`CREATE DATABASE IF NOT EXISTS \`alpha_fx_trader\``); 
    await connection.query(`USE \`alpha_fx_trader\``);


    await connection.execute(`
      CREATE TABLE IF NOT EXISTS \`users\` (
        id VARCHAR(36) PRIMARY KEY,
        email VARCHAR(255) UNIQUE NOT NULL,
        password VARCHAR(255) NOT NULL,
        name VARCHAR(255) NOT NULL,
        user_type ENUM('individual', 'organization') NOT NULL,
        organization_name VARCHAR(255) NULL,
        base_currency VARCHAR(10) NOT NULL,
        initial_amount DECIMAL(15,2) NOT NULL,
        bank_account_type VARCHAR(50) NOT NULL,
        account_number VARCHAR(255) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      )
    `);
    
 
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS \`trading_accounts\` (
        id VARCHAR(36) PRIMARY KEY,
        user_id VARCHAR(36) NOT NULL,
        balance DECIMAL(15,2) NOT NULL DEFAULT 0,
        base_currency VARCHAR(10) NOT NULL,
        total_profit DECIMAL(15,2) NOT NULL DEFAULT 0,
        today_profit DECIMAL(15,2) NOT NULL DEFAULT 0,
        open_positions INT NOT NULL DEFAULT 0,
        total_trades INT NOT NULL DEFAULT 0,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES \`users\`(id) ON DELETE CASCADE,
        UNIQUE KEY unique_user_account (user_id)
      )
    `);
 
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS \`trades\` (
        id VARCHAR(36) PRIMARY KEY,
        user_id VARCHAR(36) NOT NULL,
        currency_pair VARCHAR(20) NOT NULL,
        trade_type ENUM('buy', 'sell') NOT NULL,
        amount DECIMAL(15,2) NOT NULL,
        price DECIMAL(15,5) NOT NULL,
        profit_loss DECIMAL(15,2) DEFAULT 0,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES \`users\`(id) ON DELETE CASCADE
      )
    `);
    

    await connection.execute(`
      CREATE TABLE IF NOT EXISTS \`trade_history\` (
        id VARCHAR(36) PRIMARY KEY,
        user_id VARCHAR(36) NOT NULL,
        currency_pair VARCHAR(20) NOT NULL,
        trade_type ENUM('buy', 'sell') NOT NULL,
        amount DECIMAL(15,2) NOT NULL,
        price DECIMAL(15,5) NOT NULL,
        profit_loss DECIMAL(15,2) DEFAULT 0,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES \`users\`(id) ON DELETE CASCADE
      )
    `);

    await connection.execute(`
      CREATE INDEX idx_trading_accounts_user_id ON \`trading_accounts\`(user_id)
    `);
    await connection.execute(`
      CREATE INDEX idx_trades_user_id ON \`trades\`(user_id)
    `);
    await connection.execute(`
      CREATE INDEX idx_trades_created_at ON \`trades\`(created_at)
    `);
    await connection.execute(`
      CREATE INDEX idx_trade_history_user_id ON \`trade_history\`(user_id)
    `);
    await connection.execute(`
      CREATE INDEX idx_trade_history_created_at ON \`trade_history\`(created_at)
    `);
    await connection.execute(`
      CREATE INDEX idx_users_email ON \`users\`(email)
    `);
    
    connection.release();
    console.log('✅ Database tables initialized successfully');
    return true;
  } catch (error) {
    console.error('❌ Database initialization failed:', error.message);
    return false;
  }
};

module.exports = {
  pool,
  testConnection,
  initializeDatabase
};
