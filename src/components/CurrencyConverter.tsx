'use client';

import React, { useState, useEffect } from 'react';
import { Flex, Card, Text, Input, Button, Icon, Heading } from '@once-ui-system/core';

interface CurrencyRate {
  code: string;
  name: string;
  rate: number;
  flag: string;
}

interface CurrencyConverterProps {
  balance: number;
}

export default function CurrencyConverter({ balance }: CurrencyConverterProps) {
  const [fromCurrency, setFromCurrency] = useState('USD');
  const [toCurrency, setToCurrency] = useState('EUR');
  const [amount, setAmount] = useState(balance.toString());
  const [convertedAmount, setConvertedAmount] = useState(0);
  const [exchangeRates, setExchangeRates] = useState<Record<string, CurrencyRate>>({});
  const [loading, setLoading] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<string>('');

  // Popular currencies with flags
  const currencies = [
    { code: 'USD', name: 'US Dollar', flag: '🇺🇸' },
    { code: 'EUR', name: 'Euro', flag: '🇪🇺' },
    { code: 'GBP', name: 'British Pound', flag: '🇬🇧' },
    { code: 'CAD', name: 'Canadian Dollar', flag: '🇨🇦' },
    { code: 'JPY', name: 'Japanese Yen', flag: '🇯🇵' },
    { code: 'AUD', name: 'Australian Dollar', flag: '🇦🇺' },
    { code: 'CHF', name: 'Swiss Franc', flag: '🇨🇭' },
    { code: 'CNY', name: 'Chinese Yuan', flag: '🇨🇳' },
    { code: 'KES', name: 'Kenyan Shilling', flag: '🇰🇪' },
    { code: 'NGN', name: 'Nigerian Naira', flag: '🇳🇬' },
    { code: 'ZAR', name: 'South African Rand', flag: '🇿🇦' },
    { code: 'GHS', name: 'Ghanaian Cedi', flag: '🇬🇭' }
  ];

  // Fetch exchange rates from our API endpoint
  const fetchExchangeRates = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/currency/convert?base=USD', {
        credentials: 'include'
      });
      
      if (response.ok) {
        const data = await response.json();
        
        // Convert to our format
        const formattedRates: Record<string, CurrencyRate> = {};
        currencies.forEach(currency => {
          formattedRates[currency.code] = {
            code: currency.code,
            name: currency.name,
            rate: currency.code === 'USD' ? 1 : (data.rates[currency.code] || 1),
            flag: currency.flag
          };
        });

        setExchangeRates(formattedRates);
        setLastUpdated(data.lastUpdated || new Date().toLocaleTimeString());
      } else {
        throw new Error('API request failed');
      }
    } catch (error) {
      console.error('Error fetching exchange rates:', error);
      // Use fallback rates
      const fallbackRates: Record<string, CurrencyRate> = {};
      currencies.forEach(currency => {
        const fallbackValues: Record<string, number> = {
          EUR: 0.85, GBP: 0.73, CAD: 1.25, JPY: 110.50, AUD: 1.35,
          CHF: 0.92, CNY: 6.45, KES: 110.0, NGN: 411.0, ZAR: 14.8, GHS: 6.1
        };
        fallbackRates[currency.code] = {
          code: currency.code,
          name: currency.name,
          rate: currency.code === 'USD' ? 1 : (fallbackValues[currency.code] || 1),
          flag: currency.flag
        };
      });
      setExchangeRates(fallbackRates);
      setLastUpdated('Offline rates');
    } finally {
      setLoading(false);
    }
  };

  // Convert currency
  const convertCurrency = () => {
    const fromRate = exchangeRates[fromCurrency]?.rate || 1;
    const toRate = exchangeRates[toCurrency]?.rate || 1;
    const inputAmount = parseFloat(amount) || 0;
    
    // Convert to USD first, then to target currency
    const usdAmount = inputAmount / fromRate;
    const converted = usdAmount * toRate;
    
    setConvertedAmount(converted);
  };

  // Update balance when prop changes
  useEffect(() => {
    setAmount(balance.toString());
  }, [balance]);

  // Initial fetch and auto-refresh every 5 minutes
  useEffect(() => {
    fetchExchangeRates();
    const interval = setInterval(fetchExchangeRates, 5 * 60 * 1000); // 5 minutes
    return () => clearInterval(interval);
  }, []);

  // Auto-convert when values change
  useEffect(() => {
    if (Object.keys(exchangeRates).length > 0) {
      convertCurrency();
    }
  }, [amount, fromCurrency, toCurrency, exchangeRates]);

  const swapCurrencies = () => {
    setFromCurrency(toCurrency);
    setToCurrency(fromCurrency);
  };

  const formatCurrency = (value: number, currencyCode: string) => {
    const currency = exchangeRates[currencyCode];
    if (!currency) return value.toFixed(2);
    
    // Handle different decimal places for different currencies
    const decimals = currencyCode === 'JPY' || currencyCode === 'KRW' ? 0 : 2;
    return value.toFixed(decimals);
  };

  return (
    <Card padding="xl" fillWidth style={{ 
      background: 'linear-gradient(135deg, var(--neutral-alpha-weak) 0%, var(--accent-alpha-weak) 100%)',
      border: '1px solid var(--neutral-border-medium)'
    }}>
      <Flex direction="column" gap="m">
        <Flex horizontal="between" vertical="center">
          <Heading variant="heading-strong-m">Currency Converter</Heading>
          <Flex horizontal="center" vertical="center" gap="xs">
            <Button
              variant="tertiary"
              size="s"
              prefixIcon="refresh"
              onClick={fetchExchangeRates}
              disabled={loading}
            >
              {loading ? 'Updating...' : 'Refresh'}
            </Button>
            {lastUpdated && (
              <Text variant="body-default-xs" color="neutral-medium">
                Updated: {lastUpdated}
              </Text>
            )}
          </Flex>
        </Flex>

        <Flex direction="column" gap="l">
          {/* From Currency */}
          <Flex direction="column" gap="s">
            <Text variant="body-default-s" color="neutral-medium">From</Text>
            <Flex gap="m" vertical="center">
              <Flex fillWidth>
                <select
                  id="from-currency"
                  value={fromCurrency}
                  onChange={(e) => setFromCurrency(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '12px',
                    borderRadius: '8px',
                    border: '1px solid var(--neutral-border-medium)',
                    background: 'var(--neutral-background-medium)',
                    color: 'var(--neutral-on-background-strong)',
                    fontSize: '14px'
                  }}
                >
                  {currencies.map(currency => (
                    <option key={currency.code} value={currency.code}>
                      {currency.flag} {currency.code} - {currency.name}
                    </option>
                  ))}
                </select>
              </Flex>
              <Flex fillWidth>
                <Input
                  id="from-amount"
                  type="number"
                  value={amount}
                  onChange={(e: any) => setAmount(e.target.value)}
                  placeholder="Enter amount"
                />
              </Flex>
            </Flex>
          </Flex>

          {/* Swap Button */}
          <Flex horizontal="center">
            <Button
              variant="secondary"
              size="s"
              prefixIcon="swap_vert"
              onClick={swapCurrencies}
              style={{ minWidth: 'auto', padding: '8px' }}
            >
              Swap
            </Button>
          </Flex>

          {/* To Currency */}
          <Flex direction="column" gap="s">
            <Text variant="body-default-s" color="neutral-medium">To</Text>
            <Flex gap="m" vertical="center">
              <Flex fillWidth>
                <select
                  id="to-currency"
                  value={toCurrency}
                  onChange={(e) => setToCurrency(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '12px',
                    borderRadius: '8px',
                    border: '1px solid var(--neutral-border-medium)',
                    background: 'var(--neutral-background-medium)',
                    color: 'var(--neutral-on-background-strong)',
                    fontSize: '14px'
                  }}
                >
                  {currencies.map(currency => (
                    <option key={currency.code} value={currency.code}>
                      {currency.flag} {currency.code} - {currency.name}
                    </option>
                  ))}
                </select>
              </Flex>
              <Flex fillWidth>
                <Card padding="m" fillWidth style={{ 
                  background: 'var(--accent-alpha-weak)',
                  border: '1px solid var(--accent-border-medium)'
                }}>
                  <Text variant="heading-strong-m" color="accent-strong">
                    {exchangeRates[toCurrency]?.flag} {formatCurrency(convertedAmount, toCurrency)}
                  </Text>
                </Card>
              </Flex>
            </Flex>
          </Flex>

          {/* Exchange Rate Info */}
          {exchangeRates[fromCurrency] && exchangeRates[toCurrency] && (
            <Card padding="m" fillWidth style={{ 
              background: 'var(--info-alpha-weak)',
              border: '1px solid var(--info-border-medium)'
            }}>
              <Flex horizontal="between" vertical="center">
                <Text variant="body-default-s" color="info-medium">
                  1 {fromCurrency} = {(exchangeRates[toCurrency].rate / exchangeRates[fromCurrency].rate).toFixed(4)} {toCurrency}
                </Text>
                <Text variant="body-default-xs" color="neutral-medium">
                  Live rates
                </Text>
              </Flex>
            </Card>
          )}

          {/* Popular Conversions */}
          <Flex direction="column" gap="s">
            <Text variant="body-default-s" color="neutral-medium">Quick Convert Your Balance</Text>
            <Flex gap="s" wrap={true}>
              {['EUR', 'GBP', 'CAD', 'KES', 'NGN'].map(currency => (
                <Button
                  key={currency}
                  variant="tertiary"
                  size="s"
                  onClick={() => {
                    setFromCurrency('USD');
                    setToCurrency(currency);
                    setAmount(balance.toString());
                  }}
                >
                  {exchangeRates[currency]?.flag} {currency}
                </Button>
              ))}
            </Flex>
          </Flex>
        </Flex>
      </Flex>
    </Card>
  );
}
