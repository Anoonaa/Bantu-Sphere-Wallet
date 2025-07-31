"use client";

import { useState } from "react";
import { Flex, Heading, Text, Button, Card, Input, Spinner } from "@once-ui-system/core";

export default function Send() {
  const [formData, setFormData] = useState({
    recipientEmail: '',
    amount: '',
    description: ''
  });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const response = await fetch('/api/wallet/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          recipientEmail: formData.recipientEmail,
          amount: parseFloat(formData.amount),
          description: formData.description || 'Payment'
        })
      });

      const data = await response.json();

      if (response.ok) {
        setSuccess(true);
        setFormData({ recipientEmail: '', amount: '', description: '' });
      } else {
        setError(data.message || 'Transfer failed');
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

  if (success) {
    return (
      <Flex fillWidth paddingX="m" paddingY="xl" direction="column" gap="xl">
        <Card padding="xl" fillWidth>
          <Flex direction="column" gap="l" vertical="center" horizontal="center">
            <Heading variant="display-strong-s" color="success-medium" align="center">
              Transfer Successful!
            </Heading>
            <Text color="neutral-medium" align="center">
              Your payment has been sent successfully.
            </Text>
            <Flex gap="m" horizontal="center">
              <Button onClick={() => setSuccess(false)} variant="primary">
                Send Another
              </Button>
              <Button href="/dashboard" variant="secondary">
                Back to Dashboard
              </Button>
            </Flex>
          </Flex>
        </Card>
      </Flex>
    );
  }

  return (
    <Flex fillWidth paddingX="m" paddingY="xl" direction="column" gap="xl">
      <Flex fillWidth horizontal="between" vertical="center">
        <Heading variant="display-strong-s">
          Send Money
        </Heading>
        <Button href="/dashboard" variant="secondary">
          Back to Dashboard
        </Button>
      </Flex>

      <Card padding="xl" fillWidth>
        <form onSubmit={handleSubmit}>
          <Flex direction="column" gap="l">
            <Heading variant="heading-strong-m">Transfer Details</Heading>
            
            <Input
              id="recipientEmail"
              name="recipientEmail"
              type="email"
              label="Recipient Email"
              placeholder="Enter recipient's email address"
              value={formData.recipientEmail}
              onChange={handleInputChange}
              required
            />

            <Input
              id="amount"
              name="amount"
              type="number"
              label="Amount (USD)"
              placeholder="0.00"
              value={formData.amount}
              onChange={handleInputChange}
              step="0.01"
              min="0.01"
              required
            />

            <Input
              id="description"
              name="description"
              label="Description (Optional)"
              placeholder="What's this payment for?"
              value={formData.description}
              onChange={handleInputChange}
            />

            {error && (
              <Text color="danger-medium">
                {error}
              </Text>
            )}

            <Button 
              type="submit" 
              variant="primary" 
              disabled={loading || !formData.recipientEmail || !formData.amount}
            >
              {loading ? <Spinner size="s" /> : 'Send Money'}
            </Button>
          </Flex>
        </form>
      </Card>

      {/* Demo Users Info */}
      <Card padding="l" fillWidth>
        <Flex direction="column" gap="m">
          <Heading variant="heading-strong-s">Demo Users</Heading>
          <Text variant="body-default-s" color="neutral-medium">
            For testing, you can send money to these demo email addresses:
          </Text>
          <Flex direction="column" gap="xs">
            <Text variant="body-default-s">• demo@bantu-sphere.com</Text>
            <Text variant="body-default-s">• test@bantu-sphere.com</Text>
          </Flex>
        </Flex>
      </Card>
    </Flex>
  );
}
