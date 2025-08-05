"use client";

import { useState } from "react";
import { Flex, Heading, Text, Button, Card, Input } from "@once-ui-system/core";

export default function DatabaseTest() {
  const [testResult, setTestResult] = useState('');
  const [loading, setLoading] = useState(false);

  const testDatabaseConnection = async () => {
    setLoading(true);
    setTestResult('Testing database connection...');
    
    try {
      // Test 1: Check if we can fetch transactions
      const transactionsResponse = await fetch('/api/wallet/transactions');
      const transactionsData = await transactionsResponse.json();
      
      if (transactionsResponse.ok) {
        setTestResult(`✅ Database connected! Found ${transactionsData.length || 0} transactions.`);
      } else {
        setTestResult(`❌ Database connection failed: ${transactionsData.error}`);
      }
    } catch (error: any) {
      setTestResult(`❌ Error: ${error?.message || 'Unknown error'}`);
    } finally {
      setLoading(false);
    }
  };

  const testAuthentication = async () => {
    setLoading(true);
    setTestResult('Testing authentication...');
    
    try {
      // Test login with demo user
      const loginResponse = await fetch('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          email: 'demo@bantu-sphere.com', 
          password: 'demo123' 
        })
      });
      
      if (loginResponse.ok) {
        setTestResult('✅ Authentication working! Demo user login successful.');
      } else {
        const errorData = await loginResponse.json();
        setTestResult(`❌ Authentication failed: ${errorData.message}`);
      }
    } catch (error: any) {
      setTestResult(`❌ Error: ${error?.message || 'Unknown error'}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Flex fillWidth paddingX="m" paddingY="xl" direction="column" gap="xl">
      <Flex fillWidth horizontal="between" vertical="center">
        <Heading variant="display-strong-s">Database Integration Test</Heading>
        <Button href="/dashboard" variant="secondary">Back to Dashboard</Button>
      </Flex>

      <Card padding="xl" fillWidth style={{ maxWidth: '600px', margin: '0 auto' }}>
        <Flex direction="column" gap="l">
          <Heading variant="heading-strong-m">System Status Check</Heading>
          
          <Text variant="body-default-s" color="neutral-medium">
            Use these tests to verify that your database integration is working correctly.
          </Text>

          <Flex direction="column" gap="m">
            <Button 
              onClick={testDatabaseConnection}
              variant="primary"
              disabled={loading}
              fillWidth
            >
              {loading ? 'Testing...' : 'Test Database Connection'}
            </Button>

            <Button 
              onClick={testAuthentication}
              variant="secondary"
              disabled={loading}
              fillWidth
            >
              {loading ? 'Testing...' : 'Test Authentication'}
            </Button>
          </Flex>

          {testResult && (
            <Card padding="m" style={{ 
              backgroundColor: testResult.includes('✅') ? 'var(--success-alpha-weak)' : 'var(--danger-alpha-weak)',
              border: testResult.includes('✅') ? '1px solid var(--success-border-medium)' : '1px solid var(--danger-border-medium)'
            }}>
              <Text variant="body-default-s" style={{ fontFamily: 'monospace' }}>
                {testResult}
              </Text>
            </Card>
          )}

          <Flex direction="column" gap="s">
            <Text variant="heading-strong-s">Setup Instructions:</Text>
            <Text variant="body-default-s" color="neutral-medium">
              1. Create a Supabase project at supabase.com
            </Text>
            <Text variant="body-default-s" color="neutral-medium">
              2. Update your .env.local with Supabase credentials
            </Text>
            <Text variant="body-default-s" color="neutral-medium">
              3. Run the SQL schema from database/schema.sql
            </Text>
            <Text variant="body-default-s" color="neutral-medium">
              4. Restart your development server
            </Text>
            <Text variant="body-default-s" color="neutral-medium">
              5. Run these tests to verify everything works
            </Text>
          </Flex>

          <Flex direction="column" gap="s">
            <Text variant="heading-strong-s">Demo Credentials:</Text>
            <Text variant="body-default-s" color="neutral-medium">
              Email: demo@bantu-sphere.com | Password: demo123
            </Text>
            <Text variant="body-default-s" color="neutral-medium">
              Email: test@bantu-sphere.com | Password: test123
            </Text>
          </Flex>
        </Flex>
      </Card>
    </Flex>
  );
}
