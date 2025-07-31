"use client";

import { useState, useEffect } from "react";
import { Flex, Heading, Text, Button, Card, Spinner } from "@once-ui-system/core";

interface User {
  id: string;
  email: string;
  name: string;
  balance: number;
}

export default function Profile() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchUserData();
  }, []);

  const fetchUserData = async () => {
    try {
      const response = await fetch('/api/check-auth');
      if (response.ok) {
        const data = await response.json();
        if (data.user) {
          setUser(data.user);
        }
      }
    } catch (error) {
      console.error('Error fetching user data:', error);
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    try {
      await fetch('/api/logout', { method: 'POST' });
      window.location.href = '/';
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  if (loading) {
    return (
      <Flex fillWidth paddingY="128" horizontal="center">
        <Spinner />
      </Flex>
    );
  }

  if (!user) {
    return (
      <Flex fillWidth paddingY="128" horizontal="center">
        <Text>User not found</Text>
      </Flex>
    );
  }

  return (
    <Flex fillWidth paddingX="m" paddingY="xl" direction="column" gap="xl">
      <Flex fillWidth horizontal="between" vertical="center">
        <Heading variant="display-strong-s">
          Profile
        </Heading>
        <Button href="/dashboard" variant="secondary">
          Back to Dashboard
        </Button>
      </Flex>

      {/* User Info Card */}
      <Card padding="xl" fillWidth>
        <Flex direction="column" gap="l">
          <Heading variant="heading-strong-m">Account Information</Heading>
          
          <Flex direction="column" gap="m">
            <Flex direction="column" gap="xs">
              <Text variant="body-default-s" color="neutral-medium">
                Full Name
              </Text>
              <Text variant="body-default-m">
                {user.name}
              </Text>
            </Flex>

            <Flex direction="column" gap="xs">
              <Text variant="body-default-s" color="neutral-medium">
                Email Address
              </Text>
              <Text variant="body-default-m">
                {user.email}
              </Text>
            </Flex>

            <Flex direction="column" gap="xs">
              <Text variant="body-default-s" color="neutral-medium">
                User ID
              </Text>
              <Text variant="body-default-m" style={{ fontFamily: 'monospace' }}>
                {user.id}
              </Text>
            </Flex>

            <Flex direction="column" gap="xs">
              <Text variant="body-default-s" color="neutral-medium">
                Account Balance
              </Text>
              <Text variant="heading-strong-l" color="accent-medium">
                ${(user.balance / 100).toFixed(2)}
              </Text>
            </Flex>
          </Flex>
        </Flex>
      </Card>

      {/* Security Settings */}
      <Card padding="xl" fillWidth>
        <Flex direction="column" gap="l">
          <Heading variant="heading-strong-m">Security Settings</Heading>
          
          <Flex direction="column" gap="m">
            <Flex horizontal="between" vertical="center">
              <Text variant="body-default-m">Two-Factor Authentication</Text>
              <Text variant="body-default-s" color="success-medium">Enabled</Text>
            </Flex>
            
            <Flex horizontal="between" vertical="center">
              <Text variant="body-default-m">SMS Alerts</Text>
              <Text variant="body-default-s" color="success-medium">Enabled</Text>
            </Flex>
            
            <Flex horizontal="between" vertical="center">
              <Text variant="body-default-m">Email Notifications</Text>
              <Text variant="body-default-s" color="success-medium">Enabled</Text>
            </Flex>
            
            <Flex horizontal="between" vertical="center">
              <Text variant="body-default-m">Transaction PIN</Text>
              <Text variant="body-default-s" color="warning-medium">Disabled</Text>
            </Flex>
          </Flex>
        </Flex>
      </Card>

      {/* Account Actions */}
      <Card padding="xl" fillWidth>
        <Flex direction="column" gap="l">
          <Heading variant="heading-strong-m">Account Actions</Heading>
          
          <Flex direction="column" gap="m">
            <Button variant="secondary" fillWidth>
              Change Password
            </Button>
            <Button variant="secondary" fillWidth>
              Update Security Settings
            </Button>
            <Button variant="secondary" fillWidth>
              Download Transaction History
            </Button>
            <Button variant="danger" fillWidth onClick={logout}>
              Sign Out
            </Button>
          </Flex>
        </Flex>
      </Card>

      {/* Demo Notice */}
      <Card padding="l" fillWidth>
        <Flex direction="column" gap="s">
          <Heading variant="heading-strong-s" color="warning-medium">
            Demo Account Notice
          </Heading>
          <Text variant="body-default-s" color="neutral-medium">
            This is a demo wallet application. No real money transactions are processed. 
            All balances and transactions are simulated for demonstration purposes only.
          </Text>
        </Flex>
      </Card>
    </Flex>
  );
}
