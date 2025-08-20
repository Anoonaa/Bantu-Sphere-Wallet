"use client";

import { useState, useEffect } from "react";
import { 
  Flex, 
  Heading, 
  Text, 
  Button, 
  Card, 
  Badge,
  Spinner,
  Icon,
  Input,
  Textarea,
  Grid
} from "@once-ui-system/core";
import { useParams, useSearchParams, useRouter } from "next/navigation";

interface Loan {
  id: string;
  reference_number: string;
  borrower: {
    id: string;
    first_name: string;
    last_name: string;
    email: string;
    phone: string;
  };
  principal_amount: number;
  interest_rate: number;
  total_amount: number;
  amount_paid: number;
  balance_remaining: number;
  status: string;
  term_months: number;
  loan_type: string;
  purpose?: string;
  notes?: string;
  created_at: string;
  next_payment_date?: string;
  monthly_payment?: number;
}

interface Payment {
  id: string;
  payment_amount: number;
  payment_method: string;
  payment_date: string;
  notes?: string;
  created_at: string;
}

interface AdminNote {
  id: string;
  admin_id: string;
  note_text: string;
  note_type: 'general' | 'payment' | 'contact' | 'collection' | 'modification';
  created_at: string;
}

export default function LoanDetailPage() {
  const params = useParams();
  const searchParams = useSearchParams();
  const router = useRouter();
  const loanId = params?.id as string;
  const paymentRecorded = searchParams?.get('payment_recorded') === 'true';

  // Main data
  const [loan, setLoan] = useState<Loan | null>(null);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [adminNotes, setAdminNotes] = useState<AdminNote[]>([]);
  const [loading, setLoading] = useState(true);

  // Loan modification states
  const [isEditingLoan, setIsEditingLoan] = useState(false);
  const [editLoanData, setEditLoanData] = useState({
    interest_rate: '',
    status: '',
    notes: ''
  });

  // Fee/charge states
  const [isAddingFee, setIsAddingFee] = useState(false);
  const [feeData, setFeeData] = useState({
    amount: '',
    description: '',
    type: 'late_fee'
  });

  // Admin notes states
  const [isAddingNote, setIsAddingNote] = useState(false);
  const [noteData, setNoteData] = useState({
    note_text: '',
    note_type: 'general'
  });

  // Payment marking states
  const [isMarkingPayment, setIsMarkingPayment] = useState(false);
  const [paymentMarkData, setPaymentMarkData] = useState({
    status: 'missed',
    days_overdue: '',
    notes: ''
  });

  useEffect(() => {
    if (loanId) {
      fetchLoanDetails();
      fetchPaymentHistory();
      fetchAdminNotes();
    }
  }, [loanId]);

  const fetchLoanDetails = async () => {
    try {
      const response = await fetch(`/api/admin/loans/${loanId}`, {
        credentials: 'include'
      });
      if (response.ok) {
        const data = await response.json();
        setLoan(data.loan);
        setEditLoanData({
          interest_rate: data.loan.interest_rate.toString(),
          status: data.loan.status,
          notes: data.loan.notes || ''
        });
      }
    } catch (error) {
      console.error('Error fetching loan details:', error);
    }
  };

  const fetchPaymentHistory = async () => {
    try {
      const response = await fetch(`/api/admin/loans/payments?loan_id=${loanId}`, {
        credentials: 'include'
      });
      if (response.ok) {
        const data = await response.json();
        setPayments(data.payments || []);
      }
    } catch (error) {
      console.error('Error fetching payment history:', error);
    }
  };

  const fetchAdminNotes = async () => {
    try {
      // Mock admin notes for now - will implement API later
      const mockNotes: AdminNote[] = [
        {
          id: 'note_1',
          admin_id: 'admin_1',
          note_text: 'Borrower contacted regarding late payment. Agreed to payment plan.',
          note_type: 'contact',
          created_at: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString()
        },
        {
          id: 'note_2',
          admin_id: 'admin_1',
          note_text: 'Applied late fee of $25 due to missed payment.',
          note_type: 'modification',
          created_at: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString()
        }
      ];
      setAdminNotes(mockNotes);
    } catch (error) {
      console.error('Error fetching admin notes:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLoanUpdate = async () => {
    try {
      // Mock loan update - implement API later
      if (loan) {
        const updatedLoan = {
          ...loan,
          interest_rate: parseFloat(editLoanData.interest_rate),
          status: editLoanData.status,
          notes: editLoanData.notes
        };
        setLoan(updatedLoan);
        setIsEditingLoan(false);
        
        // Add admin note about modification
        const newNote: AdminNote = {
          id: `note_${Date.now()}`,
          admin_id: 'admin_1',
          note_text: `Loan modified: Interest rate: ${editLoanData.interest_rate}%, Status: ${editLoanData.status}`,
          note_type: 'modification',
          created_at: new Date().toISOString()
        };
        setAdminNotes([newNote, ...adminNotes]);
        
        alert('Loan updated successfully!');
      }
    } catch (error) {
      console.error('Error updating loan:', error);
      alert('Failed to update loan');
    }
  };

  const handleAddFee = async () => {
    try {
      // Mock fee addition
      if (loan) {
        const feeAmount = parseFloat(feeData.amount);
        const updatedLoan = {
          ...loan,
          total_amount: loan.total_amount + feeAmount,
          balance_remaining: loan.balance_remaining + feeAmount
        };
        setLoan(updatedLoan);
        
        // Add admin note about fee
        const newNote: AdminNote = {
          id: `note_${Date.now()}`,
          admin_id: 'admin_1',
          note_text: `Added ${feeData.type}: $${feeAmount} - ${feeData.description}`,
          note_type: 'modification',
          created_at: new Date().toISOString()
        };
        setAdminNotes([newNote, ...adminNotes]);
        
        setIsAddingFee(false);
        setFeeData({ amount: '', description: '', type: 'late_fee' });
        alert('Fee added successfully!');
      }
    } catch (error) {
      console.error('Error adding fee:', error);
      alert('Failed to add fee');
    }
  };

  const handleAddNote = async () => {
    try {
      const newNote: AdminNote = {
        id: `note_${Date.now()}`,
        admin_id: 'admin_1',
        note_text: noteData.note_text,
        note_type: noteData.note_type as AdminNote['note_type'],
        created_at: new Date().toISOString()
      };
      setAdminNotes([newNote, ...adminNotes]);
      setIsAddingNote(false);
      setNoteData({ note_text: '', note_type: 'general' });
      alert('Note added successfully!');
    } catch (error) {
      console.error('Error adding note:', error);
      alert('Failed to add note');
    }
  };

  const handleMarkPaymentStatus = async () => {
    try {
      // Add admin note about payment status
      const newNote: AdminNote = {
        id: `note_${Date.now()}`,
        admin_id: 'admin_1',
        note_text: `Payment marked as ${paymentMarkData.status}. Days overdue: ${paymentMarkData.days_overdue}. Notes: ${paymentMarkData.notes}`,
        note_type: 'payment',
        created_at: new Date().toISOString()
      };
      setAdminNotes([newNote, ...adminNotes]);
      setIsMarkingPayment(false);
      setPaymentMarkData({ status: 'missed', days_overdue: '', notes: '' });
      alert('Payment status updated!');
    } catch (error) {
      console.error('Error marking payment:', error);
      alert('Failed to update payment status');
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'success';
      case 'pending': return 'warning';
      case 'completed': return 'info';
      case 'defaulted': return 'danger';
      default: return 'neutral';
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString();
  };

  const isOverdue = (loan: Loan) => {
    if (!loan.next_payment_date || loan.status !== 'active') return false;
    return new Date(loan.next_payment_date) < new Date();
  };

  const getDaysOverdue = (loan: Loan) => {
    if (!loan.next_payment_date) return 0;
    const today = new Date();
    const dueDate = new Date(loan.next_payment_date);
    const diffTime = today.getTime() - dueDate.getTime();
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  };

  if (loading) {
    return (
      <Flex fillWidth paddingY="128" horizontal="center">
        <Spinner />
      </Flex>
    );
  }

  if (!loan) {
    return (
      <Flex fillWidth paddingY="128" horizontal="center" direction="column" gap="m">
        <Heading variant="heading-strong-l">Loan Not Found</Heading>
        <Text variant="body-default-m">The requested loan could not be found.</Text>
        <Button onClick={() => router.push('/admin/loans')}>
          Back to Loans
        </Button>
      </Flex>
    );
  }

  return (
    <Flex fillWidth paddingX="m" paddingY="xl" direction="column" gap="xl">
      {/* Header */}
      <Flex fillWidth horizontal="between" vertical="center">
        <Flex direction="column" gap="xs">
          <Heading variant="display-strong-s">
            Loan Details - {loan.reference_number}
          </Heading>
          <Text variant="body-default-l" color="neutral-medium">
            Complete loan management and tracking
          </Text>
        </Flex>
        <Flex gap="m">
          <Button 
            href="/admin/loans/payments" 
            variant="secondary"
          >
            Record Payment
          </Button>
          <Button 
            href={`/admin/loans/borrowers/view/${loan.borrower.id}`}
            variant="tertiary"
          >
            View Borrower
          </Button>
        </Flex>
      </Flex>

      {/* Payment Recorded Alert */}
      {paymentRecorded && (
        <Card padding="l" background="success-alpha-weak">
          <Flex gap="m" vertical="center">
            <Icon name="check" color="success-medium" />
            <Text variant="body-default-m" color="success-medium">
              Payment recorded successfully!
            </Text>
          </Flex>
        </Card>
      )}

      {/* Loan Overview */}
      <Grid columns="3" gap="l" fillWidth>
        {/* Basic Info */}
        <Card padding="xl">
          <Flex direction="column" gap="l">
            <Flex horizontal="between" vertical="center">
              <Heading variant="heading-strong-m">Loan Information</Heading>
              <Button 
                variant="tertiary" 
                size="s"
                onClick={() => setIsEditingLoan(!isEditingLoan)}
              >
                {isEditingLoan ? 'Cancel' : 'Edit'}
              </Button>
            </Flex>
            
            {!isEditingLoan ? (
              <Flex direction="column" gap="m">
                <Flex horizontal="between">
                  <Text variant="body-default-s" color="neutral-medium">Status</Text>
                  <Badge 
                    background={`${getStatusColor(loan.status)}-alpha-weak`} 
                    color={`${getStatusColor(loan.status)}-medium`}
                  >
                    {loan.status.charAt(0).toUpperCase() + loan.status.slice(1)}
                  </Badge>
                </Flex>
                <Flex horizontal="between">
                  <Text variant="body-default-s" color="neutral-medium">Borrower</Text>
                  <Text variant="body-default-s">
                    {loan.borrower.first_name} {loan.borrower.last_name}
                  </Text>
                </Flex>
                <Flex horizontal="between">
                  <Text variant="body-default-s" color="neutral-medium">Loan Type</Text>
                  <Text variant="body-default-s">{loan.loan_type}</Text>
                </Flex>
                <Flex horizontal="between">
                  <Text variant="body-default-s" color="neutral-medium">Interest Rate</Text>
                  <Text variant="body-default-s">{loan.interest_rate}%</Text>
                </Flex>
                <Flex horizontal="between">
                  <Text variant="body-default-s" color="neutral-medium">Term</Text>
                  <Text variant="body-default-s">{loan.term_months} months</Text>
                </Flex>
                {loan.notes && (
                  <Flex direction="column" gap="xs">
                    <Text variant="body-default-s" color="neutral-medium">Notes</Text>
                    <Text variant="body-default-s">{loan.notes}</Text>
                  </Flex>
                )}
              </Flex>
            ) : (
              <Flex direction="column" gap="m">
                <Input
                  id="interest-rate"
                  label="Interest Rate (%)"
                  value={editLoanData.interest_rate}
                  onChange={(e) => setEditLoanData({...editLoanData, interest_rate: e.target.value})}
                  type="number"
                  step="0.1"
                  placeholder="e.g., 5.5"
                  style={{ textAlign: 'center' }}
                />
                <Text variant="body-default-s" color="neutral-medium">Status</Text>
                <select 
                  value={editLoanData.status} 
                  onChange={(e) => setEditLoanData({...editLoanData, status: e.target.value})}
                  style={{
                    padding: '0.75rem',
                    border: '1px solid var(--neutral-border-medium)',
                    borderRadius: 'var(--radius-s)',
                    background: 'var(--neutral-background-weak)',
                    color: 'var(--neutral-text-strong)',
                    width: '100%',
                    textAlign: 'center',
                    appearance: 'none',
                    cursor: 'pointer',
                    backgroundImage: `url("data:image/svg+xml;charset=UTF-8,%3csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3e%3cpolyline points='6,9 12,15 18,9'%3e%3c/polyline%3e%3c/svg%3e")`,
                    backgroundPosition: 'right 0.5rem center',
                    backgroundRepeat: 'no-repeat',
                    backgroundSize: '1.5em 1.5em',
                    paddingRight: '2.5rem'
                  }}
                >
                  <option value="pending">Pending</option>
                  <option value="active">Active</option>
                  <option value="completed">Completed</option>
                  <option value="defaulted">Defaulted</option>
                </select>
                <Textarea
                  id="notes"
                  label="Notes"
                  value={editLoanData.notes}
                  onChange={(e) => setEditLoanData({...editLoanData, notes: e.target.value})}
                  rows={3}
                  placeholder="Add any notes about this loan..."
                  style={{ textAlign: 'center' }}
                />
                <Flex gap="s" style={{ marginTop: '16px' }}>
                  <Button variant="primary" size="s" onClick={handleLoanUpdate}>
                    Save Changes
                  </Button>
                  <Button variant="tertiary" size="s" onClick={() => setIsEditingLoan(false)}>
                    Cancel
                  </Button>
                </Flex>
              </Flex>
            )}
          </Flex>
        </Card>

        {/* Financial Summary */}
        <Card padding="xl">
          <Flex direction="column" gap="l">
            <Heading variant="heading-strong-m">Financial Summary</Heading>
            <Flex direction="column" gap="m">
              <Flex horizontal="between">
                <Text variant="body-default-s" color="neutral-medium">Principal Amount</Text>
                <Text variant="body-default-s">{formatCurrency(loan.principal_amount)}</Text>
              </Flex>
              <Flex horizontal="between">
                <Text variant="body-default-s" color="neutral-medium">Total Amount</Text>
                <Text variant="body-default-s">{formatCurrency(loan.total_amount)}</Text>
              </Flex>
              <Flex horizontal="between">
                <Text variant="body-default-s" color="neutral-medium">Amount Paid</Text>
                <Text variant="body-default-s" color="success-medium">
                  {formatCurrency(loan.amount_paid)}
                </Text>
              </Flex>
              <Flex horizontal="between">
                <Text variant="body-default-s" color="neutral-medium">Balance Remaining</Text>
                <Text variant="heading-strong-s" color={loan.balance_remaining > 0 ? "danger-medium" : "success-medium"}>
                  {formatCurrency(loan.balance_remaining)}
                </Text>
              </Flex>
              {loan.next_payment_date && (
                <Flex horizontal="between">
                  <Text variant="body-default-s" color="neutral-medium">Next Payment Due</Text>
                  <Text 
                    variant="body-default-s" 
                    color={isOverdue(loan) ? "danger-medium" : "neutral"}
                  >
                    {formatDate(loan.next_payment_date)}
                    {isOverdue(loan) && ` (${getDaysOverdue(loan)} days overdue)`}
                  </Text>
                </Flex>
              )}
            </Flex>
          </Flex>
        </Card>

        {/* Quick Actions */}
        <Card padding="xl">
          <Flex direction="column" gap="l">
            <Heading variant="heading-strong-m">Quick Actions</Heading>
            <Flex direction="column" gap="s">
              <Button 
                variant="secondary" 
                size="s" 
                onClick={() => setIsAddingFee(true)}
                fillWidth
              >
                Add Fee/Charge
              </Button>
              <Button 
                variant="secondary" 
                size="s" 
                onClick={() => setIsMarkingPayment(true)}
                fillWidth
              >
                Mark Payment Status
              </Button>
              <Button 
                variant="secondary" 
                size="s" 
                onClick={() => setIsAddingNote(true)}
                fillWidth
              >
                Add Admin Note
              </Button>
              <Button 
                variant="tertiary" 
                size="s" 
                href={`/admin/loans/payments?loan_id=${loan.id}`}
                fillWidth
              >
                Record Payment
              </Button>
            </Flex>
          </Flex>
        </Card>
      </Grid>

      {/* Overdue Alert */}
      {isOverdue(loan) && (
        <Card padding="l" background="danger-alpha-weak">
          <Flex gap="m" vertical="center">
            <Icon name="alert" color="danger-medium" />
            <Flex direction="column" gap="xs">
              <Text variant="body-strong-m" color="danger-medium">
                Payment Overdue
              </Text>
              <Text variant="body-default-s" color="danger-medium">
                This loan is {getDaysOverdue(loan)} days overdue. Next payment was due on {formatDate(loan.next_payment_date!)}.
              </Text>
            </Flex>
          </Flex>
        </Card>
      )}

      {/* Payment History */}
      <Card padding="xl">
        <Flex direction="column" gap="l">
          <Heading variant="heading-strong-m">Payment History</Heading>
          {payments.length > 0 ? (
            <Flex direction="column" gap="m">
              {payments.map((payment) => (
                <Card key={payment.id} padding="m" background="neutral-alpha-weak">
                  <Flex horizontal="between" vertical="center">
                    <Flex direction="column" gap="xs">
                      <Text variant="body-strong-s">
                        {formatCurrency(payment.payment_amount)}
                      </Text>
                      <Text variant="body-default-xs" color="neutral-medium">
                        {formatDate(payment.payment_date)} • {payment.payment_method}
                      </Text>
                      {payment.notes && (
                        <Text variant="body-default-xs" color="neutral-medium">
                          {payment.notes}
                        </Text>
                      )}
                    </Flex>
                    <Badge background="success-alpha-weak" color="success-medium">
                      Completed
                    </Badge>
                  </Flex>
                </Card>
              ))}
            </Flex>
          ) : (
            <Text variant="body-default-m" color="neutral-medium">
              No payments recorded yet.
            </Text>
          )}
        </Flex>
      </Card>

      {/* Admin Notes */}
      <Card padding="xl">
        <Flex direction="column" gap="l">
          <Flex horizontal="between" vertical="center">
            <Heading variant="heading-strong-m">Admin Notes</Heading>
            <Button variant="tertiary" size="s" onClick={() => setIsAddingNote(true)}>
              Add Note
            </Button>
          </Flex>
          {adminNotes.length > 0 ? (
            <Flex direction="column" gap="m">
              {adminNotes.map((note) => (
                <Card key={note.id} padding="m" background="neutral-alpha-weak">
                  <Flex direction="column" gap="xs">
                    <Flex horizontal="between" vertical="center">
                      <Badge 
                        background={note.note_type === 'modification' ? 'warning-alpha-weak' : 'info-alpha-weak'}
                        color={note.note_type === 'modification' ? 'warning-medium' : 'info-medium'}
                      >
                        {note.note_type.replace('_', ' ')}
                      </Badge>
                      <Text variant="body-default-xs" color="neutral-medium">
                        {formatDate(note.created_at)}
                      </Text>
                    </Flex>
                    <Text variant="body-default-s">{note.note_text}</Text>
                  </Flex>
                </Card>
              ))}
            </Flex>
          ) : (
            <Text variant="body-default-m" color="neutral-medium">
              No admin notes yet.
            </Text>
          )}
        </Flex>
      </Card>

      {/* Modals */}
      
      {/* Add Fee Modal */}
      {isAddingFee && (
        <Card 
          padding="xl" 
          style={{ 
            position: 'fixed', 
            top: '50%', 
            left: '50%', 
            transform: 'translate(-50%, -50%)', 
            zIndex: 1000, 
            minWidth: '400px',
            maxWidth: '500px',
            border: '1px solid var(--neutral-border-medium)',
            boxShadow: '0 8px 32px rgba(0, 0, 0, 0.12)'
          }}
        >
          <Flex direction="column" gap="l">
            <Heading variant="heading-strong-m" style={{ textAlign: 'center' }}>
              Add Fee/Charge
            </Heading>
            <Input
              id="fee-amount"
              label="Amount ($)"
              value={feeData.amount}
              onChange={(e) => setFeeData({...feeData, amount: e.target.value})}
              type="number"
              step="0.01"
              placeholder="0.00"
              style={{ textAlign: 'center' }}
            />
            <Text variant="body-default-s" color="neutral-medium">Fee Type</Text>
            <select 
              value={feeData.type} 
              onChange={(e) => setFeeData({...feeData, type: e.target.value})}
              style={{
                padding: '0.75rem',
                border: '1px solid var(--neutral-border-medium)',
                borderRadius: 'var(--radius-s)',
                background: 'var(--neutral-background-weak)',
                color: 'var(--neutral-text-strong)',
                width: '100%',
                textAlign: 'center',
                appearance: 'none',
                cursor: 'pointer',
                backgroundImage: `url("data:image/svg+xml;charset=UTF-8,%3csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3e%3cpolyline points='6,9 12,15 18,9'%3e%3c/polyline%3e%3c/svg%3e")`,
                backgroundPosition: 'right 0.5rem center',
                backgroundRepeat: 'no-repeat',
                backgroundSize: '1.5em 1.5em',
                paddingRight: '2.5rem'
              }}
            >
              <option value="late_fee">Late Fee</option>
              <option value="processing_fee">Processing Fee</option>
              <option value="penalty">Penalty</option>
              <option value="other">Other</option>
            </select>
            <Textarea
              id="fee-description"
              label="Description"
              value={feeData.description}
              onChange={(e) => setFeeData({...feeData, description: e.target.value})}
              rows={3}
              placeholder="Describe the fee or charge..."
              style={{ textAlign: 'center' }}
            />
            <Flex gap="m" style={{ marginTop: '16px' }}>
              <Button variant="primary" onClick={handleAddFee} fillWidth>
                Add Fee
              </Button>
              <Button variant="tertiary" onClick={() => setIsAddingFee(false)} fillWidth>
                Cancel
              </Button>
            </Flex>
          </Flex>
        </Card>
      )}

      {/* Mark Payment Status Modal */}
      {isMarkingPayment && (
        <Card 
          padding="xl" 
          style={{ 
            position: 'fixed', 
            top: '50%', 
            left: '50%', 
            transform: 'translate(-50%, -50%)', 
            zIndex: 1000, 
            minWidth: '400px',
            maxWidth: '500px',
            border: '1px solid var(--neutral-border-medium)',
            boxShadow: '0 8px 32px rgba(0, 0, 0, 0.12)'
          }}
        >
          <Flex direction="column" gap="l">
            <Heading variant="heading-strong-m" style={{ textAlign: 'center' }}>
              Mark Payment Status
            </Heading>
            <Text variant="body-default-s" color="neutral-medium">Payment Status</Text>
            <select 
              value={paymentMarkData.status} 
              onChange={(e) => setPaymentMarkData({...paymentMarkData, status: e.target.value})}
              style={{
                padding: '0.75rem',
                border: '1px solid var(--neutral-border-medium)',
                borderRadius: 'var(--radius-s)',
                background: 'var(--neutral-background-weak)',
                color: 'var(--neutral-text-strong)',
                width: '100%',
                textAlign: 'center',
                appearance: 'none',
                cursor: 'pointer',
                backgroundImage: `url("data:image/svg+xml;charset=UTF-8,%3csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3e%3cpolyline points='6,9 12,15 18,9'%3e%3c/polyline%3e%3c/svg%3e")`,
                backgroundPosition: 'right 0.5rem center',
                backgroundRepeat: 'no-repeat',
                backgroundSize: '1.5em 1.5em',
                paddingRight: '2.5rem'
              }}
            >
              <option value="missed">Missed Payment</option>
              <option value="partial">Partial Payment</option>
              <option value="late">Late Payment</option>
              <option value="on_time">On Time</option>
            </select>
            <Input
              id="days-overdue"
              label="Days Overdue"
              value={paymentMarkData.days_overdue}
              onChange={(e) => setPaymentMarkData({...paymentMarkData, days_overdue: e.target.value})}
              type="number"
              placeholder="0"
              style={{ textAlign: 'center' }}
            />
            <Textarea
              id="payment-notes"
              label="Notes"
              value={paymentMarkData.notes}
              onChange={(e) => setPaymentMarkData({...paymentMarkData, notes: e.target.value})}
              rows={3}
              placeholder="Add notes about this payment status..."
              style={{ textAlign: 'center' }}
            />
            <Flex gap="m" style={{ marginTop: '16px' }}>
              <Button variant="primary" onClick={handleMarkPaymentStatus} fillWidth>
                Update Status
              </Button>
              <Button variant="tertiary" onClick={() => setIsMarkingPayment(false)} fillWidth>
                Cancel
              </Button>
            </Flex>
          </Flex>
        </Card>
      )}

      {/* Add Note Modal */}
      {isAddingNote && (
        <Card 
          padding="xl" 
          style={{ 
            position: 'fixed', 
            top: '50%', 
            left: '50%', 
            transform: 'translate(-50%, -50%)', 
            zIndex: 1000, 
            minWidth: '400px',
            maxWidth: '500px',
            border: '1px solid var(--neutral-border-medium)',
            boxShadow: '0 8px 32px rgba(0, 0, 0, 0.12)'
          }}
        >
          <Flex direction="column" gap="l">
            <Heading variant="heading-strong-m" style={{ textAlign: 'center' }}>
              Add Admin Note
            </Heading>
            <Text variant="body-default-s" color="neutral-medium">Note Type</Text>
            <select 
              value={noteData.note_type} 
              onChange={(e) => setNoteData({...noteData, note_type: e.target.value})}
              style={{
                padding: '0.75rem',
                border: '1px solid var(--neutral-border-medium)',
                borderRadius: 'var(--radius-s)',
                background: 'var(--neutral-background-weak)',
                color: 'var(--neutral-text-strong)',
                width: '100%',
                textAlign: 'center',
                appearance: 'none',
                cursor: 'pointer',
                backgroundImage: `url("data:image/svg+xml;charset=UTF-8,%3csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3e%3cpolyline points='6,9 12,15 18,9'%3e%3c/polyline%3e%3c/svg%3e")`,
                backgroundPosition: 'right 0.5rem center',
                backgroundRepeat: 'no-repeat',
                backgroundSize: '1.5em 1.5em',
                paddingRight: '2.5rem'
              }}
            >
              <option value="general">General</option>
              <option value="payment">Payment</option>
              <option value="contact">Contact</option>
              <option value="collection">Collection</option>
              <option value="modification">Modification</option>
            </select>
            <Textarea
              id="note-text"
              label="Note"
              value={noteData.note_text}
              onChange={(e) => setNoteData({...noteData, note_text: e.target.value})}
              rows={4}
              placeholder="Enter your admin note here..."
              style={{ textAlign: 'center' }}
            />
            <Flex gap="m" style={{ marginTop: '16px' }}>
              <Button variant="primary" onClick={handleAddNote} fillWidth>
                Add Note
              </Button>
              <Button variant="tertiary" onClick={() => setIsAddingNote(false)} fillWidth>
                Cancel
              </Button>
            </Flex>
          </Flex>
        </Card>
      )}

      {/* Modal Backdrop */}
      {(isAddingFee || isMarkingPayment || isAddingNote) && (
        <div 
          style={{ 
            position: 'fixed', 
            top: 0, 
            left: 0, 
            right: 0, 
            bottom: 0, 
            backgroundColor: 'rgba(0, 0, 0, 0.6)', 
            zIndex: 999,
            backdropFilter: 'blur(4px)',
            transition: 'all 0.2s ease'
          }}
          onClick={() => {
            setIsAddingFee(false);
            setIsMarkingPayment(false);
            setIsAddingNote(false);
          }}
        />
      )}
    </Flex>
  );
}
