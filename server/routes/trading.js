const express = require('express');
const { v4: uuidv4 } = require('uuid');
const { pool } = require('../config/database');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// Get trading account data
router.get('/account', authenticateToken, async (req, res) => {
  try {
    const [accounts] = await pool.execute(
      `SELECT id, balance, base_currency, total_profit, today_profit, open_positions, total_trades, created_at, updated_at
       FROM trading_accounts WHERE user_id = ?`,
      [req.user.id]
    );

    if (accounts.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Trading account not found'
      });
    }

    res.json({
      success: true,
      data: accounts[0]
    });

  } catch (error) {
    console.error('Get account error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error while fetching account'
    });
  }
});

// Update trading account balance
router.put('/account/balance', authenticateToken, async (req, res) => {
  try {
    const { amount, type } = req.body; // type: 'buy' or 'sell'

    if (!amount || !type || !['buy', 'sell'].includes(type)) {
      return res.status(400).json({
        success: false,
        message: 'Amount and type (buy/sell) are required'
      });
    }

    const tradeAmount = parseFloat(amount);
    if (isNaN(tradeAmount) || tradeAmount <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Invalid amount'
      });
    }

    const connection = await pool.getConnection();
    await connection.beginTransaction();

    try {
      // Get current account data
      const [accounts] = await connection.execute(
        'SELECT balance, total_trades FROM trading_accounts WHERE user_id = ?',
        [req.user.id]
      );

      if (accounts.length === 0) {
        throw new Error('Trading account not found');
      }

      const currentBalance = parseFloat(accounts[0].balance);
      const currentTotalTrades = accounts[0].total_trades;
      let newBalance = currentBalance;

      // Calculate new balance based on trade type
      if (type === 'buy') {
        newBalance = currentBalance - tradeAmount;
        if (newBalance < 0) {
          throw new Error('Insufficient balance for buy order');
        }
      } else if (type === 'sell') {
        newBalance = currentBalance + tradeAmount;
      }

      // Update account balance and trade count
      await connection.execute(
        'UPDATE trading_accounts SET balance = ?, total_trades = ?, updated_at = CURRENT_TIMESTAMP WHERE user_id = ?',
        [newBalance, currentTotalTrades + 1, req.user.id]
      );

      await connection.commit();

      res.json({
        success: true,
        message: 'Account balance updated successfully',
        data: {
          newBalance,
          tradeAmount,
          type
        }
      });

    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }

  } catch (error) {
    console.error('Update balance error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Internal server error while updating balance'
    });
  }
});

// Update profit/loss
router.put('/account/profit', authenticateToken, async (req, res) => {
  try {
    const { profit } = req.body;

    if (profit === undefined || isNaN(parseFloat(profit))) {
      return res.status(400).json({
        success: false,
        message: 'Valid profit amount is required'
      });
    }

    const profitAmount = parseFloat(profit);

    const connection = await pool.getConnection();
    await connection.beginTransaction();

    try {
      // Get current profit data
      const [accounts] = await connection.execute(
        'SELECT total_profit, today_profit FROM trading_accounts WHERE user_id = ?',
        [req.user.id]
      );

      if (accounts.length === 0) {
        throw new Error('Trading account not found');
      }

      const currentTotalProfit = parseFloat(accounts[0].total_profit);
      const currentTodayProfit = parseFloat(accounts[0].today_profit);

      const newTotalProfit = currentTotalProfit + profitAmount;
      const newTodayProfit = currentTodayProfit + profitAmount;

      // Update profit data
      await connection.execute(
        'UPDATE trading_accounts SET total_profit = ?, today_profit = ?, updated_at = CURRENT_TIMESTAMP WHERE user_id = ?',
        [newTotalProfit, newTodayProfit, req.user.id]
      );

      await connection.commit();

      res.json({
        success: true,
        message: 'Profit updated successfully',
        data: {
          totalProfit: newTotalProfit,
          todayProfit: newTodayProfit,
          profitAdded: profitAmount
        }
      });

    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }

  } catch (error) {
    console.error('Update profit error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Internal server error while updating profit'
    });
  }
});

// Create a new trade
router.post('/trades', authenticateToken, async (req, res) => {
  try {
    const { currencyPair, tradeType, amount, price } = req.body;

    if (!currencyPair || !tradeType || !amount || !price) {
      return res.status(400).json({
        success: false,
        message: 'Currency pair, trade type, amount, and price are required'
      });
    }

    if (!['buy', 'sell'].includes(tradeType)) {
      return res.status(400).json({
        success: false,
        message: 'Trade type must be either buy or sell'
      });
    }

    const tradeAmount = parseFloat(amount);
    const tradePrice = parseFloat(price);

    if (isNaN(tradeAmount) || tradeAmount <= 0 || isNaN(tradePrice) || tradePrice <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Invalid amount or price'
      });
    }

    const tradeId = uuidv4();
    const profitLoss = 0; // Will be calculated when trade is closed

    await pool.execute(
      `INSERT INTO trades (id, user_id, currency_pair, trade_type, amount, price, profit_loss) 
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [tradeId, req.user.id, currencyPair, tradeType, tradeAmount, tradePrice, profitLoss]
    );

    res.status(201).json({
      success: true,
      message: 'Trade created successfully',
      data: {
        id: tradeId,
        currencyPair,
        tradeType,
        amount: tradeAmount,
        price: tradePrice,
        profitLoss
      }
    });

  } catch (error) {
    console.error('Create trade error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error while creating trade'
    });
  }
});

// Get all trades for user
router.get('/trades', authenticateToken, async (req, res) => {
  try {
    const [trades] = await pool.execute(
      `SELECT id, currency_pair, trade_type, amount, price, profit_loss, created_at
       FROM trades WHERE user_id = ? ORDER BY created_at DESC`,
      [req.user.id]
    );

    res.json({
      success: true,
      data: trades
    });

  } catch (error) {
    console.error('Get trades error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error while fetching trades'
    });
  }
});

// Get trade history
router.get('/trade-history', authenticateToken, async (req, res) => {
  try {
    const [trades] = await pool.execute(
      `SELECT id, currency_pair, trade_type, amount, price, profit_loss, created_at
       FROM trade_history WHERE user_id = ? ORDER BY created_at DESC`,
      [req.user.id]
    );

    res.json({
      success: true,
      data: trades
    });

  } catch (error) {
    console.error('Get trade history error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error while fetching trade history'
    });
  }
});

// Close a trade (move from trades to trade_history)
router.put('/trades/:tradeId/close', authenticateToken, async (req, res) => {
  try {
    const { tradeId } = req.params;
    const { profitLoss } = req.body;

    if (profitLoss === undefined || isNaN(parseFloat(profitLoss))) {
      return res.status(400).json({
        success: false,
        message: 'Valid profit/loss amount is required'
      });
    }

    const connection = await pool.getConnection();
    await connection.beginTransaction();

    try {
      // Get trade details
      const [trades] = await connection.execute(
        'SELECT * FROM trades WHERE id = ? AND user_id = ?',
        [tradeId, req.user.id]
      );

      if (trades.length === 0) {
        throw new Error('Trade not found');
      }

      const trade = trades[0];

      // Move trade to history
      await connection.execute(
        `INSERT INTO trade_history (id, user_id, currency_pair, trade_type, amount, price, profit_loss) 
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [trade.id, trade.user_id, trade.currency_pair, trade.trade_type, trade.amount, trade.price, parseFloat(profitLoss)]
      );

      // Delete from active trades
      await connection.execute(
        'DELETE FROM trades WHERE id = ? AND user_id = ?',
        [tradeId, req.user.id]
      );

      // Update account statistics
      await connection.execute(
        'UPDATE trading_accounts SET open_positions = open_positions - 1, updated_at = CURRENT_TIMESTAMP WHERE user_id = ?',
        [req.user.id]
      );

      await connection.commit();

      res.json({
        success: true,
        message: 'Trade closed successfully',
        data: {
          tradeId,
          profitLoss: parseFloat(profitLoss)
        }
      });

    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }

  } catch (error) {
    console.error('Close trade error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Internal server error while closing trade'
    });
  }
});

module.exports = router;
