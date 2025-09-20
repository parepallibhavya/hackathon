import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { apiService } from '@/services/api';

interface TradingData {
  balance: number;
  baseCurrency: string;
  initialAmount: number;
  totalProfit: number;
  todayProfit: number;
  openPositions: number;
  totalTrades: number;
  bankAccountType: string;
  accountNumber: string;
}

interface TradingContextType {
  tradingData: TradingData;
  updateBalance: (amount: number, type: 'buy' | 'sell') => Promise<void>;
  updateProfit: (profit: number) => Promise<void>;
  initializeAccount: (data: Partial<TradingData>) => void;
  loadTradingData: () => Promise<void>;
  isLoading: boolean;
  error: string | null;
}

const TradingContext = createContext<TradingContextType | undefined>(undefined);

export const useTrading = () => {
  const context = useContext(TradingContext);
  if (!context) {
    throw new Error('useTrading must be used within a TradingProvider');
  }
  return context;
};

interface TradingProviderProps {
  children: ReactNode;
}

export const TradingProvider: React.FC<TradingProviderProps> = ({ children }) => {
  const [tradingData, setTradingData] = useState<TradingData>({
    balance: 5000, // Default fallback
    baseCurrency: 'USD',
    initialAmount: 5000,
    totalProfit: 0,
    todayProfit: 0,
    openPositions: 0,
    totalTrades: 0,
    bankAccountType: 'savings',
    accountNumber: '',
  });

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Load data from API on mount
  useEffect(() => {
    loadTradingData();
  }, []);

  // Load trading data from API
  const loadTradingData = async () => {
    try {
      setIsLoading(true);
      setError(null);
      
      const response = await apiService.getTradingAccount();
      if (response.success) {
        const accountData = response.data;
        setTradingData(prev => ({
          ...prev,
          balance: accountData.balance,
          baseCurrency: accountData.base_currency,
          totalProfit: accountData.total_profit,
          todayProfit: accountData.today_profit,
          openPositions: accountData.open_positions,
          totalTrades: accountData.total_trades,
        }));
      }
    } catch (error) {
      console.error('Error loading trading data:', error);
      setError(error instanceof Error ? error.message : 'Failed to load trading data');
      
      // Fallback to localStorage if API fails
      const savedData = localStorage.getItem('tradingData');
      if (savedData) {
        try {
          const parsedData = JSON.parse(savedData);
          setTradingData(parsedData);
        } catch (parseError) {
          console.error('Error parsing localStorage data:', parseError);
        }
      }
    } finally {
      setIsLoading(false);
    }
  };

  const updateBalance = async (amount: number, type: 'buy' | 'sell') => {
    try {
      setIsLoading(true);
      setError(null);
      
      const response = await apiService.updateBalance(amount, type);
      if (response.success) {
        setTradingData(prev => ({
          ...prev,
          balance: response.data.newBalance,
          totalTrades: prev.totalTrades + 1,
        }));
      }
    } catch (error) {
      console.error('Error updating balance:', error);
      setError(error instanceof Error ? error.message : 'Failed to update balance');
      
      // Fallback to local update
      setTradingData(prev => {
        const tradeAmount = parseFloat(amount.toString());
        let newBalance = prev.balance;
        
        if (type === 'buy') {
          newBalance = prev.balance - tradeAmount;
        } else if (type === 'sell') {
          newBalance = prev.balance + tradeAmount;
        }
        
        return {
          ...prev,
          balance: Math.max(0, newBalance),
          totalTrades: prev.totalTrades + 1,
        };
      });
    } finally {
      setIsLoading(false);
    }
  };

  const updateProfit = async (profit: number) => {
    try {
      setIsLoading(true);
      setError(null);
      
      const response = await apiService.updateProfit(profit);
      if (response.success) {
        setTradingData(prev => ({
          ...prev,
          totalProfit: response.data.totalProfit,
          todayProfit: response.data.todayProfit,
        }));
      }
    } catch (error) {
      console.error('Error updating profit:', error);
      setError(error instanceof Error ? error.message : 'Failed to update profit');
      
      // Fallback to local update
      setTradingData(prev => ({
        ...prev,
        totalProfit: prev.totalProfit + profit,
        todayProfit: prev.todayProfit + profit,
      }));
    } finally {
      setIsLoading(false);
    }
  };

  const initializeAccount = (data: Partial<TradingData>) => {
    setTradingData(prev => ({
      ...prev,
      ...data,
      balance: data.initialAmount || data.balance || prev.balance,
    }));
  };

  const value: TradingContextType = {
    tradingData,
    updateBalance,
    updateProfit,
    initializeAccount,
    loadTradingData,
    isLoading,
    error,
  };

  return (
    <TradingContext.Provider value={value}>
      {children}
    </TradingContext.Provider>
  );
};
