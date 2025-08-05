"use client";

import { useState, useEffect } from "react";
import { Flex, Heading, Text, Button, Card, Input, Spinner, Grid, Icon, Badge } from "@once-ui-system/core";
import CardForm from "../../components/CardForm";
import { CardData, BankAccount } from "../../types";

export default function Send() {
  const [currentStep, setCurrentStep] = useState(1);
  const [paymentMethod, setPaymentMethod] = useState('bank'); // 'bank' or 'card'
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [savedBankAccounts, setSavedBankAccounts] = useState<BankAccount[]>([]);
  const [loadingBanks, setLoadingBanks] = useState(false);
  const [formData, setFormData] = useState({
    recipientEmail: '',
    amount: '',
    description: ''
  });
  const [bankData, setBankData] = useState({
    selectedBank: '',
    manualEntry: false,
    routingNumber: '',
    accountNumber: '',
    accountHolderName: '',
    bankName: ''
  });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  // Log when confirmation dialog shows/hides
  useEffect(() => {
    if (showConfirmation) {
      console.log("✅ CONFIRMATION DIALOG IS NOW VISIBLE - Dialog state changed to true");
    }
  }, [showConfirmation]);

  // Load bank accounts when component mounts or step changes
  useEffect(() => {
    if (currentStep === 2) {
      fetchBankAccounts();
    }
  }, [currentStep]);

  const fetchBankAccounts = async () => {
    try {
      setLoadingBanks(true);
      const response = await fetch('/api/wallet/bank-accounts');
      if (response.ok) {
        const accounts = await response.json();
        setSavedBankAccounts(accounts);
      }
    } catch (error) {
      console.error('Error fetching bank accounts:', error);
    } finally {
      setLoadingBanks(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleBankInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setBankData(prev => ({ ...prev, [name]: value }));
  };

  const handleRecipientSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.recipientEmail && formData.amount && parseFloat(formData.amount) > 0) {
      setCurrentStep(2);
    }
  };

  const handleBankSelection = (bankId: string) => {
    setBankData(prev => ({ ...prev, selectedBank: bankId, manualEntry: false }));
  };

  const toggleManualEntry = () => {
    setBankData(prev => ({ 
      ...prev, 
      manualEntry: !prev.manualEntry, 
      selectedBank: '' 
    }));
  };

  const handleCardPayment = async (cardData: CardData) => {
    setLoading(true);
    setError('');

    try {
      // For demo purposes, we'll accept the test card and call the send API
      const cardNumber = cardData.cardNumber.replace(/\s/g, '');
      
      // Test card scenarios - if it's a valid test card, proceed with API call
      if (cardNumber === '4000000000000002') {
        throw new Error('Payment declined. Please try a different card.');
      } else if (cardNumber === '4000000000009995') {
        throw new Error('Insufficient funds on the card.');
      } else if (cardNumber === '4000000000000069') {
        throw new Error('CVC check failed.');
      } else if (cardNumber === '4000000000000127') {
        throw new Error('ZIP code verification failed.');
      } else {
        // Valid card - proceed with the transfer
        const response = await fetch('/api/wallet/send', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          credentials: 'include',
          body: JSON.stringify({
            recipientEmail: formData.recipientEmail,
            amount: parseFloat(formData.amount),
            description: formData.description || `Transfer to ${formData.recipientEmail}`
          })
        });

        const result = await response.json();

        if (response.ok) {
          setSuccess(true);
          setFormData({ recipientEmail: '', amount: '', description: '' });
          setCurrentStep(1);
          alert(`✅ Successfully sent $${formData.amount} to ${formData.recipientEmail}! New balance: $${result.formattedBalance}`);
        } else {
          throw new Error(result.message || 'Transfer failed. Please try again.');
        }
      }
    } catch (error: any) {
      setError(error.message || 'Payment failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleFinalSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!showConfirmation) {
      console.log("🚀 SHOWING CONFIRMATION DIALOG - This should appear in browser console");
      setShowConfirmation(true);
      return;
    }
    
    console.log("💳 PROCESSING PAYMENT - Dialog was confirmed");
    setLoading(true);
    setError('');

    try {
      // Call the actual send API
      const response = await fetch('/api/wallet/send', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({
          recipientEmail: formData.recipientEmail,
          amount: parseFloat(formData.amount),
          description: formData.description || `Transfer to ${formData.recipientEmail}`
        })
      });

      const result = await response.json();

      if (response.ok) {
        setSuccess(true);
        setFormData({ recipientEmail: '', amount: '', description: '' });
        setBankData({
          selectedBank: '',
          manualEntry: false,
          routingNumber: '',
          accountNumber: '',
          accountHolderName: '',
          bankName: ''
        });
        setCurrentStep(1);
        setShowConfirmation(false);
        alert(`✅ Successfully sent $${formData.amount} to ${formData.recipientEmail}! New balance: $${result.formattedBalance}`);
      } else {
        setError(result.message || 'Transfer failed. Please try again.');
      }
    } catch (err) {
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <Flex fillWidth paddingX="m" paddingY="xl" direction="column" gap="xl" horizontal="center">
        <Card padding="xl" style={{ 
          background: 'linear-gradient(135deg, var(--success-alpha-weak) 0%, var(--brand-alpha-weak) 100%)',
          border: '1px solid var(--success-border-medium)'
        }}>
          <Flex direction="column" gap="l" horizontal="center">
            <Icon name="check" size="xl" color="success-medium" />
            <Heading variant="heading-strong-l" align="center">Transfer Successful!</Heading>
            <Text variant="body-default-m" align="center">
              Your payment has been sent successfully.
            </Text>
            <Button onClick={() => setSuccess(false)} variant="primary">
              Send Another Payment
            </Button>
          </Flex>
        </Card>
      </Flex>
    );
  }

  if (currentStep === 2) {
    return (
      <Flex fillWidth paddingX="m" paddingY="xl" direction="column" gap="xl">
        <Flex fillWidth horizontal="between" vertical="center">
          <Heading variant="display-strong-s">
            Choose Payment Method
          </Heading>
          <Button onClick={() => setCurrentStep(1)} variant="secondary">
            Back
          </Button>
        </Flex>

        {/* Payment Method Selection */}
        <Card padding="l" fillWidth>
          <Flex gap="m" horizontal="center">
            <Button 
              variant={paymentMethod === 'bank' ? "primary" : "secondary"}
              onClick={() => setPaymentMethod('bank')}
            >
              <Icon name="bank" size="s" />
              Bank Transfer
            </Button>
            <Button 
              variant={paymentMethod === 'card' ? "primary" : "secondary"}
              onClick={() => setPaymentMethod('card')}
            >
              <Icon name="creditCard" size="s" />
              Debit Card
            </Button>
          </Flex>
        </Card>

        <Grid columns="2" gap="xl" fillWidth>
          {/* Transfer Summary */}
          <Card padding="xl" style={{ 
            background: 'linear-gradient(135deg, var(--brand-alpha-weak) 0%, var(--accent-alpha-weak) 100%)',
            border: '1px solid var(--brand-border-medium)'
          }}>
            <Flex direction="column" gap="l">
              <Heading variant="heading-strong-m">Transfer Summary</Heading>
              
              <Flex direction="column" gap="m">
                <Flex horizontal="between" vertical="center" gap="m">
                  <Text variant="body-default-m" weight="strong">Recipient:</Text>
                  <Text variant="body-default-m">{formData.recipientEmail}</Text>
                </Flex>
                
                <Flex horizontal="between" vertical="center">
                  <Text variant="body-default-m" weight="strong">Amount</Text>
                  <Text variant="body-default-m">${formData.amount}</Text>
                </Flex>
                
                {formData.description && (
                  <Flex horizontal="between" vertical="center">
                    <Text variant="body-default-m" weight="strong">Description</Text>
                    <Text variant="body-default-s">{formData.description}</Text>
                  </Flex>
                )}
                
                <Flex horizontal="between" vertical="center">
                  <Text variant="body-default-m">Transfer Fee</Text>
                  <Text variant="body-default-m">$0.00</Text>
                </Flex>
                
                <div style={{ height: '1px', background: 'var(--neutral-border-medium)', margin: '8px 0' }} />
                
                <Flex horizontal="between" vertical="center">
                  <Text variant="heading-strong-m">Total</Text>
                  <Text variant="heading-strong-m" color="brand-strong">
                    ${formData.amount}
                  </Text>
                </Flex>
              </Flex>
            </Flex>
          </Card>

          {/* Payment Method Forms */}
          <Card padding="xl">
            {paymentMethod === 'bank' ? (
              <form onSubmit={handleFinalSubmit}>
                <Flex direction="column" gap="l">
                  <Heading variant="heading-strong-m">Choose Funding Source</Heading>
                  
                  {/* Saved Bank Accounts */}
                  <Flex direction="column" gap="m">
                    <Text variant="body-default-s" weight="strong">Saved Bank Accounts</Text>
                    {savedBankAccounts.map((bank) => (
                      <Card 
                        key={bank.id}
                        padding="m"
                        style={{
                          border: bankData.selectedBank === bank.id ? '2px solid var(--brand-border-strong)' : '1px solid var(--neutral-border-weak)',
                          cursor: 'pointer'
                        }}
                        onClick={() => handleBankSelection(bank.id)}
                      >
                        <Flex horizontal="between" vertical="center">
                          <Flex direction="column" gap="xs">
                            <Flex gap="s" vertical="center">
                              <Text variant="body-default-s" weight="strong">{bank.bankName}</Text>
                              {bank.isDefault && (
                                <Badge background="brand-alpha-weak" color="brand-medium">
                                  Default
                                </Badge>
                              )}
                            </Flex>
                            <Text variant="body-default-xs" color="neutral-medium">
                              {bank.accountType} {bank.accountNumber}
                            </Text>
                          </Flex>
                          <Icon 
                            name={bankData.selectedBank === bank.id ? "check" : "radio"} 
                            size="s" 
                            color={bankData.selectedBank === bank.id ? "brand-medium" : "neutral-medium"} 
                          />
                        </Flex>
                      </Card>
                    ))}
                  </Flex>

                  {/* Manual Entry Toggle */}
                  <Button 
                    type="button"
                    onClick={toggleManualEntry}
                    variant="secondary"
                    style={{
                      border: bankData.manualEntry ? '2px solid var(--brand-border-strong)' : undefined
                    }}
                  >
                    {bankData.manualEntry ? '✓ ' : '+ '}Add New Bank Account
                  </Button>

                  {/* Manual Bank Entry */}
                  {bankData.manualEntry && (
                    <Flex direction="column" gap="m" horizontal="center">
                      <Text variant="body-default-s" weight="strong" align="center">Bank Account Details</Text>
                      
                      {/* Bank Name Field */}
                      <Flex direction="column" gap="s" style={{ width: '100%', maxWidth: '400px' }}>
                        <Text variant="body-default-s" weight="strong" align="center">
                          Bank Name
                        </Text>
                        <Input
                          id="bankName"
                          name="bankName"
                          type="text"
                          placeholder="Chase Bank"
                          value={bankData.bankName}
                          onChange={handleBankInputChange}
                          required={bankData.manualEntry}
                          style={{ textAlign: 'center' }}
                        />
                      </Flex>

                      {/* Account Holder Name Field */}
                      <Flex direction="column" gap="s" style={{ width: '100%', maxWidth: '400px' }}>
                        <Text variant="body-default-s" weight="strong" align="center">
                          Account Holder Name
                        </Text>
                        <Input
                          id="accountHolderName"
                          name="accountHolderName"
                          type="text"
                          placeholder="John Doe"
                          value={bankData.accountHolderName}
                          onChange={handleBankInputChange}
                          required={bankData.manualEntry}
                          style={{ textAlign: 'center' }}
                        />
                      </Flex>

                      <Grid columns="2" gap="m">
                        {/* Routing Number Field */}
                        <Flex direction="column" gap="s">
                          <Text variant="body-default-s" weight="strong" align="center">
                            Routing Number
                          </Text>
                          <Input
                            id="routingNumber"
                            name="routingNumber"
                            type="text"
                            placeholder="123456789"
                            value={bankData.routingNumber}
                            onChange={handleBankInputChange}
                            required={bankData.manualEntry}
                            style={{ textAlign: 'center' }}
                          />
                        </Flex>

                        {/* Account Number Field */}
                        <Flex direction="column" gap="s">
                          <Text variant="body-default-s" weight="strong" align="center">
                            Account Number
                          </Text>
                          <Input
                            id="accountNumber"
                            name="accountNumber"
                            type="text"
                            placeholder="1234567890"
                            value={bankData.accountNumber}
                            onChange={handleBankInputChange}
                            required={bankData.manualEntry}
                            style={{ textAlign: 'center' }}
                          />
                        </Flex>
                      </Grid>
                    </Flex>
                  )}

                  {error && (
                    <Text variant="body-default-s" color="danger-medium">
                      {error}
                    </Text>
                  )}

                  <Button 
                    type="submit" 
                    variant="primary" 
                    disabled={loading || (!bankData.selectedBank && !bankData.manualEntry)}
                    size="l"
                  >
                    {loading ? (
                      <Flex gap="s" vertical="center">
                        <Spinner size="s" />
                        Processing...
                      </Flex>
                    ) : (
                      `Send $${formData.amount}`
                    )}
                  </Button>
                </Flex>
              </form>
            ) : (
              <Flex direction="column" gap="l">
                <Heading variant="heading-strong-m">Debit Card Payment</Heading>
                <Text variant="body-default-s" color="neutral-medium">
                  Pay instantly using your debit card. Funds will be sent immediately.
                </Text>
                {error && (
                  <Text variant="body-default-s" color="danger-medium">
                    {error}
                  </Text>
                )}
                <CardForm 
                  onSubmit={handleCardPayment}
                  loading={loading}
                  amount={formData.amount}
                  showTestCards={true}
                />
              </Flex>
            )}
          </Card>
        </Grid>
      </Flex>
    );
  }

  // Step 1: Recipient Details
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

      <Flex fillWidth horizontal="center">
        <Card padding="xl" style={{ width: '100%', maxWidth: '500px' }}>
          <form onSubmit={handleRecipientSubmit}>
            <Flex direction="column" gap="l" horizontal="center">
              <Heading variant="heading-strong-m" align="center">Transfer Details</Heading>
              
              {/* Recipient Email Field with Custom Header */}
              <Flex direction="column" gap="s" style={{ width: '100%', maxWidth: '400px' }}>
                <Text variant="body-default-s" weight="strong" align="center">
                  Recipient Email
                </Text>
                <Input
                  id="recipientEmail"
                  name="recipientEmail"
                  type="email"
                  placeholder="Enter recipient's email address"
                  value={formData.recipientEmail}
                  onChange={handleInputChange}
                  required
                  style={{ textAlign: 'center' }}
                />
              </Flex>

              {/* Amount Field with Custom Header */}
              <Flex direction="column" gap="s" style={{ width: '100%', maxWidth: '400px' }}>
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
                  required
                  style={{ textAlign: 'center' }}
                />
              </Flex>

              {/* Description Field with Custom Header */}
              <Flex direction="column" gap="s" style={{ width: '100%', maxWidth: '400px' }}>
                <Text variant="body-default-s" weight="strong" align="center">
                  Description (Optional)
                </Text>
                <Input
                  id="description"
                  name="description"
                  placeholder="What's this payment for?"
                  value={formData.description}
                  onChange={handleInputChange}
                  style={{ textAlign: 'center' }}
                />
              </Flex>

              {error && (
                <Text color="danger-medium">
                  {error}
                </Text>
              )}

              <Button 
                type="submit" 
                variant="primary" 
                disabled={loading || !formData.recipientEmail || !formData.amount}
                size="l"
              >
                Continue to Bank Selection →
              </Button>
            </Flex>
          </form>
        </Card>
      </Flex>

      {/* Info Cards */}
      <Grid columns="3" gap="l" fillWidth>
        <Card padding="l">
          <Flex direction="column" gap="m" horizontal="center">
            <Icon name="shield" size="l" color="success-medium" />
            <Text variant="body-default-s" weight="strong" align="center">Secure Transfer</Text>
            <Text variant="body-default-xs" color="neutral-medium" align="center">
              Bank-level encryption and security
            </Text>
          </Flex>
        </Card>

        <Card padding="l">
          <Flex direction="column" gap="m" horizontal="center">
            <Icon name="clock" size="l" color="info-medium" />
            <Text variant="body-default-s" weight="strong" align="center">Instant Transfer</Text>
            <Text variant="body-default-xs" color="neutral-medium" align="center">
              Money arrives in minutes
            </Text>
          </Flex>
        </Card>

        <Card padding="l">
          <Flex direction="column" gap="m" horizontal="center">
            <Icon name="creditCard" size="l" color="warning-medium" />
            <Text variant="body-default-s" weight="strong" align="center">No Hidden Fees</Text>
            <Text variant="body-default-xs" color="neutral-medium" align="center">
              Transparent pricing always
            </Text>
          </Flex>
        </Card>
      </Grid>

      {/* Professional Banking Confirmation Dialog */}
      {showConfirmation && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0, 0, 0, 0.85)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 10000,
          padding: '20px'
        }}>
          <div style={{
            backgroundColor: 'var(--neutral-0)',
            border: '1px solid var(--neutral-6)',
            borderRadius: '16px',
            padding: '24px',
            maxWidth: '420px',
            width: '100%',
            maxHeight: '85vh',
            overflowY: 'auto',
            boxShadow: '0 24px 48px rgba(0, 0, 0, 0.5)',
            position: 'relative'
          }}>
            {/* Header with Warning Icon */}
            <Flex direction="column" gap="s" style={{ marginBottom: '20px' }}>
              <Flex direction="row" gap="s" horizontal="center" vertical="center">
                <Icon name="alertTriangle" size="m" color="warning-medium" />
                <Heading variant="heading-strong-m" align="center">
                  Confirm Transfer
                </Heading>
              </Flex>
              <Text variant="body-default-s" color="neutral-medium" align="center">
                Please review the details before proceeding
              </Text>
            </Flex>
            
            {/* Transaction Details Card */}
            <div style={{
              backgroundColor: 'var(--neutral-1)',
              border: '1px solid var(--neutral-5)',
              borderRadius: '12px',
              padding: '16px',
              marginBottom: '20px'
            }}>
              {/* Amount - Prominent Display */}
              <Flex direction="column" gap="xs" style={{ marginBottom: '16px' }}>
                <Text variant="body-default-xs" color="neutral-medium" weight="strong">
                  TRANSFER AMOUNT
                </Text>
                <Text variant="heading-strong-l" color="neutral-high">
                  ${formData.amount}
                </Text>
              </Flex>

              {/* Recipient Details */}
              <Flex direction="column" gap="s" style={{ marginBottom: '16px' }}>
                <div style={{ height: '1px', backgroundColor: 'var(--neutral-5)' }} />
                <Flex direction="row" horizontal="between" vertical="center">
                  <Text variant="body-default-s" color="neutral-medium" weight="strong">
                    To
                  </Text>
                  <Text variant="body-default-s" color="neutral-high" weight="strong">
                    {formData.recipientEmail}
                  </Text>
                </Flex>
                
                {formData.description && (
                  <Flex direction="row" horizontal="between" vertical="start">
                    <Text variant="body-default-s" color="neutral-medium" weight="strong">
                      Note
                    </Text>
                    <Text variant="body-default-s" color="neutral-high" style={{ maxWidth: '240px', textAlign: 'right' }}>
                      {formData.description}
                    </Text>
                  </Flex>
                )}
              </Flex>

              {/* Source Account */}
              <div style={{ height: '1px', backgroundColor: 'var(--neutral-5)', marginBottom: '16px' }} />
              <Flex direction="column" gap="xs">
                <Text variant="body-default-xs" color="neutral-medium" weight="strong">
                  FROM ACCOUNT
                </Text>
                <Flex direction="row" gap="s" vertical="center">
                  <Icon name="creditCard" size="s" color="neutral-medium" />
                  <Flex direction="column" gap="xs">
                    <Text variant="body-default-s" color="neutral-high" weight="strong">
                      {bankData.selectedBank || bankData.bankName || 'Manual Entry'}
                    </Text>
                    <Text variant="body-default-xs" color="neutral-medium">
                      {bankData.selectedBank 
                        ? 'Checking ****1234' 
                        : `****${bankData.accountNumber?.slice(-4) || '0000'}`}
                    </Text>
                  </Flex>
                </Flex>
              </Flex>
            </div>

            {/* Security Notice */}
            <div style={{
              backgroundColor: 'var(--warning-1)',
              border: '1px solid var(--warning-5)',
              borderRadius: '8px',
              padding: '12px',
              marginBottom: '20px'
            }}>
              <Flex direction="row" gap="s" vertical="start">
                <Icon name="shield" size="s" color="warning-medium" style={{ marginTop: '2px' }} />
                <Flex direction="column" gap="xs">
                  <Text variant="body-default-xs" color="warning-high" weight="strong">
                    Security Notice
                  </Text>
                  <Text variant="body-default-xs" color="warning-medium">
                    This transfer cannot be reversed. Verify recipient details before proceeding.
                  </Text>
                </Flex>
              </Flex>
            </div>

            {/* Action Buttons */}
            <Flex direction="row" gap="m">
              <Button
                onClick={() => setShowConfirmation(false)}
                size="l"
                variant="secondary"
                style={{ flex: 1 }}
              >
                Cancel
              </Button>
              <Button
                onClick={handleFinalSubmit}
                size="l"
                variant="primary"
                style={{ flex: 1 }}
                loading={loading}
              >
                {loading ? 'Processing...' : 'Confirm & Send'}
              </Button>
            </Flex>
          </div>
        </div>
      )}
    </Flex>
  );
}
