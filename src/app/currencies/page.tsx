"use client";

import { useState, useEffect } from "react";
import { 
  Flex, 
  Heading, 
  Text, 
  Button, 
  Card, 
  Grid,
  Icon,
  Badge,
  Input,
  Spinner
} from "@once-ui-system/core";

interface Currency {
  code: string;
  name: string;
  symbol: string;
  rate: number;
  flag: string;
  balance: number;
  isPrimary: boolean;
}

export default function MultiCurrency() {
  const [currencies, setCurrencies] = useState<Currency[]>([]);
  const [totalValueUSD, setTotalValueUSD] = useState(0);
  const [loading, setLoading] = useState(true);
  const [selectedCurrency, setSelectedCurrency] = useState('USD');
  const [convertAmount, setConvertAmount] = useState('');
  const [fromCurrency, setFromCurrency] = useState('USD');
  const [toCurrency, setToCurrency] = useState('EUR');
  const [convertedAmount, setConvertedAmount] = useState(0);

  useEffect(() => {
    fetchCurrencies();
  }, []);

  const fetchCurrencies = async () => {
    try {
      const response = await fetch('/api/wallet/currencies', {
        credentials: 'include'
      });
      
      if (response.ok) {
        const data = await response.json();
        setCurrencies(data.currencies);
        setTotalValueUSD(data.totalValueUSD);
      }
    } catch (error) {
      console.error('Error fetching currencies:', error);
    } finally {
      setLoading(false);
    }
  };

  const convertCurrency = async () => {
    if (!convertAmount || parseFloat(convertAmount) <= 0) return;

    try {
      const response = await fetch('/api/wallet/currencies', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          fromCurrency,
          toCurrency,
          amount: parseFloat(convertAmount)
        })
      });

      if (response.ok) {
        const data = await response.json();
        setConvertedAmount(data.convertedAmount);
      }
    } catch (error) {
      console.error('Error converting currency:', error);
    }
  };

  if (loading) {
    return (
      <Flex fillWidth paddingY="128" horizontal="center">
        <Spinner />
      </Flex>
    );
  }

  return (
    <Flex fillWidth paddingX="m" paddingY="xl" direction="column" gap="xl">
      <Flex fillWidth horizontal="between" vertical="center">
        <Heading variant="display-strong-s">
          Multi-Currency Wallet
        </Heading>
        <Button href="/dashboard" variant="secondary">
          Back to Dashboard
        </Button>
      </Flex>

      {/* Total Portfolio Value */}
      <Card padding="xl" fillWidth style={{ 
        background: 'linear-gradient(135deg, var(--info-alpha-weak) 0%, var(--accent-alpha-weak) 100%)',
        border: '1px solid var(--info-border-medium)'
      }}>
        <Flex direction="column" gap="m" horizontal="center">
          <Text variant="body-default-s" color="neutral-medium" align="center">
            Total Portfolio Value
          </Text>
          <Heading variant="display-strong-l" color="info-strong" align="center">
            ${totalValueUSD.toFixed(2)}
          </Heading>
          <Badge background="success-alpha-weak" color="success-medium">
            +5.2% today
          </Badge>
        </Flex>
      </Card>

      {/* Currency Balances */}
      <Card padding="xl" fillWidth>
        <Flex direction="column" gap="l">
          <Heading variant="heading-strong-m">Your Currencies</Heading>
          <Grid columns="2" gap="m" fillWidth>
            {currencies.map((currency) => (
              <Card 
                key={currency.code} 
                padding="l" 
                style={{ 
                  border: '1px solid var(--neutral-border-weak)',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease'
                }}
              >
                <Flex direction="column" gap="m">
                  <Flex horizontal="between" vertical="center">
                    <Flex gap="s" vertical="center">
                      <Text style={{ fontSize: '1.5rem' }}>{currency.flag}</Text>
                      <Flex direction="column">
                        <Text variant="body-default-m" weight="strong">{currency.code}</Text>
                        <Text variant="body-default-xs" color="neutral-medium">{currency.name}</Text>
                      </Flex>
                    </Flex>
                    <Icon name="chevronRight" size="s" color="neutral-medium" />
                  </Flex>
                  
                  <Flex direction="column" gap="xs">
                    <Text variant="heading-strong-l" color="accent-medium">
                      {currency.symbol}{currency.balance.toLocaleString()}
                    </Text>
                    <Text variant="body-default-xs" color="neutral-medium">
                      ≈ ${(currency.balance * currency.rate).toFixed(2)} USD
                    </Text>
                  </Flex>
                  
                  <Flex gap="s">
                    <Button variant="primary" size="s" style={{ flex: 1 }}>
                      Send
                    </Button>
                    <Button variant="secondary" size="s" style={{ flex: 1 }}>
                      Receive
                    </Button>
                  </Flex>
                </Flex>
              </Card>
            ))}
          </Grid>
        </Flex>
      </Card>

      {/* Currency Converter */}
      <Card padding="xl" fillWidth>
        <Flex direction="column" gap="l">
          <Heading variant="heading-strong-m">Currency Converter</Heading>
          <Grid columns="2" gap="m" fillWidth>
            <Flex direction="column" gap="m">
              <Text variant="body-default-s" color="neutral-medium">From</Text>
              <select 
                value={fromCurrency} 
                onChange={(e) => setFromCurrency(e.target.value)}
                style={{
                  padding: '0.75rem',
                  border: '1px solid var(--neutral-border-medium)',
                  borderRadius: 'var(--radius-s)',
                  background: 'var(--neutral-background-weak)',
                  color: 'var(--neutral-text-strong)',
                  width: '100%'
                }}
              >
                {currencies.map(currency => (
                  <option key={currency.code} value={currency.code}>
                    {currency.flag} {currency.code} - {currency.name}
                  </option>
                ))}
              </select>
              <Input 
                id="convertAmount"
                type="number" 
                placeholder="Enter amount"
                value={convertAmount}
                onChange={(e) => setConvertAmount(e.target.value)}
              />
            </Flex>
            
            <Flex direction="column" gap="m">
              <Text variant="body-default-s" color="neutral-medium">To</Text>
              <select 
                value={toCurrency} 
                onChange={(e) => setToCurrency(e.target.value)}
                style={{
                  padding: '0.75rem',
                  border: '1px solid var(--neutral-border-medium)',
                  borderRadius: 'var(--radius-s)',
                  background: 'var(--neutral-background-weak)',
                  color: 'var(--neutral-text-strong)',
                  width: '100%'
                }}
              >
                {currencies.map(currency => (
                  <option key={currency.code} value={currency.code}>
                    {currency.flag} {currency.code} - {currency.name}
                  </option>
                ))}
              </select>
              <Flex 
                padding="m" 
                background="neutral-alpha-weak" 
                radius="m"
                vertical="center"
                style={{ minHeight: '44px' }}
              >
                <Text variant="body-default-m" color="accent-medium">
                  {convertAmount && convertedAmount ? 
                    convertedAmount.toFixed(6) : 
                    '0.00'
                  }
                </Text>
              </Flex>
            </Flex>
          </Grid>
          
          <Button 
            variant="primary" 
            fillWidth
            onClick={convertCurrency}
            disabled={!convertAmount || parseFloat(convertAmount) <= 0}
          >
            Convert Currency
          </Button>
        </Flex>
      </Card>

      {/* Market Trends */}
      <Card padding="xl" fillWidth>
        <Flex direction="column" gap="l">
          <Heading variant="heading-strong-m">Market Trends</Heading>
          <Grid columns="3" gap="m" fillWidth>
            <Card padding="m" style={{ border: '1px solid var(--neutral-border-weak)' }}>
              <Flex direction="column" gap="xs">
                <Text variant="body-default-xs" color="neutral-medium">BTC/USD</Text>
                <Text variant="body-default-m" color="success-medium">+2.5%</Text>
                <Text variant="body-default-xs">$42,150.30</Text>
              </Flex>
            </Card>
            <Card padding="m" style={{ border: '1px solid var(--neutral-border-weak)' }}>
              <Flex direction="column" gap="xs">
                <Text variant="body-default-xs" color="neutral-medium">EUR/USD</Text>
                <Text variant="body-default-m" color="danger-medium">-0.3%</Text>
                <Text variant="body-default-xs">0.8502</Text>
              </Flex>
            </Card>
            <Card padding="m" style={{ border: '1px solid var(--neutral-border-weak)' }}>
              <Flex direction="column" gap="xs">
                <Text variant="body-default-xs" color="neutral-medium">GBP/USD</Text>
                <Text variant="body-default-m" color="success-medium">+0.8%</Text>
                <Text variant="body-default-xs">0.7305</Text>
              </Flex>
            </Card>
          </Grid>
        </Flex>
      </Card>
    </Flex>
  );
}
