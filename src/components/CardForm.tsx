"use client";

import { useState } from "react";
import { 
  Flex, 
  Input, 
  Button, 
  Text, 
  Card,
  Icon,
  Badge
} from "@once-ui-system/core";

interface CardFormProps {
  onSubmit: (cardData: CardData) => Promise<void>;
  loading?: boolean;
  amount?: string;
  showTestCards?: boolean;
}

interface CardData {
  cardNumber: string;
  expiryDate: string;
  cvc: string;
  cardholderName: string;
  zipCode: string;
}

interface CardType {
  name: string;
  pattern: RegExp;
  icon: string;
  maxLength: number;
  color: string;
}

const cardTypes: CardType[] = [
  { name: 'Visa', pattern: /^4/, icon: '💳', maxLength: 16, color: '#1A1F71' },
  { name: 'Mastercard', pattern: /^5[1-5]|^2[2-7]/, icon: '💳', maxLength: 16, color: '#EB001B' },
  { name: 'American Express', pattern: /^3[47]/, icon: '💳', maxLength: 15, color: '#006FCF' },
  { name: 'Discover', pattern: /^6/, icon: '💳', maxLength: 16, color: '#FF6000' }
];

const testCards = [
  { number: '4242424242424242', type: 'Visa', status: '✅ Success', description: 'Payment will succeed' },
  { number: '4000000000000002', type: 'Visa', status: '❌ Declined', description: 'Payment will be declined' },
  { number: '4000000000009995', type: 'Visa', status: '💳 Insufficient', description: 'Insufficient funds' },
  { number: '5555555555554444', type: 'Mastercard', status: '✅ Success', description: 'Mastercard success' }
];

export default function CardForm({ onSubmit, loading = false, amount, showTestCards = true }: CardFormProps) {
  const [cardData, setCardData] = useState<CardData>({
    cardNumber: '',
    expiryDate: '',
    cvc: '',
    cardholderName: '',
    zipCode: ''
  });
  
  const [errors, setErrors] = useState<Partial<CardData>>({});
  const [detectedCardType, setDetectedCardType] = useState<CardType | null>(null);
  const [focused, setFocused] = useState<string>('');

  const detectCardType = (number: string): CardType | null => {
    const cleanNumber = number.replace(/\D/g, '');
    return cardTypes.find(type => type.pattern.test(cleanNumber)) || null;
  };

  const formatCardNumber = (value: string): string => {
    const cleanValue = value.replace(/\D/g, '');
    const cardType = detectCardType(cleanValue);
    
    if (cardType?.name === 'American Express') {
      return cleanValue.replace(/(\d{4})(\d{6})(\d{5})/, '$1 $2 $3')
                      .replace(/(\d{4})(\d{1,6})/, '$1 $2')
                      .trim();
    } else {
      return cleanValue.replace(/(\d{4})(?=\d)/g, '$1 ').trim();
    }
  };

  const formatExpiryDate = (value: string): string => {
    const cleanValue = value.replace(/\D/g, '');
    if (cleanValue.length >= 2) {
      return cleanValue.replace(/(\d{2})(\d{1,2})/, '$1/$2');
    }
    return cleanValue;
  };

  const validateCard = (data: CardData): Partial<CardData> => {
    const newErrors: Partial<CardData> = {};
    
    const cleanCardNumber = data.cardNumber.replace(/\D/g, '');
    if (!cleanCardNumber) {
      newErrors.cardNumber = 'Card number is required';
    } else if (cleanCardNumber.length < 13 || cleanCardNumber.length > 19) {
      newErrors.cardNumber = 'Please enter a valid card number';
    }
    
    if (!data.expiryDate) {
      newErrors.expiryDate = 'Expiry date is required';
    } else {
      const [month, year] = data.expiryDate.split('/');
      const currentYear = new Date().getFullYear() % 100;
      const currentMonth = new Date().getMonth() + 1;
      
      if (!month || !year || parseInt(month) < 1 || parseInt(month) > 12) {
        newErrors.expiryDate = 'Please enter a valid month';
      } else if (parseInt(year) < currentYear || 
                (parseInt(year) === currentYear && parseInt(month) < currentMonth)) {
        newErrors.expiryDate = 'Your card has expired';
      }
    }
    
    if (!data.cvc) {
      newErrors.cvc = 'Security code is required';
    } else if (data.cvc.length < 3 || data.cvc.length > 4) {
      newErrors.cvc = 'Please enter a valid security code';
    }
    
    if (!data.cardholderName.trim()) {
      newErrors.cardholderName = 'Cardholder name is required';
    }
    
    if (!data.zipCode.trim()) {
      newErrors.zipCode = 'ZIP code is required';
    }
    
    return newErrors;
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    let formattedValue = value;
    
    if (name === 'cardNumber') {
      const cleanValue = value.replace(/\D/g, '');
      const cardType = detectCardType(cleanValue);
      setDetectedCardType(cardType);
      
      const maxLength = cardType?.maxLength || 16;
      if (cleanValue.length <= maxLength) {
        formattedValue = formatCardNumber(value);
      } else {
        return;
      }
    } else if (name === 'expiryDate') {
      const cleanValue = value.replace(/\D/g, '');
      if (cleanValue.length <= 4) {
        formattedValue = formatExpiryDate(value);
      } else {
        return;
      }
    } else if (name === 'cvc') {
      const cleanValue = value.replace(/\D/g, '');
      const maxCvcLength = detectedCardType?.name === 'American Express' ? 4 : 3;
      if (cleanValue.length <= maxCvcLength) {
        formattedValue = cleanValue;
      } else {
        return;
      }
    }
    
    setCardData(prev => ({ ...prev, [name]: formattedValue }));
    
    if (errors[name as keyof CardData]) {
      setErrors(prev => ({ ...prev, [name]: undefined }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const validationErrors = validateCard(cardData);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }
    
    try {
      await onSubmit(cardData);
    } catch (error) {
      console.error('Payment error:', error);
    }
  };

  const fillTestCard = (testCard: typeof testCards[0]) => {
    setCardData({
      cardNumber: formatCardNumber(testCard.number),
      expiryDate: '12/28',
      cvc: testCard.type === 'American Express' ? '1234' : '123',
      cardholderName: 'Test User',
      zipCode: '12345'
    });
    setDetectedCardType(detectCardType(testCard.number));
    setErrors({});
  };

  return (
    <Flex direction="column" gap="l">
      {/* Professional Card Display */}
      <Card 
        padding="l" 
        style={{ 
          background: detectedCardType ? 
            `linear-gradient(135deg, ${detectedCardType.color}15 0%, ${detectedCardType.color}05 100%)` :
            'linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%)',
          border: '1px solid var(--neutral-border-weak)',
          borderRadius: '12px',
          position: 'relative',
          minHeight: '200px'
        }}
      >
        <Flex direction="column" gap="l" fillHeight>
          {/* Card Type Indicator */}
          <Flex horizontal="between" vertical="center">
            <Text variant="body-default-xs" color="neutral-medium" weight="strong">
              PAYMENT CARD
            </Text>
            {detectedCardType && (
              <Flex gap="xs" vertical="center">
                <div style={{
                  width: '32px',
                  height: '20px',
                  background: detectedCardType.color,
                  borderRadius: '4px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'white',
                  fontSize: '10px',
                  fontWeight: 'bold'
                }}>
                  {detectedCardType.name.slice(0, 4).toUpperCase()}
                </div>
              </Flex>
            )}
          </Flex>
          
          {/* Card Number Display */}
          <Flex direction="column" gap="xs">
            <Text variant="body-default-xs" color="neutral-medium" weight="strong">
              CARD NUMBER
            </Text>
            <Text 
              variant="heading-strong-l" 
              style={{ 
                fontFamily: 'monospace',
                letterSpacing: '2px',
                color: cardData.cardNumber ? 'var(--neutral-strong)' : 'var(--neutral-weak)'
              }}
            >
              {cardData.cardNumber || '•••• •••• •••• ••••'}
            </Text>
          </Flex>
          
          {/* Card Details */}
          <Flex horizontal="between" vertical="end">
            <Flex direction="column" gap="xs">
              <Text variant="body-default-xs" color="neutral-medium" weight="strong">
                CARDHOLDER NAME
              </Text>
              <Text variant="body-default-m" weight="strong" style={{ textTransform: 'uppercase' }}>
                {cardData.cardholderName || 'YOUR NAME'}
              </Text>
            </Flex>
            
            <Flex direction="column" gap="xs">
              <Text variant="body-default-xs" color="neutral-medium" weight="strong">
                EXPIRES
              </Text>
              <Text variant="body-default-m" weight="strong" style={{ fontFamily: 'monospace' }}>
                {cardData.expiryDate || 'MM/YY'}
              </Text>
            </Flex>
          </Flex>
        </Flex>
      </Card>

      {/* Professional Payment Form */}
      <form onSubmit={handleSubmit}>
        <Flex direction="column" gap="l">
          {/* Card Number */}
          <div>
            <Text variant="body-default-s" weight="strong" color="neutral-strong">
              Card number
            </Text>
            <div style={{ position: 'relative', marginTop: '8px' }}>
              <Input
                id="cardNumber"
                name="cardNumber"
                type="text"
                placeholder="1234 5678 9012 3456"
                value={cardData.cardNumber}
                onChange={handleInputChange}
                onFocus={() => setFocused('cardNumber')}
                onBlur={() => setFocused('')}
                required
                style={{ 
                  paddingRight: '60px',
                  fontSize: '16px',
                  fontFamily: 'monospace',
                  borderColor: errors.cardNumber ? 'var(--danger-medium)' : 
                              focused === 'cardNumber' ? 'var(--brand-medium)' : undefined,
                  borderWidth: focused === 'cardNumber' ? '2px' : '1px'
                }}
              />
              {detectedCardType && (
                <div style={{
                  position: 'absolute',
                  right: '12px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px'
                }}>
                  <div style={{
                    width: '28px',
                    height: '18px',
                    background: detectedCardType.color,
                    borderRadius: '3px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: 'white',
                    fontSize: '8px',
                    fontWeight: 'bold'
                  }}>
                    {detectedCardType.name.slice(0, 4)}
                  </div>
                </div>
              )}
            </div>
            {errors.cardNumber && (
              <Text variant="body-default-xs" color="danger-medium" style={{ marginTop: '4px' }}>
                {errors.cardNumber}
              </Text>
            )}
          </div>

          {/* Expiry and CVC */}
          <Flex gap="m">
            <div style={{ flex: 1 }}>
              <Text variant="body-default-s" weight="strong" color="neutral-strong">
                Expiry date
              </Text>
              <div style={{ marginTop: '8px' }}>
                <Input
                  id="expiryDate"
                  name="expiryDate"
                  type="text"
                  placeholder="MM/YY"
                  value={cardData.expiryDate}
                  onChange={handleInputChange}
                  onFocus={() => setFocused('expiryDate')}
                  onBlur={() => setFocused('')}
                  required
                  style={{ 
                    fontSize: '16px',
                    fontFamily: 'monospace',
                    borderColor: errors.expiryDate ? 'var(--danger-medium)' : 
                                focused === 'expiryDate' ? 'var(--brand-medium)' : undefined,
                    borderWidth: focused === 'expiryDate' ? '2px' : '1px'
                  }}
                />
              </div>
              {errors.expiryDate && (
                <Text variant="body-default-xs" color="danger-medium" style={{ marginTop: '4px' }}>
                  {errors.expiryDate}
                </Text>
              )}
            </div>

            <div style={{ flex: 1 }}>
              <Text variant="body-default-s" weight="strong" color="neutral-strong">
                Security code
              </Text>
              <div style={{ marginTop: '8px' }}>
                <Input
                  id="cvc"
                  name="cvc"
                  type="text"
                  placeholder={detectedCardType?.name === 'American Express' ? '1234' : '123'}
                  value={cardData.cvc}
                  onChange={handleInputChange}
                  onFocus={() => setFocused('cvc')}
                  onBlur={() => setFocused('')}
                  required
                  style={{ 
                    fontSize: '16px',
                    fontFamily: 'monospace',
                    borderColor: errors.cvc ? 'var(--danger-medium)' : 
                                focused === 'cvc' ? 'var(--brand-medium)' : undefined,
                    borderWidth: focused === 'cvc' ? '2px' : '1px'
                  }}
                />
              </div>
              {errors.cvc && (
                <Text variant="body-default-xs" color="danger-medium" style={{ marginTop: '4px' }}>
                  {errors.cvc}
                </Text>
              )}
            </div>
          </Flex>

          {/* Cardholder Name */}
          <div>
            <Text variant="body-default-s" weight="strong" color="neutral-strong">
              Cardholder name
            </Text>
            <div style={{ marginTop: '8px' }}>
              <Input
                id="cardholderName"
                name="cardholderName"
                type="text"
                placeholder="John Doe"
                value={cardData.cardholderName}
                onChange={handleInputChange}
                onFocus={() => setFocused('cardholderName')}
                onBlur={() => setFocused('')}
                required
                style={{ 
                  fontSize: '16px',
                  borderColor: errors.cardholderName ? 'var(--danger-medium)' : 
                              focused === 'cardholderName' ? 'var(--brand-medium)' : undefined,
                  borderWidth: focused === 'cardholderName' ? '2px' : '1px'
                }}
              />
            </div>
            {errors.cardholderName && (
              <Text variant="body-default-xs" color="danger-medium" style={{ marginTop: '4px' }}>
                {errors.cardholderName}
              </Text>
            )}
          </div>

          {/* ZIP Code */}
          <div>
            <Text variant="body-default-s" weight="strong" color="neutral-strong">
              ZIP code
            </Text>
            <div style={{ marginTop: '8px' }}>
              <Input
                id="zipCode"
                name="zipCode"
                type="text"
                placeholder="12345"
                value={cardData.zipCode}
                onChange={handleInputChange}
                onFocus={() => setFocused('zipCode')}
                onBlur={() => setFocused('')}
                required
                style={{ 
                  fontSize: '16px',
                  borderColor: errors.zipCode ? 'var(--danger-medium)' : 
                              focused === 'zipCode' ? 'var(--brand-medium)' : undefined,
                  borderWidth: focused === 'zipCode' ? '2px' : '1px'
                }}
              />
            </div>
            {errors.zipCode && (
              <Text variant="body-default-xs" color="danger-medium" style={{ marginTop: '4px' }}>
                {errors.zipCode}
              </Text>
            )}
          </div>

          {/* Security Notice */}
          <Card padding="m" style={{ 
            background: 'var(--success-alpha-weak)',
            border: '1px solid var(--success-border-weak)'
          }}>
            <Flex gap="s" vertical="center">
              <Icon name="shield" size="s" color="success-medium" />
              <Text variant="body-default-xs" color="success-strong">
                Your payment information is encrypted and secure. We never store your card details.
              </Text>
            </Flex>
          </Card>

          <Button 
            type="submit" 
            variant="primary" 
            disabled={loading}
            size="l"
            style={{ 
              background: loading ? undefined : 'linear-gradient(135deg, var(--brand-medium) 0%, var(--accent-medium) 100%)',
              fontSize: '16px',
              fontWeight: '600'
            }}
          >
            {loading ? 'Processing...' : amount ? `Pay $${amount}` : 'Complete Payment'}
          </Button>
        </Flex>
      </form>

      {/* Test Cards for Development */}
      {showTestCards && (
        <Card padding="m" style={{ 
          background: 'var(--warning-alpha-weak)',
          border: '1px solid var(--warning-border-weak)'
        }}>
          <Flex direction="column" gap="m">
            <Flex gap="s" vertical="center">
              <Icon name="warning" size="s" color="warning-medium" />
              <Text variant="body-default-s" weight="strong" color="warning-strong">Development Mode</Text>
            </Flex>
            
            <Text variant="body-default-xs" color="warning-strong">
              Click any test card below to auto-fill the form:
            </Text>
            
            {testCards.map((card, index) => (
              <Button
                key={index}
                variant="secondary"
                size="s"
                onClick={() => fillTestCard(card)}
                style={{ 
                  justifyContent: 'flex-start',
                  padding: '8px 12px',
                  fontSize: '12px'
                }}
              >
                <Flex horizontal="between" fillWidth>
                  <Text variant="body-default-xs">{card.number.replace(/(\d{4})/g, '$1 ').trim()}</Text>
                  <Text variant="body-default-xs">{card.status}</Text>
                </Flex>
              </Button>
            ))}
          </Flex>
        </Card>
      )}
    </Flex>
  );
}
