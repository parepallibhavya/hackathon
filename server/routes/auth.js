const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid');
const { pool } = require('../config/database');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// Register new user
router.post('/register', async (req, res) => {
  try {
    const {
      name,
      email,
      password,
      userType,
      organizationName,
      baseCurrency,
      initialAmount,
      bankAccountType,
      accountNumber
    } = req.body;

    // Validate required fields
    if (!name || !email || !password || !userType || !baseCurrency || !initialAmount || !bankAccountType || !accountNumber) {
      return res.status(400).json({
        success: false,
        message: 'All fields are required'
      });
    }

    // Check if user already exists
    const [existingUsers] = await pool.execute(
      'SELECT id FROM users WHERE email = ?',
      [email]
    );

    if (existingUsers.length > 0) {
      return res.status(409).json({
        success: false,
        message: 'User with this email already exists'
      });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 12);

    // Generate user ID
    const userId = uuidv4();
    const tradingAccountId = uuidv4();

    // Start transaction
    const connection = await pool.getConnection();
    await connection.beginTransaction();

    try {
      // Insert user
      await connection.execute(
        `INSERT INTO users (id, email, password, name, user_type, organization_name, base_currency, initial_amount, bank_account_type, account_number) 
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [userId, email, hashedPassword, name, userType, organizationName || null, baseCurrency, parseFloat(initialAmount), bankAccountType, accountNumber]
      );

      // Create trading account
      await connection.execute(
        `INSERT INTO trading_accounts (id, user_id, balance, base_currency, total_profit, today_profit, open_positions, total_trades) 
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [tradingAccountId, userId, parseFloat(initialAmount), baseCurrency, 0, 0, 0, 0]
      );

      await connection.commit();

      // Generate JWT token
      const token = jwt.sign(
        { userId, email },
        process.env.JWT_SECRET,
        { expiresIn: '7d' }
      );

      res.status(201).json({
        success: true,
        message: 'User registered successfully',
        data: {
          token,
          user: {
            id: userId,
            name,
            email,
            userType,
            baseCurrency,
            initialAmount: parseFloat(initialAmount)
          }
        }
      });

    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }

  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error during registration'
    });
  }
});

// Login user
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email and password are required'
      });
    }

    // Find user by email
    const [users] = await pool.execute(
      'SELECT id, email, password, name, user_type, base_currency, initial_amount FROM users WHERE email = ?',
      [email]
    );

    if (users.length === 0) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password'
      });
    }

    const user = users[0];

    // Verify password
    const isValidPassword = await bcrypt.compare(password, user.password);
    if (!isValidPassword) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password'
      });
    }

    // Generate JWT token
    const token = jwt.sign(
      { userId: user.id, email: user.email },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.json({
      success: true,
      message: 'Login successful',
      data: {
        token,
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          userType: user.user_type,
          baseCurrency: user.base_currency,
          initialAmount: user.initial_amount
        }
      }
    });

  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error during login'
    });
  }
});

// Get current user profile
router.get('/profile', authenticateToken, async (req, res) => {
  try {
    const [users] = await pool.execute(
      `SELECT u.id, u.email, u.name, u.user_type, u.organization_name, u.base_currency, u.initial_amount, 
              u.bank_account_type, u.account_number, u.created_at,
              ta.balance, ta.total_profit, ta.today_profit, ta.open_positions, ta.total_trades
       FROM users u 
       LEFT JOIN trading_accounts ta ON u.id = ta.user_id 
       WHERE u.id = ?`,
      [req.user.id]
    );

    if (users.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    const user = users[0];
    res.json({
      success: true,
      data: {
        id: user.id,
        email: user.email,
        name: user.name,
        userType: user.user_type,
        organizationName: user.organization_name,
        baseCurrency: user.base_currency,
        initialAmount: user.initial_amount,
        bankAccountType: user.bank_account_type,
        accountNumber: user.account_number,
        createdAt: user.created_at,
        tradingAccount: {
          balance: user.balance,
          totalProfit: user.total_profit,
          todayProfit: user.today_profit,
          openPositions: user.open_positions,
          totalTrades: user.total_trades
        }
      }
    });

  } catch (error) {
    console.error('Profile fetch error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error while fetching profile'
    });
  }
});

// Update user profile
router.put('/profile', authenticateToken, async (req, res) => {
  try {
    const { name, organizationName, bankAccountType, accountNumber } = req.body;

    const updateFields = [];
    const updateValues = [];

    if (name) {
      updateFields.push('name = ?');
      updateValues.push(name);
    }
    if (organizationName !== undefined) {
      updateFields.push('organization_name = ?');
      updateValues.push(organizationName);
    }
    if (bankAccountType) {
      updateFields.push('bank_account_type = ?');
      updateValues.push(bankAccountType);
    }
    if (accountNumber) {
      updateFields.push('account_number = ?');
      updateValues.push(accountNumber);
    }

    if (updateFields.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No fields to update'
      });
    }

    updateValues.push(req.user.id);

    await pool.execute(
      `UPDATE users SET ${updateFields.join(', ')} WHERE id = ?`,
      updateValues
    );

    res.json({
      success: true,
      message: 'Profile updated successfully'
    });

  } catch (error) {
    console.error('Profile update error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error while updating profile'
    });
  }
});

module.exports = router;
