"use client";

import { useState } from "react";
import { 
  Flex, 
  Heading, 
  Text, 
  Button, 
  Card, 
  Input,
  Badge,
  Icon,
  Grid
} from "@once-ui-system/core";
import CardForm from "../../components/CardForm";

interface CardData {
  cardNumber: string;
  expiryDate: string;
  cvc: string;
  cardholderName: string;
  zipCode: string;
}

interface SignupData {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  confirmPassword: string;
  phoneNumber: string;
}

const subscriptionPlans = [
  {
    id: 'starter',
    name: 'Starter',
    price: 4.99,
    period: 'month',
    description: 'Perfect for individuals',
    features: [
      'Personal wallet',
      'Send & receive money',
      'Basic analytics',
      'Email support',
      'Mobile app access'
    ],
    recommended: false
  },
  {
    id: 'pro',
    name: 'Professional',
    price: 9.99,
    period: 'month',
    description: 'Great for frequent users',
    features: [
      'Everything in Starter',
      'Multi-currency support',
      'Investment tracking',
      'Advanced analytics',
      'Priority support',
      'QR code payments',
      'Savings goals'
    ],
    recommended: true
  },
  {
    id: 'business',
    name: 'Business',
    price: 19.99,
    period: 'month',
    description: 'For teams and businesses',
    features: [
      'Everything in Professional',
      'Team management',
      'Business analytics',
      'API access',
      'Custom integrations',
      'Dedicated support',
      'White-label options'
    ],
    recommended: false
  }
];

export default function Signup() {
  const [currentStep, setCurrentStep] = useState(1);
  const [signupData, setSignupData] = useState<SignupData>({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    confirmPassword: '',
    phoneNumber: ''
  });
  const [selectedPlan, setSelectedPlan] = useState(subscriptionPlans[1]); // Default to Pro
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Partial<SignupData>>({});

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setSignupData(prev => ({ ...prev, [name]: value }));
    
    // Clear error when user starts typing
    if (errors[name as keyof SignupData]) {
      setErrors(prev => ({ ...prev, [name]: undefined }));
    }
  };

  const validateSignupData = (): boolean => {
    const newErrors: Partial<SignupData> = {};
    
    if (!signupData.firstName.trim()) newErrors.firstName = 'First name is required';
    if (!signupData.lastName.trim()) newErrors.lastName = 'Last name is required';
    if (!signupData.email.trim()) newErrors.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(signupData.email)) newErrors.email = 'Invalid email format';
    if (!signupData.password) newErrors.password = 'Password is required';
    else if (signupData.password.length < 8) newErrors.password = 'Password must be at least 8 characters';
    if (signupData.password !== signupData.confirmPassword) newErrors.confirmPassword = 'Passwords do not match';
    if (!signupData.phoneNumber.trim()) newErrors.phoneNumber = 'Phone number is required';
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSignupSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validateSignupData()) {
      setCurrentStep(2);
    }
  };

  const handlePaymentSubmit = async (cardData: CardData) => {
    setLoading(true);
    
    try {
      // Simulate account creation and subscription processing
      await new Promise(resolve => setTimeout(resolve, 3000));
      
      const cardNumber = cardData.cardNumber.replace(/\s/g, '');
      
      // Test card scenarios
      if (cardNumber === '4242424242424242') {
        alert(`🎉 Welcome to Bantu-Sphere!\n\nYour ${selectedPlan.name} account has been created successfully.\nSubscription: $${selectedPlan.price}/${selectedPlan.period}\n\nYou can now access your wallet dashboard.`);
        // Redirect to login or dashboard
        window.location.href = '/login';
      } else if (cardNumber === '4000000000000002') {
        throw new Error('Payment declined. Please try a different card.');
      } else if (cardNumber === '4000000000009995') {
        throw new Error('Insufficient funds on the card.');
      } else {
        alert(`🎉 Welcome to Bantu-Sphere!\n\nYour ${selectedPlan.name} account has been created successfully.`);
        window.location.href = '/login';
      }
    } catch (error: any) {
      alert(`❌ Registration failed: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  if (currentStep === 2) {
    return (
      <Flex fillWidth paddingX="m" paddingY="xl" direction="column" gap="xl" horizontal="center">
        <Flex horizontal="between" vertical="center" style={{ width: '100%', maxWidth: '1200px' }}>
          <Heading variant="display-strong-s">
            Complete Your Registration
          </Heading>
          <Button onClick={() => setCurrentStep(1)} variant="secondary">
            Back
          </Button>
        </Flex>

        <Flex fillWidth horizontal="center">
          <Grid columns="2" gap="xl" style={{ width: '100%', maxWidth: '1200px' }}>
          {/* Account Summary */}
          <Card padding="xl" style={{ 
            background: 'linear-gradient(135deg, var(--brand-alpha-weak) 0%, var(--accent-alpha-weak) 100%)',
            border: '1px solid var(--brand-border-medium)'
          }}>
            <Flex direction="column" gap="l">
              <Heading variant="heading-strong-m">Account Summary</Heading>
              
              <Flex direction="column" gap="m">
                <Flex horizontal="between" vertical="center">
                  <Text variant="body-default-m" weight="strong">Account Holder</Text>
                  <Text variant="body-default-m">{signupData.firstName} {signupData.lastName}</Text>
                </Flex>
                
                <Flex horizontal="between" vertical="center">
                  <Text variant="body-default-m" weight="strong">Email</Text>
                  <Text variant="body-default-s">{signupData.email}</Text>
                </Flex>
                
                <Flex horizontal="between" vertical="center">
                  <Text variant="body-default-m" weight="strong">Phone</Text>
                  <Text variant="body-default-s">{signupData.phoneNumber}</Text>
                </Flex>
                
                <div style={{ height: '1px', background: 'var(--neutral-border-medium)', margin: '16px 0' }} />
                
                <Flex horizontal="between" vertical="center">
                  <Text variant="body-default-m" weight="strong">Plan</Text>
                  <Flex gap="s" vertical="center">
                    <Text variant="body-default-m">{selectedPlan.name}</Text>
                    {selectedPlan.recommended && (
                      <Badge background="success-alpha-weak" color="success-medium">
                        Recommended
                      </Badge>
                    )}
                  </Flex>
                </Flex>
                
                <Flex horizontal="between" vertical="center">
                  <Text variant="body-default-m">Monthly Subscription</Text>
                  <Text variant="body-default-m">${selectedPlan.price}</Text>
                </Flex>
                
                <Flex horizontal="between" vertical="center">
                  <Text variant="body-default-m">Setup Fee</Text>
                  <Text variant="body-default-m">$0.00</Text>
                </Flex>
                
                <div style={{ height: '1px', background: 'var(--neutral-border-medium)', margin: '8px 0' }} />
                
                <Flex horizontal="between" vertical="center">
                  <Text variant="heading-strong-m">Total Today</Text>
                  <Text variant="heading-strong-m" color="brand-strong">
                    ${selectedPlan.price}
                  </Text>
                </Flex>
              </Flex>
              
              <Flex direction="column" gap="xs">
                <Text variant="body-default-s" weight="strong">Plan Features:</Text>
                {selectedPlan.features.slice(0, 4).map((feature, index) => (
                  <Flex key={index} gap="s" vertical="center">
                    <Icon name="check" size="xs" color="success-medium" />
                    <Text variant="body-default-xs" color="neutral-medium">{feature}</Text>
                  </Flex>
                ))}
                {selectedPlan.features.length > 4 && (
                  <Text variant="body-default-xs" color="neutral-weak">
                    +{selectedPlan.features.length - 4} more features
                  </Text>
                )}
              </Flex>
            </Flex>
          </Card>

          {/* Payment Form */}
          <Card padding="xl">
            <Flex direction="column" gap="l">
              <Heading variant="heading-strong-m">Payment Information</Heading>
              <Text variant="body-default-s" color="neutral-medium">
                Complete your registration with a subscription to start using Bantu-Sphere.
              </Text>
              <CardForm 
                onSubmit={handlePaymentSubmit}
                loading={loading}
                amount={selectedPlan.price.toString()}
                showTestCards={true}
              />
            </Flex>
          </Card>
        </Grid>
        </Flex>
      </Flex>
    );
  }

  return (
    <Flex fillWidth paddingX="m" paddingY="xl" direction="column" gap="xl" horizontal="center">
      <Flex horizontal="center" vertical="center">
        <Heading variant="display-strong-s" align="center">
          Create Your Bantu-Sphere Account
        </Heading>
      </Flex>

      {/* Step 1: Account Information */}
      <Flex fillWidth horizontal="center">
        <Card padding="xl" style={{ width: '100%', maxWidth: '600px' }}>
        <form onSubmit={handleSignupSubmit}>
          <Flex direction="column" gap="l">
            <Flex horizontal="between" vertical="center">
              <Heading variant="heading-strong-m">Personal Information</Heading>
              <Badge background="info-alpha-weak" color="info-medium">
                Step 1 of 2
              </Badge>
            </Flex>
            
            <Grid columns="2" gap="m">
              <div style={{ marginBottom: '16px' }}>
                <Input
                  id="firstName"
                  name="firstName"
                  type="text"
                  label="First Name"
                  placeholder="John"
                  value={signupData.firstName}
                  onChange={handleInputChange}
                  required
                  style={{ 
                    marginBottom: '4px',
                    paddingTop: '8px',
                    borderColor: errors.firstName ? 'var(--danger-medium)' : undefined
                  }}
                />
                {errors.firstName && (
                  <Text variant="body-default-xs" color="danger-medium">
                    {errors.firstName}
                  </Text>
                )}
              </div>
              
              <div style={{ marginBottom: '16px' }}>
                <Input
                  id="lastName"
                  name="lastName"
                  type="text"
                  label="Last Name"
                  placeholder="Doe"
                  value={signupData.lastName}
                  onChange={handleInputChange}
                  required
                  style={{ 
                    marginBottom: '4px',
                    paddingTop: '8px',
                    borderColor: errors.lastName ? 'var(--danger-medium)' : undefined
                  }}
                />
                {errors.lastName && (
                  <Text variant="body-default-xs" color="danger-medium">
                    {errors.lastName}
                  </Text>
                )}
              </div>
            </Grid>
            
            <div style={{ marginBottom: '16px' }}>
              <Input
                id="email"
                name="email"
                type="email"
                label="Email Address"
                placeholder="john@example.com"
                value={signupData.email}
                onChange={handleInputChange}
                required
                style={{ 
                  marginBottom: '4px',
                  paddingTop: '8px',
                  borderColor: errors.email ? 'var(--danger-medium)' : undefined
                }}
              />
              {errors.email && (
                <Text variant="body-default-xs" color="danger-medium">
                  {errors.email}
                </Text>
              )}
            </div>
            
            <div style={{ marginBottom: '16px' }}>
              <Input
                id="phoneNumber"
                name="phoneNumber"
                type="tel"
                label="Phone Number"
                placeholder="+1 (555) 123-4567"
                value={signupData.phoneNumber}
                onChange={handleInputChange}
                required
                style={{ 
                  marginBottom: '4px',
                  paddingTop: '8px',
                  borderColor: errors.phoneNumber ? 'var(--danger-medium)' : undefined
                }}
              />
              {errors.phoneNumber && (
                <Text variant="body-default-xs" color="danger-medium">
                  {errors.phoneNumber}
                </Text>
              )}
            </div>
            
            <Grid columns="2" gap="m">
              <div style={{ marginBottom: '16px' }}>
                <Input
                  id="password"
                  name="password"
                  type="password"
                  label="Password"
                  placeholder="Enter a strong password"
                  value={signupData.password}
                  onChange={handleInputChange}
                  required
                  style={{ 
                    marginBottom: '4px',
                    paddingTop: '8px',
                    borderColor: errors.password ? 'var(--danger-medium)' : undefined
                  }}
                />
                {errors.password && (
                  <Text variant="body-default-xs" color="danger-medium">
                    {errors.password}
                  </Text>
                )}
              </div>
              
              <div style={{ marginBottom: '16px' }}>
                <Input
                  id="confirmPassword"
                  name="confirmPassword"
                  type="password"
                  label="Confirm Password"
                  placeholder="Confirm your password"
                  value={signupData.confirmPassword}
                  onChange={handleInputChange}
                  required
                  style={{ 
                    marginBottom: '4px',
                    paddingTop: '8px',
                    borderColor: errors.confirmPassword ? 'var(--danger-medium)' : undefined
                  }}
                />
                {errors.confirmPassword && (
                  <Text variant="body-default-xs" color="danger-medium">
                    {errors.confirmPassword}
                  </Text>
                )}
              </div>
            </Grid>

            <Button 
              type="submit" 
              variant="primary" 
              size="l"
            >
              Continue to Subscription →
            </Button>
            
            <Text variant="body-default-xs" color="neutral-medium" align="center">
              Already have an account? <a href="/login" style={{ color: 'var(--brand-medium)' }}>Sign in here</a>
            </Text>
          </Flex>
        </form>
      </Card>

      {/* Subscription Plans Preview */}
      <Card padding="xl" fillWidth>
        <Flex direction="column" gap="l">
          <Heading variant="heading-strong-m" align="center">
            Choose Your Plan
          </Heading>
          <Text variant="body-default-s" color="neutral-medium" align="center">
            Select the plan that best fits your needs. You can change your plan anytime.
          </Text>
          
          <Grid columns="3" gap="l" fillWidth>
            {subscriptionPlans.map((plan) => (
              <Card 
                key={plan.id}
                padding="l" 
                style={{ 
                  border: selectedPlan.id === plan.id ? '2px solid var(--brand-border-strong)' : '1px solid var(--neutral-border-weak)',
                  position: 'relative',
                  cursor: 'pointer'
                }}
                onClick={() => setSelectedPlan(plan)}
              >
                {plan.recommended && (
                  <div style={{
                    position: 'absolute',
                    top: '-12px',
                    left: '50%',
                    transform: 'translateX(-50%)',
                    zIndex: 1
                  }}>
                    <Badge background="brand-medium" color="brand-on-medium">
                      Recommended
                    </Badge>
                  </div>
                )}
                
                <Flex direction="column" gap="m" horizontal="center">
                  <Heading variant="heading-strong-m">{plan.name}</Heading>
                  <Text variant="body-default-xs" color="neutral-medium" align="center">
                    {plan.description}
                  </Text>
                  
                  <Flex gap="xs" vertical="end" horizontal="center">
                    <Heading variant="display-strong-l" color={selectedPlan.id === plan.id ? 'brand-strong' : 'neutral-strong'}>
                      ${plan.price}
                    </Heading>
                    <Text variant="body-default-s" color="neutral-medium">
                      /{plan.period}
                    </Text>
                  </Flex>
                  
                  <Flex direction="column" gap="xs">
                    {plan.features.slice(0, 3).map((feature, index) => (
                      <Flex key={index} gap="s" vertical="center" horizontal="center">
                        <Icon name="check" size="xs" color="success-medium" />
                        <Text variant="body-default-xs" align="center">{feature}</Text>
                      </Flex>
                    ))}
                    {plan.features.length > 3 && (
                      <Text variant="body-default-xs" color="neutral-weak" align="center">
                        +{plan.features.length - 3} more
                      </Text>
                    )}
                  </Flex>
                </Flex>
              </Card>
            ))}
          </Grid>
        </Flex>
      </Card>
      </Flex>
    </Flex>
  );
}
