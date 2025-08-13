"use client";

import { useState } from "react";
import { Button, Input, Text, Flex, Card, Heading } from "@once-ui-system/core";

export const LoginForm = () => {
  const [formData, setFormData] = useState({
    identifier: '', // email or phone
    password: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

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

  const demoLogin = async (emailOrPhone: string, password: string) => {
    setFormData({ identifier: emailOrPhone, password });
    try {
      setLoading(true);
      setError('');
      const response = await fetch('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identifier: emailOrPhone, password }),
        credentials: 'include'
      });
      const data = await response.json();
      if (response.ok) {
        window.location.href = '/dashboard';
      } else {
        setError(data.message || 'Login failed');
      }
    } catch {
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
  <Card padding="xl" maxWidth={24} className="login-form" style={{ margin: '0 auto' }}>
      <form onSubmit={handleSubmit}>
  <Flex direction="column" gap="l" horizontal="center" style={{ alignItems: 'center' }}>
          <Heading variant="heading-strong-l" align="center">
            Sign In to Bantu Cash
          </Heading>
          
          {/* Email Field with Custom Header */}
          <Flex direction="column" gap="s" style={{ width: '100%', maxWidth: '420px', margin: '0 auto' }}>
            <Text variant="body-default-s" weight="strong" align="center">
              Email or Phone
            </Text>
            <Input
              id="identifier"
              name="identifier"
              type="text"
              placeholder="email@example.com or +263 77 123 4567"
              value={formData.identifier}
              onChange={handleInputChange}
              required
              style={{ textAlign: 'center', paddingLeft: '1rem', paddingRight: '1rem' }}
            />
          </Flex>

          {/* Password Field with Custom Header */}
          <Flex direction="column" gap="s" style={{ width: '100%', maxWidth: '420px', margin: '0 auto' }}>
            <Text variant="body-default-s" weight="strong" align="center">
              Password
            </Text>
            <div style={{ position: 'relative', width: '100%', display: 'flex', justifyContent: 'center' }}>
              <Input
                id="password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                placeholder="Enter your password"
                value={formData.password}
                onChange={handleInputChange}
                required
                style={{ textAlign: 'center', paddingRight: '3.5rem' }}
              />
              <Button
                type="button"
                variant="tertiary"
                size="s"
                onClick={() => setShowPassword(p => !p)}
                style={{ position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)', minWidth: '28px' }}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? '🙈' : '👁️'}
              </Button>
            </div>
          </Flex>

          {error && (
            <Text color="danger-medium" variant="body-default-s">
              {error}
            </Text>
          )}

          <Button 
            type="submit" 
            variant="primary" 
            disabled={loading || !formData.identifier || !formData.password}
            fillWidth
          >
            {loading ? 'Signing In...' : 'Sign In'}
          </Button>

          {/* Demo Login Buttons */}
          <Flex direction="column" gap="s" style={{ width: '100%', maxWidth: '420px', margin: '0 auto' }}>
            <Text variant="body-default-s" color="neutral-medium" align="center">
              Demo Accounts:
            </Text>
            <Button
              type="button"
              variant="secondary"
              size="s"
              onClick={() => demoLogin('demo@bantu.cash', 'demo123')}
            >
              Demo User ($500 balance)
            </Button>
            <Button
              type="button"
              variant="secondary"
              size="s"
              onClick={() => demoLogin('test@bantu.cash', 'test123')}
            >
              Test User ($250 balance)
            </Button>
          </Flex>
        </Flex>
      </form>
    </Card>
  );
};
