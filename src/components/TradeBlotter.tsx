import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { FileText, TrendingUp, TrendingDown, X } from 'lucide-react';
import { toast } from '@/hooks/use-toast';

interface Trade {
  id: string;
  timestamp: string;
  pair: string;
  type: 'BUY' | 'SELL';
  amount: number;
  price: number;
  currentPrice: number;
  status: 'OPEN' | 'CLOSED' | 'PENDING';
  profit: number;
  algorithm: string;
}

// Mock trade data
const mockTrades: Trade[] = [
  {
    id: 'TXN001',
    timestamp: '2024-01-20 14:30:15',
    pair: 'EUR/USD',
    type: 'BUY',
    amount: 10000,
    price: 1.0847,
    currentPrice: 1.0852,
    status: 'OPEN',
    profit: 50.00,
    algorithm: 'SMA'
  },
  {
    id: 'TXN002',
    timestamp: '2024-01-20 14:25:30',
    pair: 'GBP/USD',
    type: 'SELL',
    amount: 5000,
    price: 1.2734,
    currentPrice: 1.2720,
    status: 'OPEN',
    profit: 70.00,
    algorithm: 'RSI'
  },
  {
    id: 'TXN003',
    timestamp: '2024-01-20 14:20:45',
    pair: 'USD/JPY',
    type: 'BUY',
    amount: 8000,
    price: 148.25,
    currentPrice: 148.35,
    status: 'CLOSED',
    profit: 53.68,
    algorithm: 'Manual'
  },
  {
    id: 'TXN004',
    timestamp: '2024-01-20 14:15:22',
    pair: 'USD/CHF',
    type: 'SELL',
    amount: 3000,
    price: 0.8756,
    currentPrice: 0.8762,
    status: 'CLOSED',
    profit: -18.00,
    algorithm: 'Bollinger'
  },
  {
    id: 'TXN005',
    timestamp: '2024-01-20 14:10:18',
    pair: 'AUD/USD',
    type: 'BUY',
    amount: 6000,
    price: 0.6543,
    currentPrice: 0.6548,
    status: 'PENDING',
    profit: 0,
    algorithm: 'MACD'
  }
];

export const TradeBlotter = () => {
  const handleCloseTrade = (tradeId: string) => {
    toast({
      title: "Trade Closed",
      description: `Trade ${tradeId} has been closed successfully.`,
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'OPEN': return 'bg-chart-1/20 text-chart-1';
      case 'CLOSED': return 'bg-muted text-muted-foreground';
      case 'PENDING': return 'bg-chart-4/20 text-chart-4';
      default: return 'bg-secondary';
    }
  };

  const getAlgorithmColor = (algorithm: string) => {
    switch (algorithm) {
      case 'SMA': return 'bg-chart-2/20 text-chart-2';
      case 'RSI': return 'bg-chart-3/20 text-chart-3';
      case 'Bollinger': return 'bg-chart-4/20 text-chart-4';
      case 'MACD': return 'bg-chart-5/20 text-chart-5';
      case 'Manual': return 'bg-secondary text-secondary-foreground';
      default: return 'bg-secondary';
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <FileText className="h-5 w-5" />
          Trade Blotter
        </CardTitle>
        <CardDescription>Real-time trading activity and position management</CardDescription>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-96">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Trade ID</TableHead>
                <TableHead>Time</TableHead>
                <TableHead>Pair</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Amount</TableHead>
                <TableHead>Entry Price</TableHead>
                <TableHead>Current Price</TableHead>
                <TableHead>P&L</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Algorithm</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {mockTrades.map((trade) => (
                <TableRow key={trade.id}>
                  <TableCell className="font-mono text-sm">{trade.id}</TableCell>
                  <TableCell className="text-xs text-muted-foreground">
                    {trade.timestamp}
                  </TableCell>
                  <TableCell className="font-medium">{trade.pair}</TableCell>
                  <TableCell>
                    <div className={`flex items-center gap-1 ${
                      trade.type === 'BUY' ? 'text-success' : 'text-danger'
                    }`}>
                      {trade.type === 'BUY' ? 
                        <TrendingUp className="h-3 w-3" /> : 
                        <TrendingDown className="h-3 w-3" />
                      }
                      {trade.type}
                    </div>
                  </TableCell>
                  <TableCell className="font-mono">
                    {trade.amount.toLocaleString()}
                  </TableCell>
                  <TableCell className="font-mono">
                    {trade.price.toFixed(5)}
                  </TableCell>
                  <TableCell className="font-mono">
                    {trade.currentPrice.toFixed(5)}
                  </TableCell>
                  <TableCell>
                    <span className={`font-mono ${
                      trade.profit >= 0 ? 'text-success' : 'text-danger'
                    }`}>
                      {trade.profit >= 0 ? '+' : ''}{trade.profit.toFixed(2)}
                    </span>
                  </TableCell>
                  <TableCell>
                    <Badge variant="secondary" className={getStatusColor(trade.status)}>
                      {trade.status}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline" className={getAlgorithmColor(trade.algorithm)}>
                      {trade.algorithm}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    {trade.status === 'OPEN' && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleCloseTrade(trade.id)}
                        className="h-6 w-6 p-0"
                      >
                        <X className="h-3 w-3" />
                      </Button>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </ScrollArea>
        
        {/* Summary Stats */}
        <div className="mt-4 pt-4 border-t border-border">
          <div className="grid grid-cols-4 gap-4 text-center">
            <div>
              <div className="text-sm text-muted-foreground">Open Trades</div>
              <div className="text-lg font-bold">
                {mockTrades.filter(t => t.status === 'OPEN').length}
              </div>
            </div>
            <div>
              <div className="text-sm text-muted-foreground">Total P&L</div>
              <div className="text-lg font-bold text-success">
                +{mockTrades.reduce((sum, trade) => sum + trade.profit, 0).toFixed(2)}
              </div>
            </div>
            <div>
              <div className="text-sm text-muted-foreground">Win Rate</div>
              <div className="text-lg font-bold">68.5%</div>
            </div>
            <div>
              <div className="text-sm text-muted-foreground">Volume</div>
              <div className="text-lg font-bold">
                {mockTrades.reduce((sum, trade) => sum + trade.amount, 0).toLocaleString()}
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};