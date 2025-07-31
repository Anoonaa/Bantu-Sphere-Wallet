"use client";

import { useState } from "react";
import { Flex, Heading, Text, Button, Card, Input, Spinner, Grid, Icon, Badge } from "@once-ui-system/core";

interface BankAccount {
  id: string;
  bankName: string;
  accountNumber: string;
  accountType: string;
  isDefault: boolean;
}

const savedBankAccounts: BankAccount[] = [
  {
    id: '1',
    bankName: 'Chase Bank',
    accountNumber: '****1234',
    accountType: 'Checking',
    isDefault: true
  },
  {
    id: '2',
    bankName: 'Bank of America',
    accountNumber: '****5678',
    accountType: 'Savings',
    isDefault: false
  }
];

export default function Send() {
  const [currentStep, setCurrentStep] = useState(1);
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

  const handleFinalSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      // Simulate payment processing
      await new Promise(resolve => setTimeout(resolve, 2000));
      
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
      alert(`✅ Successfully sent $${formData.amount} to ${formData.recipientEmail}!`);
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
            Select Bank Account
          </Heading>
          <Button onClick={() => setCurrentStep(1)} variant="secondary">
            Back
          </Button>
        </Flex>

        <Grid columns="2" gap="xl" fillWidth>
          {/* Transfer Summary */}
          <Card padding="xl" style={{ 
            background: 'linear-gradient(135deg, var(--brand-alpha-weak) 0%, var(--accent-alpha-weak) 100%)',
            border: '1px solid var(--brand-border-medium)'
          }}>
            <Flex direction="column" gap="l">
              <Heading variant="heading-strong-m">Transfer Summary</Heading>
              
              <Flex direction="column" gap="m">
                <Flex horizontal="between" vertical="center">
                  <Text variant="body-default-m" weight="strong">Recipient</Text>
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

          {/* Bank Selection */}
          <Card padding="xl">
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
                  <Flex direction="column" gap="m">
                    <Text variant="body-default-s" weight="strong">Bank Account Details</Text>
                    
                    <div style={{ marginBottom: '16px' }}>
                      <Input
                        id="bankName"
                        name="bankName"
                        type="text"
                        label="Bank Name"
                        placeholder="Chase Bank"
                        value={bankData.bankName}
                        onChange={handleBankInputChange}
                        required={bankData.manualEntry}
                        style={{ 
                          marginBottom: '8px',
                          paddingTop: '8px'
                        }}
                      />
                    </div>

                    <div style={{ marginBottom: '16px' }}>
                      <Input
                        id="accountHolderName"
                        name="accountHolderName"
                        type="text"
                        label="Account Holder Name"
                        placeholder="John Doe"
                        value={bankData.accountHolderName}
                        onChange={handleBankInputChange}
                        required={bankData.manualEntry}
                        style={{ 
                          marginBottom: '8px',
                          paddingTop: '8px'
                        }}
                      />
                    </div>

                    <Grid columns="2" gap="m">
                      <div style={{ marginBottom: '16px' }}>
                        <Input
                          id="routingNumber"
                          name="routingNumber"
                          type="text"
                          label="Routing Number"
                          placeholder="123456789"
                          value={bankData.routingNumber}
                          onChange={handleBankInputChange}
                          required={bankData.manualEntry}
                          style={{ 
                            marginBottom: '8px',
                            paddingTop: '8px'
                          }}
                        />
                      </div>

                      <div style={{ marginBottom: '16px' }}>
                        <Input
                          id="accountNumber"
                          name="accountNumber"
                          type="text"
                          label="Account Number"
                          placeholder="1234567890"
                          value={bankData.accountNumber}
                          onChange={handleBankInputChange}
                          required={bankData.manualEntry}
                          style={{ 
                            marginBottom: '8px',
                            paddingTop: '8px'
                          }}
                        />
                      </div>
                    </Grid>
                  </Flex>
                )}

                {error && (
                  <Text color="danger-medium">
                    {error}
                  </Text>
                )}

                <Button 
                  type="submit" 
                  variant="primary" 
                  disabled={loading || (!bankData.selectedBank && !bankData.manualEntry)}
                  size="l"
                >
                  {loading ? <Spinner size="s" /> : `Send $${formData.amount}`}
                </Button>
              </Flex>
            </form>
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

      <Card padding="xl" fillWidth style={{ margin: '0 auto', maxWidth: '600px' }}>
        <form onSubmit={handleRecipientSubmit}>
          <Flex direction="column" gap="l">
            <Heading variant="heading-strong-m">Transfer Details</Heading>
            
            <div style={{ marginBottom: '16px' }}>
              <Input
                id="recipientEmail"
                name="recipientEmail"
                type="email"
                label="Recipient Email"
                placeholder="Enter recipient's email address"
                value={formData.recipientEmail}
                onChange={handleInputChange}
                required
                style={{ 
                  marginBottom: '8px',
                  paddingTop: '8px'
                }}
              />
            </div>

            <div style={{ marginBottom: '16px' }}>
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
                style={{ 
                  marginBottom: '8px',
                  paddingTop: '8px'
                }}
              />
            </div>

            <div style={{ marginBottom: '16px' }}>
              <Input
                id="description"
                name="description"
                label="Description (Optional)"
                placeholder="What's this payment for?"
                value={formData.description}
                onChange={handleInputChange}
                style={{ 
                  marginBottom: '8px',
                  paddingTop: '8px'
                }}
              />
            </div>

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
    </Flex>
  );
}
