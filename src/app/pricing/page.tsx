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
  Badge,
  Input
} from "@once-ui-system/core";

interface PricingPlan {
  id: string;
  name: string;
  price: number;
  period: string;
  description: string;
  features: string[];
  popular?: boolean;
  stripePriceId: string;
}

const pricingPlans: PricingPlan[] = [
  {
    id: 'basic',
    name: 'Basic',
    price: 0,
    period: 'month',
    description: 'Perfect for personal use',
    features: [
      'Up to 10 transactions per month',
      'Basic wallet functionality',
      'Email support',
      'Standard security features',
      'Mobile app access'
    ],
    stripePriceId: 'price_basic'
  },
  {
    id: 'pro',
    name: 'Pro',
    price: 9.99,
    period: 'month',
    description: 'Great for frequent users',
    features: [
      'Unlimited transactions',
      'Multi-currency support',
      'Investment tracking',
      'Advanced analytics',
      'Priority support',
      'QR code payments',
      'Savings goals',
      'Export data'
    ],
    popular: true,
    stripePriceId: 'price_pro'
  },
  {
    id: 'business',
    name: 'Business',
    price: 29.99,
    period: 'month',
    description: 'For teams and businesses',
    features: [
      'Everything in Pro',
      'Team management',
      'Business analytics',
      'API access',
      'Custom integrations',
      'Dedicated support',
      'Advanced security',
      'White-label options'
    ],
    stripePriceId: 'price_business'
  }
];

export default function Pricing() {
  const [selectedPlan, setSelectedPlan] = useState<PricingPlan | null>(null);
  const [showCheckout, setShowCheckout] = useState(false);
  const [paymentData, setPaymentData] = useState({
    cardNumber: '',
    expiryDate: '',
    cvc: '',
    cardholderName: '',
    email: '',
    zipCode: ''
  });
  const [loading, setLoading] = useState(false);

  const handleSelectPlan = (plan: PricingPlan) => {
    if (plan.price === 0) {
      // Handle free plan
      alert('Free plan activated!');
      return;
    }
    setSelectedPlan(plan);
    setShowCheckout(true);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    
    // Format card number
    if (name === 'cardNumber') {
      const formatted = value.replace(/\D/g, '').replace(/(\d{4})(?=\d)/g, '$1 ').trim();
      if (formatted.length <= 19) { // 16 digits + 3 spaces
        setPaymentData(prev => ({ ...prev, [name]: formatted }));
      }
      return;
    }
    
    // Format expiry date
    if (name === 'expiryDate') {
      const formatted = value.replace(/\D/g, '').replace(/(\d{2})(\d{1,2})/, '$1/$2').trim();
      if (formatted.length <= 5) { // MM/YY
        setPaymentData(prev => ({ ...prev, [name]: formatted }));
      }
      return;
    }
    
    // Format CVC
    if (name === 'cvc') {
      const formatted = value.replace(/\D/g, '').trim();
      if (formatted.length <= 4) { // 3-4 digits
        setPaymentData(prev => ({ ...prev, [name]: formatted }));
      }
      return;
    }
    
    setPaymentData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmitPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPlan) return;

    setLoading(true);
    
    try {
      // Simulate payment processing
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Check if it's a test card
      const cardNumber = paymentData.cardNumber.replace(/\s/g, '');
      if (cardNumber === '4242424242424242') {
        alert(`✅ Payment successful! Welcome to ${selectedPlan.name} plan!`);
        setShowCheckout(false);
        setSelectedPlan(null);
        setPaymentData({
          cardNumber: '',
          expiryDate: '',
          cvc: '',
          cardholderName: '',
          email: '',
          zipCode: ''
        });
      } else if (cardNumber === '4000000000000002') {
        alert('❌ Payment declined. Please try a different card.');
      } else if (cardNumber === '4000000000009995') {
        alert('❌ Insufficient funds. Please try a different card.');
      } else {
        alert(`✅ Payment successful! Welcome to ${selectedPlan.name} plan!`);
        setShowCheckout(false);
        setSelectedPlan(null);
      }
    } catch (error) {
      alert('❌ Payment failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (showCheckout && selectedPlan) {
    return (
      <Flex fillWidth paddingX="m" paddingY="xl" direction="column" gap="xl">
        <Flex fillWidth horizontal="between" vertical="center">
          <Heading variant="display-strong-s">
            Complete Your Purchase
          </Heading>
          <Button onClick={() => setShowCheckout(false)} variant="secondary">
            Back to Plans
          </Button>
        </Flex>

        <Grid columns="2" gap="xl" fillWidth>
          {/* Order Summary */}
          <Card padding="xl" style={{ 
            background: 'linear-gradient(135deg, var(--brand-alpha-weak) 0%, var(--accent-alpha-weak) 100%)',
            border: '1px solid var(--brand-border-medium)'
          }}>
            <Flex direction="column" gap="l">
              <Heading variant="heading-strong-m">Order Summary</Heading>
              
              <Flex direction="column" gap="m">
                <Flex horizontal="between" vertical="center">
                  <Text variant="body-default-m" weight="strong">{selectedPlan.name} Plan</Text>
                  {selectedPlan.popular && (
                    <Badge background="success-alpha-weak" color="success-medium">
                      Most Popular
                    </Badge>
                  )}
                </Flex>
                
                <Text variant="body-default-s" color="neutral-medium">
                  {selectedPlan.description}
                </Text>
                
                <Flex horizontal="between" vertical="center" paddingY="m">
                  <Text variant="body-default-m">Subtotal</Text>
                  <Text variant="body-default-m">${selectedPlan.price}</Text>
                </Flex>
                
                <Flex horizontal="between" vertical="center">
                  <Text variant="body-default-m">Tax</Text>
                  <Text variant="body-default-m">$0.00</Text>
                </Flex>
                
                <div style={{ height: '1px', background: 'var(--neutral-border-medium)', margin: '8px 0' }} />
                
                <Flex horizontal="between" vertical="center">
                  <Text variant="heading-strong-m">Total</Text>
                  <Text variant="heading-strong-m" color="brand-strong">
                    ${selectedPlan.price}/{selectedPlan.period}
                  </Text>
                </Flex>
              </Flex>
              
              <Flex direction="column" gap="xs">
                <Text variant="body-default-s" weight="strong">Included Features:</Text>
                {selectedPlan.features.slice(0, 5).map((feature, index) => (
                  <Flex key={index} gap="s" vertical="center">
                    <Icon name="check" size="xs" color="success-medium" />
                    <Text variant="body-default-xs" color="neutral-medium">{feature}</Text>
                  </Flex>
                ))}
                {selectedPlan.features.length > 5 && (
                  <Text variant="body-default-xs" color="neutral-weak">
                    +{selectedPlan.features.length - 5} more features
                  </Text>
                )}
              </Flex>
            </Flex>
          </Card>

          {/* Payment Form */}
          <Card padding="xl">
            <form onSubmit={handleSubmitPayment}>
              <Flex direction="column" gap="l">
                <Heading variant="heading-strong-m">Payment Information</Heading>
                
                <Input
                  id="email"
                  name="email"
                  type="email"
                  label="Email Address"
                  placeholder="your@email.com"
                  value={paymentData.email}
                  onChange={handleInputChange}
                  required
                  style={{ marginBottom: '8px' }}
                />
                
                <Input
                  id="cardholderName"
                  name="cardholderName"
                  type="text"
                  label="Cardholder Name"
                  placeholder="John Doe"
                  value={paymentData.cardholderName}
                  onChange={handleInputChange}
                  required
                  style={{ marginBottom: '8px' }}
                />
                
                <Input
                  id="cardNumber"
                  name="cardNumber"
                  type="text"
                  label="Card Number"
                  placeholder="4242 4242 4242 4242"
                  value={paymentData.cardNumber}
                  onChange={handleInputChange}
                  required
                  style={{ marginBottom: '8px' }}
                />
                
                <Grid columns="2" gap="m">
                  <Input
                    id="expiryDate"
                    name="expiryDate"
                    type="text"
                    label="Expiry Date"
                    placeholder="MM/YY"
                    value={paymentData.expiryDate}
                    onChange={handleInputChange}
                    required
                    style={{ marginBottom: '8px' }}
                  />
                  
                  <Input
                    id="cvc"
                    name="cvc"
                    type="text"
                    label="CVC"
                    placeholder="123"
                    value={paymentData.cvc}
                    onChange={handleInputChange}
                    required
                    style={{ marginBottom: '8px' }}
                  />
                </Grid>
                
                <Input
                  id="zipCode"
                  name="zipCode"
                  type="text"
                  label="ZIP Code"
                  placeholder="12345"
                  value={paymentData.zipCode}
                  onChange={handleInputChange}
                  required
                  style={{ marginBottom: '8px' }}
                />
                
                <Button 
                  type="submit" 
                  variant="primary" 
                  disabled={loading}
                  size="l"
                >
                  {loading ? 'Processing...' : `Pay $${selectedPlan.price}/${selectedPlan.period}`}
                </Button>
                
                <Text variant="body-default-xs" color="neutral-weak" align="center">
                  Your payment is secured by 256-bit SSL encryption
                </Text>
              </Flex>
            </form>
          </Card>
        </Grid>

        {/* Test Cards Info */}
        <Card padding="l" style={{ 
          background: 'linear-gradient(135deg, var(--warning-alpha-weak) 0%, var(--info-alpha-weak) 100%)',
          border: '1px solid var(--warning-border-medium)'
        }}>
          <Flex direction="column" gap="m">
            <Heading variant="heading-strong-s" color="warning-strong">🧪 Test Cards</Heading>
            <Grid columns="3" gap="m">
              <Flex direction="column" gap="xs">
                <Text variant="body-default-s" weight="strong">✅ Success</Text>
                <Text variant="body-default-xs">4242 4242 4242 4242</Text>
              </Flex>
              <Flex direction="column" gap="xs">
                <Text variant="body-default-s" weight="strong">❌ Declined</Text>
                <Text variant="body-default-xs">4000 0000 0000 0002</Text>
              </Flex>
              <Flex direction="column" gap="xs">
                <Text variant="body-default-s" weight="strong">💳 Insufficient</Text>
                <Text variant="body-default-xs">4000 0000 0000 9995</Text>
              </Flex>
            </Grid>
          </Flex>
        </Card>
      </Flex>
    );
  }

  return (
    <Flex fillWidth paddingX="m" paddingY="xl" direction="column" gap="xl">
      <Flex fillWidth horizontal="between" vertical="center">
        <Heading variant="display-strong-s">
          Choose Your Plan
        </Heading>
        <Button href="/dashboard" variant="secondary">
          Back to Dashboard
        </Button>
      </Flex>

      {/* Pricing Header */}
      <Card padding="xl" fillWidth style={{ 
        background: 'linear-gradient(135deg, var(--brand-alpha-weak) 0%, var(--accent-alpha-weak) 100%)',
        border: '1px solid var(--brand-border-medium)'
      }}>
        <Flex direction="column" gap="m" horizontal="center">
          <Heading variant="display-strong-l" align="center">
            Simple, Transparent Pricing
          </Heading>
          <Text variant="body-default-l" color="neutral-medium" align="center">
            Choose the perfect plan for your financial needs
          </Text>
          <Badge background="success-alpha-weak" color="success-medium">
            30-day money-back guarantee
          </Badge>
        </Flex>
      </Card>

      {/* Pricing Plans */}
      <Grid columns="3" gap="l" fillWidth>
        {pricingPlans.map((plan) => (
          <Card 
            key={plan.id}
            padding="xl" 
            style={{ 
              border: plan.popular ? '2px solid var(--brand-border-strong)' : '1px solid var(--neutral-border-weak)',
              position: 'relative',
              transition: 'all 0.2s ease'
            }}
          >
            {plan.popular && (
              <div style={{
                position: 'absolute',
                top: '-12px',
                left: '50%',
                transform: 'translateX(-50%)',
                zIndex: 1
              }}>
                <Badge background="brand-medium" color="brand-on-medium">
                  Most Popular
                </Badge>
              </div>
            )}
            
            <Flex direction="column" gap="l" fillHeight>
              <Flex direction="column" gap="m">
                <Heading variant="heading-strong-l">{plan.name}</Heading>
                <Text variant="body-default-s" color="neutral-medium">
                  {plan.description}
                </Text>
                
                <Flex gap="xs" vertical="end">
                  <Heading variant="display-strong-xl" color={plan.popular ? 'brand-strong' : 'neutral-strong'}>
                    ${plan.price}
                  </Heading>
                  <Text variant="body-default-m" color="neutral-medium">
                    /{plan.period}
                  </Text>
                </Flex>
              </Flex>
              
              <Flex direction="column" gap="s" flex={1}>
                {plan.features.map((feature, index) => (
                  <Flex key={index} gap="s" vertical="center">
                    <Icon name="check" size="s" color="success-medium" />
                    <Text variant="body-default-s">{feature}</Text>
                  </Flex>
                ))}
              </Flex>
              
              <Button 
                variant={plan.popular ? 'primary' : 'secondary'}
                onClick={() => handleSelectPlan(plan)}
                size="l"
              >
                {plan.price === 0 ? 'Get Started Free' : `Choose ${plan.name}`}
              </Button>
            </Flex>
          </Card>
        ))}
      </Grid>

      {/* Features Comparison */}
      <Card padding="xl" fillWidth>
        <Flex direction="column" gap="l">
          <Heading variant="heading-strong-m" align="center">
            Compare All Features
          </Heading>
          
          <Grid columns="4" gap="m" fillWidth>
            <div></div>
            {pricingPlans.map(plan => (
              <Text key={plan.id} variant="body-default-m" weight="strong" align="center">
                {plan.name}
              </Text>
            ))}
            
            {[
              'Transactions per month',
              'Multi-currency support', 
              'Investment tracking',
              'Advanced analytics',
              'QR code payments',
              'API access',
              'Priority support'
            ].map((feature) => (
              <Grid key={feature} columns="4" gap="m" fillWidth style={{
                borderBottom: '1px solid var(--neutral-border-weak)',
                paddingBottom: '8px',
                marginBottom: '8px'
              }}>
                <Text variant="body-default-s">{feature}</Text>
                <Text variant="body-default-s" align="center" color="neutral-medium">
                  {feature === 'Transactions per month' ? '10' : 
                   ['Multi-currency support', 'Investment tracking', 'Advanced analytics', 'QR code payments'].includes(feature) ? '❌' : 
                   feature === 'API access' ? '❌' :
                   feature === 'Priority support' ? '❌' : '✅'}
                </Text>
                <Text variant="body-default-s" align="center" color="success-medium">✅</Text>
                <Text variant="body-default-s" align="center" color="success-medium">✅</Text>
              </Grid>
            ))}
          </Grid>
        </Flex>
      </Card>
    </Flex>
  );
}
