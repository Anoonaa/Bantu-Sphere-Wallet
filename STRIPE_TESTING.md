# 🧪 Testing Stripe Integration

## Stripe Test Cards

Use these test card numbers in the payment form:

### ✅ Successful Payments
- **4242 4242 4242 4242** - Visa (always succeeds)
- **5555 5555 5555 4444** - Mastercard (always succeeds)  
- **3782 822463 10005** - American Express (always succeeds)

### ❌ Declined Payments
- **4000 0000 0000 0002** - Generic decline
- **4000 0000 0000 9995** - Insufficient funds
- **4000 0000 0000 9987** - Lost card
- **4000 0000 0000 9979** - Stolen card

### 🔐 Authentication Required
- **4000 0025 0000 3155** - Requires authentication (3D Secure)
- **4000 0027 6000 3184** - Requires authentication then declines

### 📍 International Cards
- **4000 0044 0000 0004** - UK (GB)
- **4000 0056 0000 0008** - Brazil (BR)
- **4000 0084 0000 0002** - Canada (CA)

## Test Details to Use:
- **Expiry**: Any future date (e.g., 12/34)
- **CVC**: Any 3 digits (e.g., 123) 
- **ZIP**: Any 5 digits (e.g., 12345)
- **Name**: Any name

## Testing the Wallet:

1. **Add Money**: Go to `/receive` and use test cards above
2. **Send Money**: Use `/send` to transfer to another email
3. **View Analytics**: Check `/analytics` for spending insights
4. **Multi-Currency**: Try `/currencies` for currency conversion
5. **QR Payments**: Use `/qr` for instant payments
6. **Investment**: Track portfolio at `/investment`
7. **Savings Goals**: Set goals at `/savings`
8. **Security**: Review settings at `/security`

## Quick Start:
```bash
npm run dev
# Visit http://localhost:3000
# Click "Go to Dashboard" or "Sign In to Wallet"
```

All new features are now accessible from the dashboard's Quick Actions grid!
