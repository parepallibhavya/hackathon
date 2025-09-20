import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { TradingChart } from '@/components/TradingChart';
import { Portfolio } from '@/components/Portfolio';
import { TradeBlotter } from '@/components/TradeBlotter';
import { RealTimeData } from '@/components/RealTimeData';
import { AIRecommendationModal } from '@/components/AIRecommendationModal';
import { toast } from '@/hooks/use-toast';
import { useTrading } from '@/contexts/TradingContext';
import { TrendingUp, TrendingDown, Activity, DollarSign, BarChart3, Settings, Brain } from 'lucide-react';

const currencyPairs = [
  'EUR/USD', 'GBP/USD', 'USD/JPY', 'USD/CHF', 'AUD/USD', 'USD/CAD', 'NZD/USD',
  'EUR/GBP', 'EUR/JPY', 'GBP/JPY', 'USD/INR', 'EUR/INR', 'GBP/INR'
];

const algorithms = [
  { id: 'sma', name: 'Simple Moving Average (SMA)', enabled: true },
  { id: 'rsi', name: 'Relative Strength Index (RSI)', enabled: false },
  { id: 'bollinger', name: 'Bollinger Bands', enabled: false },
  { id: 'macd', name: 'MACD', enabled: false },
];

const Dashboard = () => {
  const { tradingData, updateBalance, updateProfit } = useTrading();
  const [selectedPair, setSelectedPair] = useState('EUR/USD');
  const [tradeAmount, setTradeAmount] = useState('1000');
  const [profitRate, setProfitRate] = useState('2.5');
  const [enabledAlgorithms, setEnabledAlgorithms] = useState(algorithms);
  const [autoTrading, setAutoTrading] = useState(false);
  const [currentPrice, setCurrentPrice] = useState(1.0847);
  const [showAIModal, setShowAIModal] = useState(false);

  // Simulate real-time price updates
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentPrice(prev => {
        const change = (Math.random() - 0.5) * 0.002;
        return Number((prev + change).toFixed(5));
      });
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  const handleTrade = (type: 'buy' | 'sell') => {
    const amount = parseFloat(tradeAmount);
    
    if (type === 'buy' && amount > tradingData.balance) {
      toast({
        title: "Insufficient Balance",
        description: `You need ${amount} ${tradingData.baseCurrency} but only have ${tradingData.balance} ${tradingData.baseCurrency}`,
        variant: "destructive",
      });
      return;
    }
    
    // Update balance based on trade
    updateBalance(amount, type);
    
    // Simulate profit/loss calculation
    const profitLoss = type === 'buy' ? 
      (Math.random() - 0.5) * amount * 0.02 : // Random profit/loss for buy
      (Math.random() - 0.5) * amount * 0.02; // Random profit/loss for sell
    
    updateProfit(profitLoss);
    
    toast({
      title: `${type.toUpperCase()} Order Executed`,
      description: `${type === 'buy' ? 'Bought' : 'Sold'} ${tradeAmount} ${selectedPair} at ${currentPrice}`,
    });
  };

  const toggleAlgorithm = (id: string, enabled: boolean) => {
    setEnabledAlgorithms(prev =>
      prev.map(alg => alg.id === id ? { ...alg, enabled } : alg)
    );
  };

  const toggleAutoTrading = () => {
    setAutoTrading(!autoTrading);
    toast({
      title: autoTrading ? "Auto Trading Disabled" : "Auto Trading Enabled",
      description: autoTrading 
        ? "Manual trading mode activated" 
        : "AI algorithms will now execute trades automatically",
    });
  };

  return (
    <div className="min-h-screen bg-background p-4">
      <div className="mx-auto max-w-7xl space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-primary to-primary-glow bg-clip-text text-transparent">
              AlphaFxTrader
            </h1>
            <p className="text-muted-foreground">Professional Forex Trading Dashboard</p>
          </div>
          <div className="flex items-center gap-4">
            <Button
              variant={autoTrading ? "destructive" : "default"}
              onClick={toggleAutoTrading}
              className="flex items-center gap-2"
            >
              <Activity className="h-4 w-4" />
              {autoTrading ? "Disable Auto Trading" : "Enable Auto Trading"}
            </Button>
            <Button variant="outline" size="sm">
              <Settings className="h-4 w-4 mr-2" />
              Settings
            </Button>
          </div>
        </div>

        {/* Real-time Data Row */}
        <RealTimeData selectedPair={selectedPair} currentPrice={currentPrice} />

        {/* Main Content */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Portfolio & Trading Controls */}
          <div className="lg:col-span-1 space-y-6">
            <Portfolio portfolio={tradingData} />
            
            {/* Trading Controls */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <DollarSign className="h-5 w-5" />
                  Trading Controls
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>Currency Pair</Label>
                  <Select value={selectedPair} onValueChange={setSelectedPair}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {currencyPairs.map(pair => (
                        <SelectItem key={pair} value={pair}>{pair}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Trade Amount</Label>
                  <Input
                    type="number"
                    value={tradeAmount}
                    onChange={(e) => setTradeAmount(e.target.value)}
                    placeholder="Enter amount"
                    max={tradingData.balance}
                  />
                  <p className="text-xs text-muted-foreground">
                    Available: {tradingData.balance.toFixed(2)} {tradingData.baseCurrency}
                  </p>
                </div>

                <div className="space-y-2">
                  <Label>Profit Rate (%)</Label>
                  <Input
                    type="number"
                    value={profitRate}
                    onChange={(e) => setProfitRate(e.target.value)}
                    placeholder="Target profit rate"
                  />
                </div>

                {/* Profit/Loss Preview */}
                <div className="space-y-2 p-3 bg-muted/50 rounded-lg">
                  <Label className="text-sm font-medium">Trade Preview</Label>
                  <div className="space-y-1 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Trade Amount:</span>
                      <span>{tradeAmount} {tradingData.baseCurrency}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Potential Profit ({profitRate}%):</span>
                      <span className="text-success">
                        +{(parseFloat(tradeAmount) * parseFloat(profitRate) / 100).toFixed(2)} {tradingData.baseCurrency}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Potential Loss ({profitRate}%):</span>
                      <span className="text-danger">
                        -{(parseFloat(tradeAmount) * parseFloat(profitRate) / 100).toFixed(2)} {tradingData.baseCurrency}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex gap-2">
                    <Button 
                      onClick={() => handleTrade('buy')} 
                      className="flex-1 bg-success hover:bg-success/90"
                    >
                      <TrendingUp className="h-4 w-4 mr-2" />
                      BUY
                    </Button>
                    <Button 
                      onClick={() => handleTrade('sell')} 
                      variant="destructive" 
                      className="flex-1"
                    >
                      <TrendingDown className="h-4 w-4 mr-2" />
                      SELL
                    </Button>
                  </div>
                  <Button 
                    onClick={() => setShowAIModal(true)}
                    variant="outline"
                    className="w-full border-primary text-primary hover:bg-primary/10"
                  >
                    <Brain className="h-4 w-4 mr-2" />
                    Using AI
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Algorithm Controls */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BarChart3 className="h-5 w-5" />
                  Trading Algorithms
                </CardTitle>
                <CardDescription>
                  Configure AI trading strategies
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                {enabledAlgorithms.map(algorithm => (
                  <div key={algorithm.id} className="flex items-center space-x-2">
                    <Checkbox
                      id={algorithm.id}
                      checked={algorithm.enabled}
                      onCheckedChange={(checked) => 
                        toggleAlgorithm(algorithm.id, checked as boolean)
                      }
                    />
                    <Label htmlFor={algorithm.id} className="text-sm">
                      {algorithm.name}
                    </Label>
                    {algorithm.enabled && (
                      <Badge variant="secondary" className="ml-auto">Active</Badge>
                    )}
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>

          {/* Charts and Data */}
          <div className="lg:col-span-3">
            <Tabs defaultValue="chart" className="space-y-4">
              <TabsList>
                <TabsTrigger value="chart">Price Chart</TabsTrigger>
                <TabsTrigger value="blotter">Trade Blotter</TabsTrigger>
                <TabsTrigger value="analysis">Technical Analysis</TabsTrigger>
              </TabsList>
              
              <TabsContent value="chart" className="space-y-4">
                <TradingChart selectedPair={selectedPair} currentPrice={currentPrice} />
              </TabsContent>
              
              <TabsContent value="blotter">
                <TradeBlotter />
              </TabsContent>
              
              <TabsContent value="analysis">
                <Card>
                  <CardHeader>
                    <CardTitle>Technical Analysis</CardTitle>
                    <CardDescription>Algorithm-based market analysis</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="text-center py-8 text-muted-foreground">
                      Advanced technical analysis dashboard will be implemented here
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </div>
        </div>
      </div>
      
      <AIRecommendationModal 
        open={showAIModal}
        onOpenChange={setShowAIModal}
        currentPair={selectedPair}
        portfolio={tradingData}
      />
    </div>
  );
};

export default Dashboard;