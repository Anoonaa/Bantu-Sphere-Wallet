"use client";

import { useState, useEffect } from "react";
import { Flex, Heading, Text, Button, Card, Input, Grid, Icon, Badge } from "@once-ui-system/core";
import CardForm from "../../components/CardForm";

interface User {
  id: string;
  email: string;
  name: string;
}

interface RecentRecipient {
  id: string;
  email: string;
  name: string;
  lastSent: string;
  amount: number;
}

export default function Send() {
  const [paymentMethod, setPaymentMethod] = useState('bantucash');
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [countdownActive, setCountdownActive] = useState(false);
  const [countdown, setCountdown] = useState(5);
  const [user, setUser] = useState<User | null>(null);
  const [balance, setBalance] = useState<number>(0);
  const [recentRecipients, setRecentRecipients] = useState<RecentRecipient[]>([]);
  const [formData, setFormData] = useState({
    recipientEmail: '',
    recipientName: '',
    recipientSurname: '',
    recipientPhone: '',
    amount: '',
    description: ''
  });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');
  const [showInlineCard, setShowInlineCard] = useState(false);

  // Fetch user data and balance on component mount
  useEffect(() => {
    fetchUserData();
    fetchBalance();
    fetchRecentRecipients();
  }, []);

  // Countdown timer effect
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (countdownActive && countdown > 0) {
      timer = setTimeout(() => setCountdown(countdown - 1), 1000);
    } else if (countdownActive && countdown === 0) {
      executeTransaction();
    }
    return () => clearTimeout(timer);
  }, [countdownActive, countdown]);

  const fetchUserData = async () => {
    try {
      const response = await fetch('/api/check-auth', {
        credentials: 'include'
      });
      if (response.ok) {
        const data = await response.json();
        if (data.user) {
          setUser(data.user);
        }
      }
    } catch (error) {
      console.error('Error fetching user data:', error);
    }
  };

  const fetchBalance = async () => {
    try {
      const response = await fetch('/api/wallet/balance', {
        credentials: 'include'
      });
      if (response.ok) {
        const data = await response.json();
        setBalance(data.balance || 0);
      }
    } catch (error) {
      console.error('Error fetching balance:', error);
    }
  };

  const fetchRecentRecipients = async () => {
    try {
      const response = await fetch('/api/wallet/recent-recipients', {
        credentials: 'include'
      });
      if (response.ok) {
        const data = await response.json();
        setRecentRecipients(data.recipients || []);
      }
    } catch (error) {
      console.error('Error fetching recent recipients:', error);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleQuickSend = (recipient: RecentRecipient) => {
    setFormData(prev => ({
      ...prev,
      recipientEmail: recipient.email,
      recipientName: recipient.name.split(' ')[0] || '',
      recipientSurname: recipient.name.split(' ')[1] || '',
      amount: recipient.amount.toString()
    }));
  };

  const handlePaymentMethodChange = (method: string) => {
    setPaymentMethod(method);
  setShowInlineCard(method !== 'bantucash');
  };

  const handleRecipientSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.recipientEmail && formData.amount && parseFloat(formData.amount) > 0) {
      setShowConfirmation(true);
    }
  };

  const startCountdown = () => {
    setCountdownActive(true);
    setCountdown(5);
  };

  const cancelTransaction = () => {
    setCountdownActive(false);
    setShowConfirmation(false);
    setCountdown(5);
  };

  const executeTransaction = async () => {
    setCountdownActive(false);
    setLoading(true);
    setError('');

    try {
      // Prevent overdraft when using BantuCash wallet
      if (paymentMethod === 'bantucash' && parseFloat(formData.amount) > balance) {
        setLoading(false);
        setError('Amount exceeds available balance.');
        return;
      }

      const response = await fetch('/api/wallet/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          ...formData,
          paymentMethod,
          amount: parseFloat(formData.amount)
        })
      });

      const data = await response.json();

      if (response.ok) {
        setSuccess(true);
        setShowConfirmation(false);
        fetchBalance();
      } else {
        setError(data.message || 'Transaction failed');
        setShowConfirmation(false);
      }
    } catch (err) {
      setError('Network error. Please try again.');
      setShowConfirmation(false);
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <Flex fillWidth paddingX="m" paddingY="xl" direction="column" gap="xl" horizontal="center">
        <Card 
          padding="xl" 
          style={{ 
            maxWidth: '500px',
            background: 'linear-gradient(135deg, var(--success-alpha-weak) 0%, var(--neutral-alpha-weak) 100%)',
            border: '1px solid var(--success-border-medium)'
          }}
        >
          <Flex direction="column" gap="m" horizontal="center">
            <Icon name="checkCircle" size="l" color="success-medium" />
            <Heading variant="heading-strong-m" color="success-medium" align="center">
              Transfer Successful!
            </Heading>
            <Text variant="body-default-m" align="center" color="neutral-medium">
              ${parseFloat(formData.amount).toFixed(2)} has been sent to {formData.recipientName} {formData.recipientSurname}
            </Text>
            <Button href="/dashboard" variant="primary">
              Back to Dashboard
            </Button>
          </Flex>
        </Card>
      </Flex>
    );
  }

  return (
    <Flex fillWidth paddingX="m" paddingY="xl" direction="column" gap="xl" horizontal="center">
      {/* Header */}
      <Flex fillWidth horizontal="between" vertical="center" style={{ maxWidth: '1200px', width: '100%' }}>
        <Flex direction="column" gap="xs">
          <Heading variant="display-strong-s">Send Money</Heading>
        </Flex>
        <Button href="/dashboard" variant="secondary">
          Back to Dashboard
        </Button>
      </Flex>

      {/* Quick Send Options */}
      {recentRecipients.length > 0 && (
        <Card padding="l" fillWidth style={{ 
          background: 'linear-gradient(135deg, var(--brand-alpha-weak) 0%, var(--accent-alpha-weak) 100%)',
          border: '1px solid var(--brand-border-medium)', maxWidth: '1200px', width: '100%'
        }}>
          <Flex direction="column" gap="m">
            <Heading variant="heading-strong-m">Quick Send</Heading>
            <Text variant="body-default-s" color="neutral-medium">
              Send money to people you've recently transferred to
            </Text>
            <Grid columns="3" gap="m">
              {recentRecipients.slice(0, 3).map((recipient) => (
                <Card 
                  key={recipient.id} 
                  padding="m" 
                  style={{ cursor: 'pointer', border: '1px solid var(--neutral-border-weak)' }}
                  onClick={() => handleQuickSend(recipient)}
                >
                  <Flex direction="column" gap="xs" horizontal="center">
                    <Text variant="body-default-s" weight="strong" align="center">
                      {recipient.name}
                    </Text>
                    <Text variant="body-default-xs" color="neutral-medium" align="center">
                      {recipient.email}
                    </Text>
                    <Text variant="body-default-xs" color="brand-medium" align="center">
                      Last: ${recipient.amount}
                    </Text>
                  </Flex>
                </Card>
              ))}
            </Grid>
          </Flex>
        </Card>
      )}

      {/* Main Transfer Form - Single Column Layout */}
      <Flex fillWidth horizontal="center">
        <Card padding="xl" style={{ width: '100%', maxWidth: '600px' }}>
          <form onSubmit={handleRecipientSubmit}>
            <Flex direction="column" gap="l" horizontal="center">
              <Heading variant="heading-strong-m" align="center">Transfer Details</Heading>
              
              {/* Balance Display in Transfer Form */}
              <Card 
                padding="l" 
                fillWidth 
                style={{ 
                  background: 'linear-gradient(135deg, var(--brand-alpha-weak) 0%, var(--accent-alpha-weak) 100%)',
                  border: '1px solid var(--brand-border-medium)'
                }}
              >
                <Flex direction="column" gap="xs" horizontal="center">
                  <Text variant="body-default-xs" color="neutral-medium" align="center">
                    Available Balance
                  </Text>
                  <Heading variant="display-strong-m" color="brand-medium" align="center">
                    ${balance.toFixed(2)}
                  </Heading>
                </Flex>
              </Card>
              
              {/* Recipient Details */}
              <Grid columns="2" gap="m" fillWidth>
                <Flex direction="column" gap="s">
                  <Text variant="body-default-s" weight="strong" align="center">
                    Recipient Email
                  </Text>
                  <Input
                    id="recipientEmail"
                    name="recipientEmail"
                    type="email"
                    placeholder="recipient@email.com"
                    value={formData.recipientEmail}
                    onChange={handleInputChange}
                    required
                    style={{ textAlign: 'center' }}
                  />
                </Flex>

                <Flex direction="column" gap="s">
                  <Text variant="body-default-s" weight="strong" align="center">
                    Phone Number
                  </Text>
                  <Input
                    id="recipientPhone"
                    name="recipientPhone"
                    type="tel"
                    placeholder="+263 XXX XXX XXX"
                    value={formData.recipientPhone}
                    onChange={handleInputChange}
                    required
                    style={{ textAlign: 'center' }}
                  />
                </Flex>
              </Grid>

              <Grid columns="2" gap="m" fillWidth>
                <Flex direction="column" gap="s">
                  <Text variant="body-default-s" weight="strong" align="center">
                    First Name
                  </Text>
                  <Input
                    id="recipientName"
                    name="recipientName"
                    type="text"
                    placeholder="John"
                    value={formData.recipientName}
                    onChange={handleInputChange}
                    required
                    style={{ textAlign: 'center' }}
                  />
                </Flex>

                <Flex direction="column" gap="s">
                  <Text variant="body-default-s" weight="strong" align="center">
                    Surname
                  </Text>
                  <Input
                    id="recipientSurname"
                    name="recipientSurname"
                    type="text"
                    placeholder="Doe"
                    value={formData.recipientSurname}
                    onChange={handleInputChange}
                    required
                    style={{ textAlign: 'center' }}
                  />
                </Flex>
              </Grid>

              {/* Amount */}
              <Flex direction="column" gap="s" style={{ width: '100%', maxWidth: '300px' }}>
                <Text variant="body-default-s" weight="strong" align="center">
                  Amount (USD)
                </Text>
                <Input
                  id="amount"
                  name="amount"
                  type="number"
                  placeholder="0.00"
                  value={formData.amount}
                  onChange={handleInputChange}
                  step="0.01"
                  min="0.01"
                  max={paymentMethod === 'bantucash' ? balance : undefined}
                  required
                  style={{ textAlign: 'center' }}
                />
                <Text variant="body-default-xs" color="neutral-medium" align="center">
                  {paymentMethod === 'bantucash' ? `Available balance: $${balance.toFixed(2)}` : 'External method selected'}
                </Text>
              </Flex>

              {/* Description */}
              <Flex direction="column" gap="s" style={{ width: '100%', maxWidth: '400px' }}>
                <Text variant="body-default-s" weight="strong" align="center">
                  Description
                </Text>
                <Input
                  id="description"
                  name="description"
                  type="text"
                  placeholder="What's this payment for?"
                  value={formData.description}
                  onChange={handleInputChange}
                  style={{ textAlign: 'center' }}
                />
              </Flex>

              {/* Payment Method Selection */}
              <Flex direction="column" gap="m" style={{ width: '100%' }}>
                <Text variant="body-default-s" weight="strong" align="center">
                  Choose Payment Method
                </Text>
                <Grid columns="3" gap="m">
                  <Button
                    type="button"
                    variant={paymentMethod === 'bantucash' ? 'primary' : 'secondary'}
                    onClick={() => handlePaymentMethodChange('bantucash')}
                    style={{ padding: '1rem' }}
                  >
                    <Flex direction="column" gap="xs" horizontal="center">
                      <Icon name="creditCard" size="m" />
                      <Text variant="body-default-s" weight="strong">BantuCash</Text>
                      <Text variant="body-default-xs" color="neutral-medium">Instant</Text>
                    </Flex>
                  </Button>

                  <Button
                    type="button"
                    variant={paymentMethod === 'ecocash' ? 'primary' : 'secondary'}
                    onClick={() => handlePaymentMethodChange('ecocash')}
                    style={{ padding: '1rem' }}
                  >
                    <Flex direction="column" gap="xs" horizontal="center">
                      <Icon name="smartphone" size="m" />
                      <Text variant="body-default-s" weight="strong">EcoCash</Text>
                      <Text variant="body-default-xs" color="neutral-medium">Mobile Money</Text>
                    </Flex>
                  </Button>

                  <Button
                    type="button"
                    variant={paymentMethod === 'bank' ? 'primary' : 'secondary'}
                    onClick={() => handlePaymentMethodChange('bank')}
                    style={{ padding: '1rem' }}
                  >
                    <Flex direction="column" gap="xs" horizontal="center">
                      <Icon name="bank" size="m" />
                      <Text variant="body-default-s" weight="strong">Bank Transfer</Text>
                      <Text variant="body-default-xs" color="neutral-medium">1-3 days</Text>
                    </Flex>
                  </Button>
                </Grid>
              </Flex>

              

              {error && (
                <Text color="danger-medium" variant="body-default-s" align="center">
                  {error}
                </Text>
              )}

              <Button 
                type="submit" 
                variant="primary" 
                disabled={!formData.recipientEmail || !formData.amount || parseFloat(formData.amount) <= 0 || (paymentMethod === 'bantucash' && parseFloat(formData.amount) > balance)}
                size="l"
                style={{ filter: 'brightness(1.15)' }}
              >
                Review Transfer → ${formData.amount || '0.00'}
              </Button>
              </Flex>
            </form>
          </Card>
        </Flex>

        {/* Banking/Card Information Below */}
        {showInlineCard && (
          <Flex fillWidth horizontal="center">
            <Card padding="xl" style={{ width: '100%', maxWidth: '600px' }}>
              <Flex direction="column" gap="m">
                <Heading variant="heading-strong-m" align="center">
                  Enter Card Details
                </Heading>
                <CardForm 
                  onSubmit={async () => { setShowInlineCard(false); }}
                  loading={loading}
                  amount={formData.amount || '0.00'}
                  showTestCards={true}
                />
              </Flex>
            </Card>
          </Flex>
        )}

      {/* Confirmation Dialog */}
      {showConfirmation && (
        <>
          <div 
            style={{
              position: 'fixed',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              background: 'rgba(0, 0, 0, 0.5)',
              zIndex: 999
            }}
            onClick={() => !countdownActive && setShowConfirmation(false)}
          />
          <Card 
            padding="xl" 
            style={{ 
              position: 'fixed',
              top: '50%',
              left: '50%',
              transform: 'translate(-50%, -50%)',
              zIndex: 1000,
              maxWidth: '500px',
              width: '90%',
              background: 'var(--page-background)',
              border: '2px solid var(--brand-border-medium)',
              boxShadow: '0 10px 30px rgba(0, 0, 0, 0.3)'
            }}
          >
            <Flex direction="column" gap="l" horizontal="center">
              <Heading variant="heading-strong-l" align="center" color="brand-medium">
                Confirm Transfer
              </Heading>
              
              <Flex direction="column" gap="m">
                <Flex horizontal="between">
                  <Text variant="body-default-s" color="neutral-medium">To:</Text>
                  <Text variant="body-default-s" weight="strong">
                    {formData.recipientName} {formData.recipientSurname}
                  </Text>
                </Flex>
                <Flex horizontal="between">
                  <Text variant="body-default-s" color="neutral-medium">Email:</Text>
                  <Text variant="body-default-s" weight="strong">{formData.recipientEmail}</Text>
                </Flex>
                <Flex horizontal="between">
                  <Text variant="body-default-s" color="neutral-medium">Phone:</Text>
                  <Text variant="body-default-s" weight="strong">{formData.recipientPhone}</Text>
                </Flex>
                <Flex horizontal="between">
                  <Text variant="body-default-s" color="neutral-medium">Amount:</Text>
                  <Text variant="heading-default-m" weight="strong" color="brand-medium">
                    ${parseFloat(formData.amount).toFixed(2)}
                  </Text>
                </Flex>
                <Flex horizontal="between">
                  <Text variant="body-default-s" color="neutral-medium">Method:</Text>
                  <Text variant="body-default-s" weight="strong">
                    {paymentMethod === 'bantucash' ? 'BantuCash' : 
                     paymentMethod === 'ecocash' ? 'EcoCash' : 'Bank Transfer'}
                  </Text>
                </Flex>
                {formData.description && (
                  <Flex horizontal="between">
                    <Text variant="body-default-s" color="neutral-medium">Description:</Text>
                    <Text variant="body-default-s" weight="strong">{formData.description}</Text>
                  </Flex>
                )}
              </Flex>

              {countdownActive ? (
                <Flex direction="column" gap="m" horizontal="center">
                  <Text variant="heading-default-m" color="warning-medium" align="center">
                    Executing in {countdown} seconds...
                  </Text>
                  <Button 
                    variant="danger" 
                    onClick={cancelTransaction}
                    size="l"
                    disabled={loading}
                  >
                    Cancel Transaction
                  </Button>
                </Flex>
              ) : (
                <Flex gap="m" horizontal="center">
                  <Button 
                    variant="secondary" 
                    onClick={() => setShowConfirmation(false)}
                    disabled={loading}
                  >
                    Edit Details
                  </Button>
                  <Button 
                    variant="primary" 
                    onClick={startCountdown}
                    disabled={loading}
                    size="l"
                  >
                    {loading ? 'Processing...' : 'Confirm & Send'}
                  </Button>
                </Flex>
              )}
            </Flex>
          </Card>
        </>
      )}
    </Flex>
  );
}
