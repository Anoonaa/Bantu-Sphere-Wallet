"use client";

import { useState } from "react";
import { 
  Flex, 
  Heading, 
  Text, 
  Button, 
  Card, 
  Grid,
  Icon,
  Badge,
  Input
} from "@once-ui-system/core";

interface Investment {
  symbol: string;
  name: string;
  price: number;
  change: number;
  changePercent: number;
  shares: number;
  value: number;
  type: 'stock' | 'crypto' | 'etf';
}

interface MarketData {
  symbol: string;
  name: string;
  price: number;
  change: number;
  changePercent: number;
  volume: string;
  type: 'stock' | 'crypto' | 'etf';
}

const portfolio: Investment[] = [
  {
    symbol: 'AAPL',
    name: 'Apple Inc.',
    price: 189.25,
    change: 2.15,
    changePercent: 1.15,
    shares: 10,
    value: 1892.50,
    type: 'stock'
  },
  {
    symbol: 'BTC',
    name: 'Bitcoin',
    price: 43250.00,
    change: -850.00,
    changePercent: -1.93,
    shares: 0.05,
    value: 2162.50,
    type: 'crypto'
  },
  {
    symbol: 'VOO',
    name: 'Vanguard S&P 500 ETF',
    price: 421.30,
    change: 3.20,
    changePercent: 0.76,
    shares: 5,
    value: 2106.50,
    type: 'etf'
  },
  {
    symbol: 'TSLA',
    name: 'Tesla Inc.',
    price: 243.84,
    change: -5.67,
    changePercent: -2.27,
    shares: 8,
    value: 1950.72,
    type: 'stock'
  }
];

const marketData: MarketData[] = [
  {
    symbol: 'NVDA',
    name: 'NVIDIA Corporation',
    price: 722.48,
    change: 15.23,
    changePercent: 2.15,
    volume: '45.2M',
    type: 'stock'
  },
  {
    symbol: 'ETH',
    name: 'Ethereum',
    price: 2850.75,
    change: 45.30,
    changePercent: 1.61,
    volume: '892K',
    type: 'crypto'
  },
  {
    symbol: 'QQQ',
    name: 'Invesco QQQ Trust',
    price: 383.92,
    change: 2.18,
    changePercent: 0.57,
    volume: '12.8M',
    type: 'etf'
  },
  {
    symbol: 'MSFT',
    name: 'Microsoft Corporation',
    price: 378.85,
    change: -1.45,
    changePercent: -0.38,
    volume: '23.1M',
    type: 'stock'
  }
];

export default function Investment() {
  const [activeTab, setActiveTab] = useState('portfolio');
  const [investAmount, setInvestAmount] = useState('');
  const [selectedAsset, setSelectedAsset] = useState('');

  const totalPortfolioValue = portfolio.reduce((sum, investment) => sum + investment.value, 0);
  const totalPortfolioChange = portfolio.reduce((sum, investment) => sum + (investment.change * investment.shares), 0);
  const totalPortfolioChangePercent = (totalPortfolioChange / (totalPortfolioValue - totalPortfolioChange)) * 100;

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'stock': return 'trending_up';
      case 'crypto': return 'currency_bitcoin';
      case 'etf': return 'account_balance';
      default: return 'show_chart';
    }
  };

  const getTypeBadge = (type: string) => {
    const colors: { [key: string]: string } = {
      stock: 'info',
      crypto: 'warning',
      etf: 'success'
    };
    const colorKey = colors[type] || 'neutral';
    return (
      <Badge background={`${colorKey}-alpha-weak` as any} color={`${colorKey}-medium` as any}>
        {type.toUpperCase()}
      </Badge>
    );
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2
    }).format(amount);
  };

  const formatPercent = (percent: number) => {
    const sign = percent >= 0 ? '+' : '';
    return `${sign}${percent.toFixed(2)}%`;
  };

  return (
    <Flex fillWidth paddingX="m" paddingY="xl" direction="column" gap="xl">
      <Flex fillWidth horizontal="between" vertical="center">
        <Heading variant="display-strong-s">
          Investment Portfolio
        </Heading>
        <Button href="/dashboard" variant="secondary">
          Back to Dashboard
        </Button>
      </Flex>

      {/* Portfolio Overview */}
      <Card padding="xl" fillWidth style={{ 
        background: 'linear-gradient(135deg, var(--brand-alpha-weak) 0%, var(--accent-alpha-weak) 100%)',
        border: '1px solid var(--brand-border-medium)'
      }}>
        <Grid columns="3" gap="xl" fillWidth>
          <Flex direction="column" gap="m">
            <Text variant="body-default-m" color="brand-medium">Total Portfolio Value</Text>
            <Heading variant="display-strong-l" color="brand-strong">
              {formatCurrency(totalPortfolioValue)}
            </Heading>
            <Flex gap="s" vertical="center">
              <Icon 
                name={totalPortfolioChange >= 0 ? 'trending_up' : 'trending_down'} 
                size="s" 
                color={totalPortfolioChange >= 0 ? 'success-medium' : 'danger-medium'}
              />
              <Text 
                variant="body-default-s" 
                color={totalPortfolioChange >= 0 ? 'success-medium' : 'danger-medium'}
              >
                {formatCurrency(Math.abs(totalPortfolioChange))} ({formatPercent(totalPortfolioChangePercent)}) today
              </Text>
            </Flex>
          </Flex>

          <Flex direction="column" gap="s">
            <Text variant="body-default-m" color="brand-medium">Asset Allocation</Text>
            <Flex direction="column" gap="xs">
              <Flex horizontal="between" vertical="center">
                <Text variant="body-default-s">Stocks</Text>
                <Text variant="body-default-s" weight="strong">65%</Text>
              </Flex>
              <Flex horizontal="between" vertical="center">
                <Text variant="body-default-s">Crypto</Text>
                <Text variant="body-default-s" weight="strong">25%</Text>
              </Flex>
              <Flex horizontal="between" vertical="center">
                <Text variant="body-default-s">ETFs</Text>
                <Text variant="body-default-s" weight="strong">10%</Text>
              </Flex>
            </Flex>
          </Flex>

          <Flex direction="column" gap="s">
            <Text variant="body-default-m" color="brand-medium">Performance</Text>
            <Flex direction="column" gap="xs">
              <Flex horizontal="between" vertical="center">
                <Text variant="body-default-s">1 Day</Text>
                <Text variant="body-default-s" color="success-medium">+2.1%</Text>
              </Flex>
              <Flex horizontal="between" vertical="center">
                <Text variant="body-default-s">1 Week</Text>
                <Text variant="body-default-s" color="success-medium">+5.8%</Text>
              </Flex>
              <Flex horizontal="between" vertical="center">
                <Text variant="body-default-s">1 Month</Text>
                <Text variant="body-default-s" color="danger-medium">-1.2%</Text>
              </Flex>
              <Flex horizontal="between" vertical="center">
                <Text variant="body-default-s">1 Year</Text>
                <Text variant="body-default-s" color="success-medium">+18.5%</Text>
              </Flex>
            </Flex>
          </Flex>
        </Grid>
      </Card>

      {/* Tab Navigation */}
      <Flex gap="s" horizontal="center" fillWidth>
        <Button 
          variant={activeTab === 'portfolio' ? 'primary' : 'secondary'}
          onClick={() => setActiveTab('portfolio')}
        >
          My Portfolio
        </Button>
        <Button 
          variant={activeTab === 'market' ? 'primary' : 'secondary'}
          onClick={() => setActiveTab('market')}
        >
          Market
        </Button>
        <Button 
          variant={activeTab === 'invest' ? 'primary' : 'secondary'}
          onClick={() => setActiveTab('invest')}
        >
          Invest
        </Button>
        <Button 
          variant={activeTab === 'research' ? 'primary' : 'secondary'}
          onClick={() => setActiveTab('research')}
        >
          Research
        </Button>
      </Flex>

      {/* Portfolio Tab */}
      {activeTab === 'portfolio' && (
        <Card padding="xl" fillWidth>
          <Flex direction="column" gap="l">
            <Flex horizontal="between" vertical="center">
              <Heading variant="heading-strong-m">Holdings</Heading>
              <Button variant="secondary" size="s">
                Rebalance Portfolio
              </Button>
            </Flex>
            
            <Flex direction="column" gap="m">
              {portfolio.map((investment) => (
                <Card 
                  key={investment.symbol}
                  padding="l" 
                  style={{ 
                    border: '1px solid var(--neutral-border-weak)',
                    transition: 'all 0.2s ease'
                  }}
                >
                  <Flex horizontal="between" vertical="center">
                    <Flex gap="m" vertical="center">
                      <Icon name={getTypeIcon(investment.type)} size="m" color="brand-medium" />
                      <Flex direction="column" gap="xs">
                        <Flex gap="s" vertical="center">
                          <Text variant="body-default-m" weight="strong">{investment.symbol}</Text>
                          {getTypeBadge(investment.type)}
                        </Flex>
                        <Text variant="body-default-s" color="neutral-medium">
                          {investment.name}
                        </Text>
                        <Text variant="body-default-xs" color="neutral-weak">
                          {investment.shares} shares
                        </Text>
                      </Flex>
                    </Flex>
                    
                    <Flex direction="column" gap="xs" horizontal="end">
                      <Text variant="body-default-m" weight="strong">
                        {formatCurrency(investment.value)}
                      </Text>
                      <Text variant="body-default-s" color="neutral-medium">
                        {formatCurrency(investment.price)} per share
                      </Text>
                      <Flex gap="s" vertical="center">
                        <Icon 
                          name={investment.change >= 0 ? 'trending_up' : 'trending_down'} 
                          size="xs" 
                          color={investment.change >= 0 ? 'success-medium' : 'danger-medium'}
                        />
                        <Text 
                          variant="body-default-xs" 
                          color={investment.change >= 0 ? 'success-medium' : 'danger-medium'}
                        >
                          {formatCurrency(Math.abs(investment.change))} ({formatPercent(investment.changePercent)})
                        </Text>
                      </Flex>
                    </Flex>
                  </Flex>
                </Card>
              ))}
            </Flex>
          </Flex>
        </Card>
      )}

      {/* Market Tab */}
      {activeTab === 'market' && (
        <Card padding="xl" fillWidth>
          <Flex direction="column" gap="l">
            <Heading variant="heading-strong-m">Market Overview</Heading>
            
            <Grid columns="3" gap="m" fillWidth>
              <Card padding="l" style={{ border: '1px solid var(--neutral-border-weak)' }}>
                <Flex direction="column" gap="s">
                  <Text variant="body-default-s" color="neutral-medium">S&P 500</Text>
                  <Text variant="heading-strong-s">4,789.85</Text>
                  <Text variant="body-default-xs" color="success-medium">+0.85% (+40.15)</Text>
                </Flex>
              </Card>
              <Card padding="l" style={{ border: '1px solid var(--neutral-border-weak)' }}>
                <Flex direction="column" gap="s">
                  <Text variant="body-default-s" color="neutral-medium">NASDAQ</Text>
                  <Text variant="heading-strong-s">15,145.25</Text>
                  <Text variant="body-default-xs" color="success-medium">+1.2% (+180.32)</Text>
                </Flex>
              </Card>
              <Card padding="l" style={{ border: '1px solid var(--neutral-border-weak)' }}>
                <Flex direction="column" gap="s">
                  <Text variant="body-default-s" color="neutral-medium">Dow Jones</Text>
                  <Text variant="heading-strong-s">37,863.80</Text>
                  <Text variant="body-default-xs" color="danger-medium">-0.3% (-115.45)</Text>
                </Flex>
              </Card>
            </Grid>
            
            <Flex direction="column" gap="m">
              <Text variant="body-default-m" weight="strong">Trending Assets</Text>
              {marketData.map((asset) => (
                <Card 
                  key={asset.symbol}
                  padding="l" 
                  style={{ 
                    border: '1px solid var(--neutral-border-weak)',
                    transition: 'all 0.2s ease'
                  }}
                >
                  <Flex horizontal="between" vertical="center">
                    <Flex gap="m" vertical="center">
                      <Icon name={getTypeIcon(asset.type)} size="m" color="brand-medium" />
                      <Flex direction="column" gap="xs">
                        <Flex gap="s" vertical="center">
                          <Text variant="body-default-m" weight="strong">{asset.symbol}</Text>
                          {getTypeBadge(asset.type)}
                        </Flex>
                        <Text variant="body-default-s" color="neutral-medium">
                          {asset.name}
                        </Text>
                        <Text variant="body-default-xs" color="neutral-weak">
                          Volume: {asset.volume}
                        </Text>
                      </Flex>
                    </Flex>
                    
                    <Flex direction="column" gap="xs" horizontal="end">
                      <Text variant="body-default-m" weight="strong">
                        {formatCurrency(asset.price)}
                      </Text>
                      <Flex gap="s" vertical="center">
                        <Icon 
                          name={asset.change >= 0 ? 'trending_up' : 'trending_down'} 
                          size="xs" 
                          color={asset.change >= 0 ? 'success-medium' : 'danger-medium'}
                        />
                        <Text 
                          variant="body-default-xs" 
                          color={asset.change >= 0 ? 'success-medium' : 'danger-medium'}
                        >
                          {formatCurrency(Math.abs(asset.change))} ({formatPercent(asset.changePercent)})
                        </Text>
                      </Flex>
                      <Button variant="tertiary" size="s">
                        Add to Watchlist
                      </Button>
                    </Flex>
                  </Flex>
                </Card>
              ))}
            </Flex>
          </Flex>
        </Card>
      )}

      {/* Invest Tab */}
      {activeTab === 'invest' && (
        <Card padding="xl" fillWidth>
          <Flex direction="column" gap="l">
            <Heading variant="heading-strong-m">Start Investing</Heading>
            
            <Grid columns="2" gap="l" fillWidth>
              <Flex direction="column" gap="m">
                <Text variant="body-default-m" weight="strong">Quick Invest</Text>
                <Flex direction="column" gap="s">
                  <Text variant="body-default-s" color="neutral-medium">
                    Asset Symbol or Name
                  </Text>
                  <Input
                    id="asset"
                    type="text"
                    placeholder="e.g., AAPL, Bitcoin, VOO"
                    value={selectedAsset}
                    onChange={(e) => setSelectedAsset(e.target.value)}
                  />
                </Flex>
                
                <Flex direction="column" gap="s">
                  <Text variant="body-default-s" color="neutral-medium">
                    Investment Amount
                  </Text>
                  <Input
                    id="amount"
                    type="number"
                    placeholder="$0.00"
                    value={investAmount}
                    onChange={(e) => setInvestAmount(e.target.value)}
                  />
                </Flex>
                
                <Grid columns="3" gap="s" fillWidth>
                  <Button variant="secondary" size="s" onClick={() => setInvestAmount('100')}>
                    $100
                  </Button>
                  <Button variant="secondary" size="s" onClick={() => setInvestAmount('500')}>
                    $500
                  </Button>
                  <Button variant="secondary" size="s" onClick={() => setInvestAmount('1000')}>
                    $1,000
                  </Button>
                </Grid>
                
                <Button variant="primary">
                  Preview Order
                </Button>
              </Flex>
              
              <Flex direction="column" gap="m">
                <Text variant="body-default-m" weight="strong">Investment Options</Text>
                <Flex direction="column" gap="s">
                  <Card padding="m" style={{ border: '1px solid var(--neutral-border-weak)' }}>
                    <Flex direction="column" gap="xs">
                      <Text variant="body-default-s" weight="strong">Fractional Shares</Text>
                      <Text variant="body-default-xs" color="neutral-medium">
                        Invest any amount in expensive stocks
                      </Text>
                    </Flex>
                  </Card>
                  
                  <Card padding="m" style={{ border: '1px solid var(--neutral-border-weak)' }}>
                    <Flex direction="column" gap="xs">
                      <Text variant="body-default-s" weight="strong">Auto-Invest</Text>
                      <Text variant="body-default-xs" color="neutral-medium">
                        Set up recurring investments
                      </Text>
                    </Flex>
                  </Card>
                  
                  <Card padding="m" style={{ border: '1px solid var(--neutral-border-weak)' }}>
                    <Flex direction="column" gap="xs">
                      <Text variant="body-default-s" weight="strong">Dollar-Cost Averaging</Text>
                      <Text variant="body-default-xs" color="neutral-medium">
                        Reduce risk with regular investments
                      </Text>
                    </Flex>
                  </Card>
                </Flex>
              </Flex>
            </Grid>
          </Flex>
        </Card>
      )}

      {/* Research Tab */}
      {activeTab === 'research' && (
        <Card padding="xl" fillWidth>
          <Flex direction="column" gap="l">
            <Heading variant="heading-strong-m">Investment Research</Heading>
            
            <Grid columns="2" gap="l" fillWidth>
              <Flex direction="column" gap="m">
                <Text variant="body-default-m" weight="strong">Featured Articles</Text>
                <Flex direction="column" gap="s">
                  {[
                    {
                      title: "Tech Stocks Rally Continues",
                      summary: "AI companies lead market gains as earnings season approaches",
                      time: "2 hours ago",
                      category: "Market News"
                    },
                    {
                      title: "Cryptocurrency Market Update",
                      summary: "Bitcoin and Ethereum show strong support levels",
                      time: "4 hours ago",
                      category: "Crypto"
                    },
                    {
                      title: "ETF Investment Guide 2024",
                      summary: "Best practices for diversified portfolio building",
                      time: "1 day ago",
                      category: "Education"
                    }
                  ].map((article, index) => (
                    <Card 
                      key={index}
                      padding="m" 
                      style={{ border: '1px solid var(--neutral-border-weak)' }}
                    >
                      <Flex direction="column" gap="xs">
                        <Flex horizontal="between" vertical="center">
                          <Badge background="brand-alpha-weak" color="brand-medium">
                            {article.category}
                          </Badge>
                          <Text variant="body-default-xs" color="neutral-weak">
                            {article.time}
                          </Text>
                        </Flex>
                        <Text variant="body-default-s" weight="strong">
                          {article.title}
                        </Text>
                        <Text variant="body-default-xs" color="neutral-medium">
                          {article.summary}
                        </Text>
                      </Flex>
                    </Card>
                  ))}
                </Flex>
              </Flex>
              
              <Flex direction="column" gap="m">
                <Text variant="body-default-m" weight="strong">Market Insights</Text>
                <Card padding="l" style={{ 
                  background: 'linear-gradient(135deg, var(--success-alpha-weak) 0%, var(--info-alpha-weak) 100%)',
                  border: '1px solid var(--success-border-medium)'
                }}>
                  <Flex direction="column" gap="s">
                    <Icon name="lightbulb" size="m" color="success-medium" />
                    <Text variant="body-default-s" weight="strong" color="success-strong">
                      AI Investment Tip
                    </Text>
                    <Text variant="body-default-xs" color="success-medium">
                      Based on your portfolio, consider diversifying into international markets. 
                      Your current allocation is 85% US stocks.
                    </Text>
                    <Button variant="secondary" size="s">
                      View Recommendations
                    </Button>
                  </Flex>
                </Card>
                
                <Text variant="body-default-m" weight="strong">Popular Sectors</Text>
                <Grid columns="2" gap="s" fillWidth>
                  {[
                    { name: 'Technology', change: '+2.1%', color: 'success' },
                    { name: 'Healthcare', change: '+0.8%', color: 'success' },
                    { name: 'Energy', change: '-1.2%', color: 'danger' },
                    { name: 'Financials', change: '+1.5%', color: 'success' }
                  ].map((sector) => (
                    <Card 
                      key={sector.name}
                      padding="s" 
                      style={{ border: '1px solid var(--neutral-border-weak)' }}
                    >
                      <Flex horizontal="between" vertical="center">
                        <Text variant="body-default-xs">{sector.name}</Text>
                        <Text 
                          variant="body-default-xs" 
                          color={`${sector.color}-medium`}
                        >
                          {sector.change}
                        </Text>
                      </Flex>
                    </Card>
                  ))}
                </Grid>
              </Flex>
            </Grid>
          </Flex>
        </Card>
      )}
    </Flex>
  );
}
