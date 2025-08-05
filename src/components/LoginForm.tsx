"use client";

import { useState } from "react";
import { Button, Input, Text, Flex, Card, Heading } from "@once-ui-system/core";

export const LoginForm = () => {
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      // Clear any existing cookies first
      document.cookie = "authToken=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
      document.cookie = "auth-token=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
      
      const response = await fetch('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
        credentials: 'include'
      });

      const data = await response.json();

      if (response.ok) {
        // Force a full page reload to ensure the auth state is properly refreshed
        window.location.href = '/dashboard';
      } else {
        setError(data.message || 'Login failed');
      }
    } catch (err) {
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const demoLogin = (email: string, password: string) => {
    setFormData({ email, password });
  };

  return (
    <Card padding="xl" maxWidth={24} className="login-form" style={{ margin: '0 auto' }}>
      <form onSubmit={handleSubmit}>
        <Flex direction="column" gap="l" horizontal="center">
          <Heading variant="heading-strong-l" align="center">
            Sign In to Bantu-Sphere
          </Heading>
          
          {/* Email Field with Custom Header */}
          <Flex direction="column" gap="s" style={{ width: '100%', maxWidth: '400px' }}>
            <Text variant="body-default-s" weight="strong" align="center">
              Email
            </Text>
            <Input
              id="email"
              name="email"
              type="email"
              placeholder="Enter your email"
              value={formData.email}
              onChange={handleInputChange}
              required
              style={{ textAlign: 'center' }}
            />
          </Flex>

          {/* Password Field with Custom Header */}
          <Flex direction="column" gap="s" style={{ width: '100%', maxWidth: '400px' }}>
            <Text variant="body-default-s" weight="strong" align="center">
              Password
            </Text>
            <Input
              id="password"
              name="password"
              type="password"
              placeholder="Enter your password"
              value={formData.password}
              onChange={handleInputChange}
              required
              style={{ textAlign: 'center' }}
            />
          </Flex>

          {error && (
            <Text color="danger-medium" variant="body-default-s">
              {error}
            </Text>
          )}

          <Button 
            type="submit" 
            variant="primary" 
            disabled={loading || !formData.email || !formData.password}
            fillWidth
          >
            {loading ? 'Signing In...' : 'Sign In'}
          </Button>

          {/* Demo Login Buttons */}
          <Flex direction="column" gap="s">
            <Text variant="body-default-s" color="neutral-medium" align="center">
              Demo Accounts:
            </Text>
            <Button
              type="button"
              variant="secondary"
              size="s"
              onClick={() => demoLogin('demo@bantu-sphere.com', 'demo123')}
            >
              Demo User ($500 balance)
            </Button>
            <Button
              type="button"
              variant="secondary"
              size="s"
              onClick={() => demoLogin('test@bantu-sphere.com', 'test123')}
            >
              Test User ($250 balance)
            </Button>
          </Flex>
        </Flex>
      </form>
    </Card>
  );
};
