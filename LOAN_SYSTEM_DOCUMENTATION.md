# Loan Management System Documentation

## Overview

The Bantu Sphere Wallet now includes a comprehensive loan management system that allows administrators to manage borrowers and loans, and provides a portal for borrowers to view their loan information.

## Features

### Admin Features

#### 🏦 Loan Dashboard (`/admin/loans`)
- Portfolio statistics and analytics
- Total loans, outstanding balance, collections tracking
- Overdue loan monitoring
- Quick action buttons for common tasks
- Recent loans overview

#### 👥 Borrower Management (`/admin/loans/borrowers`)
- Complete borrower profiles with personal, contact, and financial information
- Custom interest rates per borrower
- Credit score tracking
- Employment status and income verification
- Search and filter capabilities

#### 💰 Loan Creation (`/admin/loans/create`)
- Real-time loan calculation with simple interest
- Borrower selection with auto-populated custom rates
- Comprehensive loan terms configuration
- Visual payment breakdown preview
- Support for personal and business loans

#### 📊 Loan Portfolio Management (`/admin/loans/all`)
- Complete loan portfolio overview
- Advanced filtering by status, borrower, and search terms
- Bulk actions and quick payment recording
- Status management (pending, active, completed, defaulted)

#### 💳 Payment Recording (`/admin/loans/payments`)
- Easy payment recording for active loans
- Multiple payment methods (wallet, bank transfer, mobile money, cash)
- Payment validation and balance calculation
- Overpayment handling and notifications

#### 🔍 Loan Details (`/admin/loans/view/[id]`)
- Comprehensive loan information display
- Payment history tracking
- Progress visualization
- Borrower contact information
- Payment scheduling

### Borrower Features

#### 🏠 Borrower Portal (`/borrower/loans`)
- View all personal loans in one place
- Payment progress tracking with visual indicators
- Outstanding balance overview
- Next payment due dates
- Loan status monitoring

## Technical Implementation

### Database Models

#### Borrower Interface
```typescript
interface Borrower {
  id: string;
  user_id?: string; // Links to wallet users
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  address: string;
  id_number: string;
  employment_status: 'employed' | 'self_employed' | 'unemployed' | 'business_owner';
  monthly_income: number;
  credit_score?: number;
  default_interest_rate?: number; // Custom rate per borrower
  status: 'active' | 'suspended' | 'blacklisted';
  created_at: string;
  updated_at: string;
}
```

#### Loan Interface
```typescript
interface Loan {
  id: string;
  borrower_id: string;
  loan_type: 'personal' | 'business';
  principal_amount: number;
  interest_rate: number; // Percentage (e.g., 30 for 30%)
  term_months: number;
  total_amount: number; // Principal + Interest
  amount_paid: number;
  balance_remaining: number;
  status: 'pending' | 'active' | 'completed' | 'defaulted';
  reference_number: string; // Auto-generated unique identifier
  purpose?: string;
  notes?: string;
  disbursed_date?: string;
  due_date: string;
  created_at: string;
  updated_at: string;
}
```

#### Loan Payment Interface
```typescript
interface LoanPayment {
  id: string;
  loan_id: string;
  payment_amount: number;
  payment_method: 'wallet' | 'bank_transfer' | 'mobile_money' | 'cash' | 'other';
  payment_date: string;
  processed_by?: string; // Admin user ID
  notes?: string;
  created_at: string;
}
```

### Interest Calculation

The system uses **simple interest calculation**:
- Total Interest = Principal × Interest Rate
- Total Amount = Principal + Total Interest
- Monthly Payment = Total Amount ÷ Term (months)

**Example**: $1,000 loan at 30% for 3 months
- Total Interest: $1,000 × 30% = $300
- Total Amount: $1,000 + $300 = $1,300
- Monthly Payment: $1,300 ÷ 3 = $433.33

### Demo Data Integration

The system maintains compatibility with the existing demo mode:
- Demo borrowers with realistic profiles
- Sample loan data with various statuses
- Demo payment history
- Cookie-based persistence for demo state

### API Endpoints

#### Admin Routes
- `GET /api/admin/loans` - Get all loans with filtering
- `POST /api/admin/loans` - Create new loan
- `GET /api/admin/loans/[id]` - Get specific loan details
- `GET /api/admin/loans/stats` - Get portfolio statistics
- `GET /api/admin/borrowers` - Get all borrowers
- `POST /api/admin/borrowers` - Create new borrower
- `POST /api/admin/loans/payments` - Record loan payment
- `GET /api/admin/loans/payments?loan_id=X` - Get payment history

#### Borrower Routes
- `GET /api/borrower/loans?email=X` - Get loans for specific borrower

## Usage Guide

### For Administrators

1. **Access the Loan Dashboard**
   - Navigate to `/admin/loans` from the main dashboard
   - View portfolio statistics and recent activity

2. **Add a New Borrower**
   - Go to "Manage Borrowers" → "Add New Borrower"
   - Fill in personal, contact, and financial information
   - Set custom interest rate if needed

3. **Create a Loan**
   - Click "Create New Loan" from the dashboard
   - Select borrower (rates auto-populate)
   - Configure loan terms and review calculation
   - Submit to create the loan

4. **Record Payments**
   - From loan details or "Record Payment" action
   - Enter payment amount and method
   - System validates and updates balances automatically

5. **Monitor Portfolio**
   - Use the "All Loans" view for complete oversight
   - Filter by status, search by borrower
   - Track overdue loans and collection metrics

### For Borrowers

1. **Access Your Loans**
   - Navigate to `/borrower/loans`
   - Switch between borrower profiles in demo mode

2. **View Loan Details**
   - See all active and completed loans
   - Track payment progress with visual indicators
   - Monitor upcoming payment due dates

## Demo Mode Testing

To test the system with demo data:

1. **Start the Development Server**
   ```bash
   npm run dev
   ```

2. **Access Admin Dashboard**
   - Go to `http://localhost:3000/admin/loans`
   - Demo data will be automatically initialized

3. **Test Borrower Portal**
   - Go to `http://localhost:3000/borrower/loans`
   - Use "Switch Borrower" to test different email addresses:
     - `john.doe@example.com`
     - `jane.smith@example.com`
     - `mike.johnson@example.com`

4. **Test Loan Creation**
   - Create borrowers with custom interest rates
   - Set up loans with different terms
   - Record payments and track progress

## Integration with Wallet System

The loan management system is designed to integrate with the existing wallet functionality:

- **Borrower Linking**: Borrowers can be linked to existing wallet users via `user_id`
- **Payment Processing**: Loan payments can be processed through the wallet system
- **Balance Integration**: Loan payments can affect wallet balances
- **Navigation**: Accessible from the main dashboard quick actions

## Future Enhancements

Potential improvements for the loan system:
- Automated payment reminders and notifications
- Interest rate adjustments and loan modifications
- Advanced reporting and analytics
- Integration with external credit scoring systems
- Mobile app support for borrower portal
- Automated payment processing from wallet balances

## Security Considerations

- All admin routes should be protected with proper authentication
- Borrower data should be encrypted and protected
- Payment processing should include audit trails
- Access logging for all loan management activities
- Data backup and recovery procedures

## Troubleshooting

**Common Issues**:
1. **Demo data not loading**: Ensure `initializeDemoLoanData()` is called
2. **Compilation errors**: Check TypeScript interfaces match component props
3. **API errors**: Verify route parameters and request body validation
4. **UI component issues**: Ensure Once UI components have required props

For support, check the development console for detailed error messages and verify API responses in the browser's network tab.
