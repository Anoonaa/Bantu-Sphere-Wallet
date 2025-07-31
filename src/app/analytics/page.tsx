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
  Badge
} from "@once-ui-system/core";

interface SpendingData {
  category: string;
  amount: number;
  percentage: number;
  change: number;
  icon: string;
  color: string;
}

const spendingData: SpendingData[] = [
  { category: 'Food & Dining', amount: 450.30, percentage: 35, change: +12, icon: '🍽️', color: 'success-medium' },
  { category: 'Transportation', amount: 280.50, percentage: 22, change: -5, icon: '🚗', color: 'info-medium' },
  { category: 'Shopping', amount: 225.75, percentage: 18, change: +25, icon: '🛍️', color: 'warning-medium' },
  { category: 'Bills & Utilities', amount: 180.00, percentage: 14, change: 0, icon: '💡', color: 'neutral-medium' },
  { category: 'Entertainment', amount: 120.45, percentage: 9, change: -15, icon: '🎬', color: 'accent-medium' },
  { category: 'Other', amount: 25.00, percentage: 2, change: +5, icon: '💳', color: 'danger-medium' }
];

const monthlyTrends = [
  { month: 'Jan', amount: 1250 },
  { month: 'Feb', amount: 1380 },
  { month: 'Mar', amount: 1150 },
  { month: 'Apr', amount: 1420 },
  { month: 'May', amount: 1320 },
  { month: 'Jun', amount: 1282 }
];

export default function Analytics() {
  const [timeRange, setTimeRange] = useState('This Month');
  
  const totalSpent = spendingData.reduce((sum, item) => sum + item.amount, 0);
  const averageDaily = totalSpent / 30;

  const SimpleChart = ({ data }: { data: any[] }) => (
    <Flex direction="column" gap="s" fillWidth>
      {data.map((item, index) => (
        <Flex key={item.month} gap="s" vertical="center" fillWidth>
          <Text variant="body-default-xs" style={{ minWidth: '30px' }}>{item.month}</Text>
          <Flex 
            background="neutral-alpha-weak" 
            radius="s" 
            style={{ 
              height: '20px', 
              flex: 1,
              position: 'relative',
              overflow: 'hidden'
            }}
          >
            <Flex 
              background="accent-medium" 
              style={{ 
                width: `${(item.amount / Math.max(...data.map(d => d.amount))) * 100}%`,
                height: '100%',
                borderRadius: 'var(--radius-s)'
              }} 
            />
          </Flex>
          <Text variant="body-default-xs" style={{ minWidth: '50px', textAlign: 'right' }}>
            ${item.amount}
          </Text>
        </Flex>
      ))}
    </Flex>
  );

  return (
    <Flex fillWidth paddingX="m" paddingY="xl" direction="column" gap="xl">
      <Flex fillWidth horizontal="between" vertical="center">
        <Heading variant="display-strong-s">
          Spending Analytics
        </Heading>
        <Button href="/dashboard" variant="secondary">
          Back to Dashboard
        </Button>
      </Flex>

      {/* Time Range Selector */}
      <Card padding="l" fillWidth>
        <Flex gap="m" horizontal="center" wrap>
          {['This Week', 'This Month', 'Last 3 Months', 'This Year'].map((range) => (
            <Button
              key={range}
              variant={timeRange === range ? "primary" : "secondary"}
              onClick={() => setTimeRange(range)}
              size="s"
            >
              {range}
            </Button>
          ))}
        </Flex>
      </Card>

      {/* Overview Cards */}
      <Grid columns="4" gap="m" fillWidth>
        <Card padding="l" style={{ border: '1px solid var(--neutral-border-weak)' }}>
          <Flex direction="column" gap="s">
            <Text variant="body-default-xs" color="neutral-medium">Total Spent</Text>
            <Text variant="heading-strong-l" color="accent-medium">${totalSpent.toFixed(2)}</Text>
            <Badge background="success-alpha-weak" color="success-medium">
              -5% vs last month
            </Badge>
          </Flex>
        </Card>
        
        <Card padding="l" style={{ border: '1px solid var(--neutral-border-weak)' }}>
          <Flex direction="column" gap="s">
            <Text variant="body-default-xs" color="neutral-medium">Daily Average</Text>
            <Text variant="heading-strong-l" color="info-medium">${averageDaily.toFixed(2)}</Text>
            <Badge background="info-alpha-weak" color="info-medium">
              ${(averageDaily * 7).toFixed(2)} weekly
            </Badge>
          </Flex>
        </Card>
        
        <Card padding="l" style={{ border: '1px solid var(--neutral-border-weak)' }}>
          <Flex direction="column" gap="s">
            <Text variant="body-default-xs" color="neutral-medium">Transactions</Text>
            <Text variant="heading-strong-l" color="warning-medium">47</Text>
            <Badge background="warning-alpha-weak" color="warning-medium">
              +12 this month
            </Badge>
          </Flex>
        </Card>
        
        <Card padding="l" style={{ border: '1px solid var(--neutral-border-weak)' }}>
          <Flex direction="column" gap="s">
            <Text variant="body-default-xs" color="neutral-medium">Top Category</Text>
            <Text variant="heading-strong-l" color="success-medium">Food</Text>
            <Badge background="success-alpha-weak" color="success-medium">
              35% of spending
            </Badge>
          </Flex>
        </Card>
      </Grid>

      {/* Spending by Category */}
      <Card padding="xl" fillWidth>
        <Flex direction="column" gap="l">
          <Heading variant="heading-strong-m">Spending by Category</Heading>
          <Grid columns="2" gap="xl" fillWidth>
            {/* Category List */}
            <Flex direction="column" gap="m">
              {spendingData.map((item) => (
                <Flex 
                  key={item.category}
                  horizontal="between" 
                  vertical="center"
                  paddingY="m"
                  paddingX="l"
                  radius="s"
                  style={{ 
                    border: '1px solid var(--neutral-border-weak)',
                    transition: 'all 0.2s ease',
                    cursor: 'pointer'
                  }}
                >
                  <Flex gap="m" vertical="center">
                    <Text style={{ fontSize: '1.5rem' }}>{item.icon}</Text>
                    <Flex direction="column" gap="xs">
                      <Text variant="body-default-m">{item.category}</Text>
                      <Text variant="body-default-xs" color="neutral-medium">
                        {item.percentage}% of total
                      </Text>
                    </Flex>
                  </Flex>
                  <Flex direction="column" gap="xs" horizontal="end">
                    <Text variant="body-default-m" color={item.color}>
                      ${item.amount.toFixed(2)}
                    </Text>
                    <Badge 
                      background={item.change >= 0 ? "danger-alpha-weak" : "success-alpha-weak"}
                      color={item.change >= 0 ? "danger-medium" : "success-medium"}
                    >
                      {item.change >= 0 ? '+' : ''}{item.change}%
                    </Badge>
                  </Flex>
                </Flex>
              ))}
            </Flex>
            
            {/* Visual Chart Placeholder */}
            <Flex direction="column" gap="m">
              <Text variant="body-default-m" weight="strong">Category Distribution</Text>
              <Flex 
                style={{ 
                  width: '100%',
                  height: '300px',
                  position: 'relative'
                }}
                horizontal="center"
                vertical="center"
                background="neutral-alpha-weak"
                radius="m"
              >
                {/* Pie Chart Simulation */}
                <div style={{
                  width: '200px',
                  height: '200px',
                  borderRadius: '50%',
                  background: `conic-gradient(
                    var(--success-medium) 0deg ${spendingData[0].percentage * 3.6}deg,
                    var(--info-medium) ${spendingData[0].percentage * 3.6}deg ${(spendingData[0].percentage + spendingData[1].percentage) * 3.6}deg,
                    var(--warning-medium) ${(spendingData[0].percentage + spendingData[1].percentage) * 3.6}deg ${(spendingData[0].percentage + spendingData[1].percentage + spendingData[2].percentage) * 3.6}deg,
                    var(--neutral-medium) ${(spendingData[0].percentage + spendingData[1].percentage + spendingData[2].percentage) * 3.6}deg ${(spendingData[0].percentage + spendingData[1].percentage + spendingData[2].percentage + spendingData[3].percentage) * 3.6}deg,
                    var(--accent-medium) ${(spendingData[0].percentage + spendingData[1].percentage + spendingData[2].percentage + spendingData[3].percentage) * 3.6}deg ${(spendingData[0].percentage + spendingData[1].percentage + spendingData[2].percentage + spendingData[3].percentage + spendingData[4].percentage) * 3.6}deg,
                    var(--danger-medium) ${(spendingData[0].percentage + spendingData[1].percentage + spendingData[2].percentage + spendingData[3].percentage + spendingData[4].percentage) * 3.6}deg 360deg
                  )`,
                  position: 'relative'
                }}>
                  <div style={{
                    position: 'absolute',
                    top: '50%',
                    left: '50%',
                    transform: 'translate(-50%, -50%)',
                    width: '100px',
                    height: '100px',
                    backgroundColor: 'var(--neutral-background-weak)',
                    borderRadius: '50%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexDirection: 'column'
                  }}>
                    <Text variant="body-default-xs" color="neutral-medium">Total</Text>
                    <Text variant="body-default-m" weight="strong">${totalSpent.toFixed(0)}</Text>
                  </div>
                </div>
              </Flex>
            </Flex>
          </Grid>
        </Flex>
      </Card>

      {/* Monthly Trends */}
      <Card padding="xl" fillWidth>
        <Flex direction="column" gap="l">
          <Heading variant="heading-strong-m">Monthly Spending Trends</Heading>
          <SimpleChart data={monthlyTrends} />
        </Flex>
      </Card>

      {/* Insights & Recommendations */}
      <Card padding="xl" fillWidth>
        <Flex direction="column" gap="l">
          <Heading variant="heading-strong-m">Smart Insights</Heading>
          <Grid columns="2" gap="m" fillWidth>
            <Card padding="l" style={{ border: '1px solid var(--success-border-weak)', background: 'var(--success-alpha-weak)' }}>
              <Flex direction="column" gap="s">
                <Flex gap="s" vertical="center">
                  <Icon name="trendingDown" size="s" color="success-medium" />
                  <Text variant="body-default-m" weight="strong" color="success-medium">Great Progress!</Text>
                </Flex>
                <Text variant="body-default-s" color="success-medium">
                  You've reduced dining expenses by 12% this month. Keep it up!
                </Text>
              </Flex>
            </Card>
            
            <Card padding="l" style={{ border: '1px solid var(--warning-border-weak)', background: 'var(--warning-alpha-weak)' }}>
              <Flex direction="column" gap="s">
                <Flex gap="s" vertical="center">
                  <Icon name="alert" size="s" color="warning-medium" />
                  <Text variant="body-default-m" weight="strong" color="warning-medium">Watch Out</Text>
                </Flex>
                <Text variant="body-default-s" color="warning-medium">
                  Shopping expenses increased 25%. Consider setting a budget limit.
                </Text>
              </Flex>
            </Card>
          </Grid>
        </Flex>
      </Card>

      {/* Export Options */}
      <Card padding="xl" fillWidth>
        <Flex direction="column" gap="l">
          <Heading variant="heading-strong-m">Export Your Data</Heading>
          <Flex gap="m" wrap>
            <Button variant="secondary">
              <Icon name="download" size="s" />
              Download PDF Report
            </Button>
            <Button variant="secondary">
              <Icon name="table" size="s" />
              Export CSV
            </Button>
            <Button variant="secondary">
              <Icon name="mail" size="s" />
              Email Summary
            </Button>
          </Flex>
        </Flex>
      </Card>
    </Flex>
  );
}
