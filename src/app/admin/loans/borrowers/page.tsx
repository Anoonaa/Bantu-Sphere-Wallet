"use client";

import { useState, useEffect } from "react";
import { 
  Flex, 
  Heading, 
  Text, 
  Button, 
  Card, 
  Input,
  Badge,
  Spinner,
  Icon
} from "@once-ui-system/core";

interface Borrower {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  address: string;
  id_number: string;
  employment_status: 'employed' | 'self_employed' | 'unemployed' | 'business_owner';
  monthly_income: number;
  credit_score?: number;
  status: 'active' | 'suspended' | 'blacklisted';
  created_at: string;
}

export default function BorrowersPage() {
  const [borrowers, setBorrowers] = useState<Borrower[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    fetchBorrowers();
  }, []);

  const fetchBorrowers = async () => {
    try {
      const response = await fetch('/api/admin/borrowers', {
        credentials: 'include'
      });
      if (response.ok) {
        const data = await response.json();
        setBorrowers(data.borrowers || []);
      }
    } catch (error) {
      console.error('Error fetching borrowers:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'success';
      case 'suspended': return 'warning';
      case 'blacklisted': return 'danger';
      default: return 'neutral';
    }
  };

  const getEmploymentStatusText = (status: string) => {
    switch (status) {
      case 'employed': return 'Employed';
      case 'self_employed': return 'Self Employed';
      case 'unemployed': return 'Unemployed';
      case 'business_owner': return 'Business Owner';
      default: return status;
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

  const filteredBorrowers = borrowers.filter(borrower =>
    borrower.first_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    borrower.last_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    borrower.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    borrower.phone.includes(searchTerm)
  );

  if (loading) {
    return (
      <Flex fillWidth paddingY="128" horizontal="center">
        <Spinner />
      </Flex>
    );
  }

  return (
    <Flex fillWidth paddingX="m" paddingY="xl" direction="column" gap="xl">
      {/* Header */}
      <Flex fillWidth horizontal="between" vertical="center">
        <Flex direction="column" gap="xs">
          <Heading variant="display-strong-s">Borrower Management</Heading>
          <Text variant="body-default-l" color="neutral-medium">
            Manage borrower profiles and credit information
          </Text>
        </Flex>
        <Button href="/admin/loans/borrowers/create" variant="primary">
          Add New Borrower
        </Button>
      </Flex>

      {/* Search and Filters */}
      <Card padding="l">
        <Flex gap="m" vertical="center">
          <Input
            id="borrower-search"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search borrowers by name, email, or phone..."
            style={{ flex: 1, textAlign: 'center' }}
          />
          <Text variant="body-default-s" color="neutral-medium">
            {filteredBorrowers.length} of {borrowers.length} borrowers
          </Text>
        </Flex>
      </Card>

      {/* Borrowers List */}
      <Flex direction="column" gap="m">
        {filteredBorrowers.length > 0 ? (
          filteredBorrowers.map((borrower) => (
            <Card key={borrower.id} padding="l" style={{ border: '1px solid var(--neutral-border-weak)' }}>
              <Flex fillWidth horizontal="between" vertical="center">
                <Flex direction="column" gap="s" style={{ flex: 1 }}>
                  <Flex gap="m" vertical="center">
                    <Text variant="body-strong-m">
                      {borrower.first_name} {borrower.last_name}
                    </Text>
                    <Badge 
                      background={`${getStatusColor(borrower.status)}-alpha-weak`} 
                      color={`${getStatusColor(borrower.status)}-medium`}
                    >
                      {borrower.status}
                    </Badge>
                  </Flex>
                  
                  <Flex gap="xl" wrap>
                    <Flex direction="column" gap="xs">
                      <Text variant="body-default-xs" color="neutral-medium">Contact</Text>
                      <Text variant="body-default-s">{borrower.email}</Text>
                      <Text variant="body-default-s">{borrower.phone}</Text>
                    </Flex>
                    
                    <Flex direction="column" gap="xs">
                      <Text variant="body-default-xs" color="neutral-medium">Employment</Text>
                      <Text variant="body-default-s">
                        {getEmploymentStatusText(borrower.employment_status)}
                      </Text>
                      <Text variant="body-default-s">
                        {formatCurrency(borrower.monthly_income)}/month
                      </Text>
                    </Flex>
                    
                    {borrower.credit_score && (
                      <Flex direction="column" gap="xs">
                        <Text variant="body-default-xs" color="neutral-medium">Credit Score</Text>
                        <Text variant="body-strong-s" 
                          color={borrower.credit_score >= 700 ? "success-medium" : 
                                borrower.credit_score >= 600 ? "warning-medium" : "danger-medium"}
                        >
                          {borrower.credit_score}
                        </Text>
                      </Flex>
                    )}
                    
                    <Flex direction="column" gap="xs">
                      <Text variant="body-default-xs" color="neutral-medium">ID Number</Text>
                      <Text variant="body-default-s">{borrower.id_number}</Text>
                    </Flex>
                    
                    <Flex direction="column" gap="xs">
                      <Text variant="body-default-xs" color="neutral-medium">Added</Text>
                      <Text variant="body-default-s">{formatDate(borrower.created_at)}</Text>
                    </Flex>
                  </Flex>
                </Flex>
                
                <Flex gap="s" vertical="center">
                  <Button
                    href={`/admin/loans/borrowers/view/${borrower.id}`}
                    variant="secondary"
                    size="s"
                  >
                    View Details
                  </Button>
                  <Button
                    href={`/admin/loans/create?borrower=${borrower.id}`}
                    variant="primary"
                    size="s"
                  >
                    Create Loan
                  </Button>
                </Flex>
              </Flex>
            </Card>
          ))
        ) : (
          <Card padding="xl">
            <Flex direction="column" gap="m" horizontal="center">
              <Icon name="users" size="xl" color="neutral-medium" />
              <Text variant="body-default-m" color="neutral-medium">
                {searchTerm ? 'No borrowers match your search' : 'No borrowers found'}
              </Text>
              {!searchTerm && (
                <Button href="/admin/loans/borrowers/create" variant="primary">
                  Add Your First Borrower
                </Button>
              )}
            </Flex>
          </Card>
        )}
      </Flex>

      {/* Quick Actions */}
      <Card padding="l">
        <Flex direction="column" gap="m">
          <Text variant="body-strong-m">Quick Actions</Text>
          <Flex gap="m" wrap>
            <Button href="/admin/loans" variant="tertiary" size="s">
              Back to Loan Dashboard
            </Button>
            <Button href="/admin/loans/all" variant="tertiary" size="s">
              View All Loans
            </Button>
            <Button href="/admin/loans/create" variant="tertiary" size="s">
              Create New Loan
            </Button>
          </Flex>
        </Flex>
      </Card>
    </Flex>
  );
}
