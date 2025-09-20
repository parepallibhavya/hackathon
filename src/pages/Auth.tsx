import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { toast } from '@/hooks/use-toast';
import { useTrading } from '@/contexts/TradingContext';
import { apiService } from '@/services/api';

const currencies = [
  { code: 'USD', name: 'US Dollar', symbol: '$' },
  { code: 'INR', name: 'Indian Rupee', symbol: '₹' },
  { code: 'AED', name: 'UAE Dirham', symbol: 'د.إ' },
  { code: 'GBP', name: 'British Pound', symbol: '£' },
  { code: 'EUR', name: 'Euro', symbol: '€' },
  { code: 'JPY', name: 'Japanese Yen', symbol: '¥' },
];

const bankAccounts = [
  { id: 'savings', name: 'Savings Account', type: 'savings' },
  { id: 'current', name: 'Current Account', type: 'current' },
  { id: 'business', name: 'Business Account', type: 'business' },
  { id: 'investment', name: 'Investment Account', type: 'investment' },
];

const Auth = () => {
  const [isLoading, setIsLoading] = useState(false);
  const { initializeAccount } = useTrading();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    userType: 'individual',
    baseCurrency: '',
    organizationName: '',
    initialAmount: '',
    bankAccountType: '',
    accountNumber: '',
  });

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    
    try {
      const response = await apiService.login(formData.email, formData.password);
      
      if (response.success) {
        // Store auth token
        localStorage.setItem('authToken', response.data.token);
        localStorage.setItem('user', JSON.stringify(response.data.user));
        
        // Initialize trading context with user data
        initializeAccount({
          balance: response.data.user.initialAmount,
          baseCurrency: response.data.user.baseCurrency,
          initialAmount: response.data.user.initialAmount,
        });
        
      toast({
        title: "Login Successful",
        description: "Welcome to AlphaFxTrader!",
      });
        
        // Navigate to dashboard
        window.location.href = '/dashboard';
      }
    } catch (error) {
      console.error('Login error:', error);
      toast({
        title: "Login Failed",
        description: error instanceof Error ? error.message : "Invalid email or password",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.baseCurrency) {
      toast({
        title: "Error",
        description: "Please select a base currency",
        variant: "destructive",
      });
      return;
    }
    
    if (!formData.initialAmount || parseFloat(formData.initialAmount) <= 0) {
      toast({
        title: "Error",
        description: "Please enter a valid initial amount",
        variant: "destructive",
      });
      return;
    }
    
    if (!formData.bankAccountType) {
      toast({
        title: "Error",
        description: "Please select a bank account type",
        variant: "destructive",
      });
      return;
    }
    
    if (!formData.accountNumber) {
      toast({
        title: "Error",
        description: "Please enter your account number",
        variant: "destructive",
      });
      return;
    }
    
    setIsLoading(true);
    
    try {
      const userData = {
        name: formData.name,
        email: formData.email,
        password: formData.password,
        userType: formData.userType,
        organizationName: formData.organizationName,
        baseCurrency: formData.baseCurrency,
        initialAmount: parseFloat(formData.initialAmount),
        bankAccountType: formData.bankAccountType,
        accountNumber: formData.accountNumber,
      };
      
      const response = await apiService.register(userData);
      
      if (response.success) {
        // Store auth token
        localStorage.setItem('authToken', response.data.token);
        localStorage.setItem('user', JSON.stringify(response.data.user));
        
        // Initialize account with user data
        initializeAccount({
          balance: response.data.user.initialAmount,
          baseCurrency: response.data.user.baseCurrency,
          initialAmount: response.data.user.initialAmount,
        bankAccountType: formData.bankAccountType,
        accountNumber: formData.accountNumber,
      });
      
      toast({
        title: "Account Created",
        description: `Welcome to AlphaFxTrader! Your account has been created with ${formData.initialAmount} ${formData.baseCurrency} initial balance.`,
      });
        
        // Navigate to dashboard
        window.location.href = '/dashboard';
      }
    } catch (error) {
      console.error('Registration error:', error);
      toast({
        title: "Registration Failed",
        description: error instanceof Error ? error.message : "Failed to create account",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold bg-gradient-to-r from-primary to-primary-glow bg-clip-text text-transparent">
            AlphaFxTrader
          </h1>
          <p className="text-muted-foreground mt-2">Professional Forex Trading Platform</p>
        </div>

        <Card className="bg-card border-border">
          <Tabs defaultValue="login" className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="login">Login</TabsTrigger>
              <TabsTrigger value="signup">Sign Up</TabsTrigger>
            </TabsList>
            
            <TabsContent value="login">
              <form onSubmit={handleLogin}>
                <CardHeader>
                  <CardTitle>Welcome Back</CardTitle>
                  <CardDescription>Sign in to your trading account</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="login-email">Email</Label>
                    <Input
                      id="login-email"
                      type="email"
                      placeholder="your@email.com"
                      value={formData.email}
                      onChange={(e) => handleInputChange('email', e.target.value)}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="login-password">Password</Label>
                    <Input
                      id="login-password"
                      type="password"
                      placeholder="Enter your password"
                      value={formData.password}
                      onChange={(e) => handleInputChange('password', e.target.value)}
                      required
                    />
                  </div>
                  <Button type="submit" className="w-full" disabled={isLoading}>
                    {isLoading ? "Signing In..." : "Sign In"}
                  </Button>
                </CardContent>
              </form>
            </TabsContent>
            
            <TabsContent value="signup">
              <form onSubmit={handleSignUp}>
                <CardHeader>
                  <CardTitle>Create Account</CardTitle>
                  <CardDescription>Start your forex trading journey</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-3">
                    <Label>Account Type</Label>
                    <RadioGroup
                      value={formData.userType}
                      onValueChange={(value) => handleInputChange('userType', value)}
                    >
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="individual" id="individual" />
                        <Label htmlFor="individual">Individual Trader</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="organization" id="organization" />
                        <Label htmlFor="organization">Organization</Label>
                      </div>
                    </RadioGroup>
                  </div>

                  {formData.userType === 'organization' && (
                    <div className="space-y-2">
                      <Label htmlFor="org-name">Organization Name</Label>
                      <Input
                        id="org-name"
                        placeholder="Your organization name"
                        value={formData.organizationName}
                        onChange={(e) => handleInputChange('organizationName', e.target.value)}
                        required
                      />
                    </div>
                  )}

                  <div className="space-y-2">
                    <Label htmlFor="signup-name">Full Name</Label>
                    <Input
                      id="signup-name"
                      placeholder="Your full name"
                      value={formData.name}
                      onChange={(e) => handleInputChange('name', e.target.value)}
                      required
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="signup-email">Email</Label>
                    <Input
                      id="signup-email"
                      type="email"
                      placeholder="your@email.com"
                      value={formData.email}
                      onChange={(e) => handleInputChange('email', e.target.value)}
                      required
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="signup-password">Password</Label>
                    <Input
                      id="signup-password"
                      type="password"
                      placeholder="Create a password"
                      value={formData.password}
                      onChange={(e) => handleInputChange('password', e.target.value)}
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="base-currency">Base Currency *</Label>
                    <Select onValueChange={(value) => handleInputChange('baseCurrency', value)}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select your base currency" />
                      </SelectTrigger>
                      <SelectContent>
                        {currencies.map((currency) => (
                          <SelectItem key={currency.code} value={currency.code}>
                            <div className="flex items-center gap-2">
                              <span className="font-mono">{currency.symbol}</span>
                              <span>{currency.name} ({currency.code})</span>
                            </div>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="initial-amount">Initial Trading Amount *</Label>
                    <Input
                      id="initial-amount"
                      type="number"
                      placeholder="Enter initial amount"
                      value={formData.initialAmount}
                      onChange={(e) => handleInputChange('initialAmount', e.target.value)}
                      min="100"
                      step="0.01"
                      required
                    />
                    <p className="text-xs text-muted-foreground">
                      Minimum amount: 100 {formData.baseCurrency || 'USD'}
                    </p>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="bank-account-type">Bank Account Type *</Label>
                    <Select onValueChange={(value) => handleInputChange('bankAccountType', value)}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select bank account type" />
                      </SelectTrigger>
                      <SelectContent>
                        {bankAccounts.map((account) => (
                          <SelectItem key={account.id} value={account.id}>
                            {account.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="account-number">Account Number *</Label>
                    <Input
                      id="account-number"
                      type="text"
                      placeholder="Enter your bank account number"
                      value={formData.accountNumber}
                      onChange={(e) => handleInputChange('accountNumber', e.target.value)}
                      required
                    />
                    <p className="text-xs text-muted-foreground">
                      This will be used for fund transfers
                    </p>
                  </div>

                  <Button type="submit" className="w-full" disabled={isLoading}>
                    {isLoading ? "Creating Account..." : "Create Account"}
                  </Button>
                </CardContent>
              </form>
            </TabsContent>
          </Tabs>
        </Card>
      </div>
    </div>
  );
};

export default Auth;