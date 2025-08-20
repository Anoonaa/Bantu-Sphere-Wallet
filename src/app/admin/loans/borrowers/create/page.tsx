"use client";

import { useState } from "react";
import { 
  Flex, 
  Heading, 
  Text, 
  Button, 
  Card,                 <Input
                  id="idNumber"
                  label="ID Number"
                  value={idNumber}
                  onChange={(e) => setIdNumber(e.target.value)}
                  placeholder="Enter ID number"
                  required
                  style={{ textAlign: 'center' }}
                />t,
  Select,
  Textarea
} from "@once-ui-system/core";
import { useRouter } from "next/navigation";

export default function CreateBorrowerPage() {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);

  // Form state
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [idNumber, setIdNumber] = useState("");
  const [employmentStatus, setEmploymentStatus] = useState("employed");
  const [monthlyIncome, setMonthlyIncome] = useState("");
  const [creditScore, setCreditScore] = useState("");
  const [defaultInterestRate, setDefaultInterestRate] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!firstName || !lastName || !email || !phone || !address || !idNumber) {
      alert('Please fill in all required fields');
      return;
    }

    setSubmitting(true);

    try {
      const response = await fetch('/api/admin/borrowers', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({
          first_name: firstName,
          last_name: lastName,
          email,
          phone,
          address,
          id_number: idNumber,
          employment_status: employmentStatus,
          monthly_income: parseFloat(monthlyIncome) || 0,
          credit_score: creditScore ? parseInt(creditScore) : undefined,
          default_interest_rate: defaultInterestRate ? parseFloat(defaultInterestRate) : undefined
        }),
      });

      if (response.ok) {
        const data = await response.json();
        router.push(`/admin/loans/borrowers/view/${data.borrower.id}`);
      } else {
        const error = await response.json();
        alert(`Error creating borrower: ${error.message}`);
      }
    } catch (error) {
      console.error('Error creating borrower:', error);
      alert('Error creating borrower. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Flex fillWidth paddingX="m" paddingY="xl" direction="column" gap="xl" style={{ maxWidth: '600px' }}>
      {/* Header */}
      <Flex direction="column" gap="xs">
        <Heading variant="display-strong-s">Add New Borrower</Heading>
        <Text variant="body-default-l" color="neutral-medium">
          Create a borrower profile for loan management
        </Text>
      </Flex>

      <form onSubmit={handleSubmit}>
        <Flex direction="column" gap="xl">
          {/* Personal Information */}
          <Card padding="xl">
            <Flex direction="column" gap="l">
              <Heading variant="heading-strong-m">Personal Information</Heading>
              
              <Flex direction="column" gap="m">
                <Flex gap="m">
                  <Input
                    id="firstName"
                    label="First Name"
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    placeholder="Enter first name"
                    required
                    style={{ flex: 1, textAlign: 'center' }}
                  />
                  <Input
                    id="lastName"
                    label="Last Name"
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    placeholder="Enter last name"
                    required
                    style={{ flex: 1, textAlign: 'center' }}
                  />
                </Flex>

                <Input
                  id="idNumber"
                  label="ID Number"
                  value={idNumber}
                  onChange={(e) => setIdNumber(e.target.value)}
                  placeholder="Enter national ID or passport number"
                  required
                  style={{ textAlign: 'center' }}
                />

                <Textarea
                  id="address"
                  label="Address"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Enter full residential address"
                  rows={3}
                  required
                  style={{ textAlign: 'center' }}
                />
              </Flex>
            </Flex>
          </Card>

          {/* Contact Information */}
          <Card padding="xl">
            <Flex direction="column" gap="l">
              <Heading variant="heading-strong-m">Contact Information</Heading>
              
              <Flex direction="column" gap="m">
                <Input
                  id="email"
                  label="Email Address"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  type="email"
                  placeholder="Enter email address"
                  required
                  style={{ textAlign: 'center' }}
                />

                <Input
                  id="phone"
                  label="Phone Number"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  type="tel"
                  placeholder="Enter phone number"
                  required
                  style={{ textAlign: 'center' }}
                />
              </Flex>
            </Flex>
          </Card>

          {/* Employment & Financial Information */}
          <Card padding="xl">
            <Flex direction="column" gap="l">
              <Heading variant="heading-strong-m">Employment & Financial Information</Heading>
              
              <Flex direction="column" gap="m">
                <Select
                  id="employment-status-select"
                  label="Employment Status"
                  value={employmentStatus}
                  onChange={(e) => setEmploymentStatus(e.target.value)}
                  options={[
                    { value: "employed", label: "Employed" },
                    { value: "self_employed", label: "Self Employed" },
                    { value: "business_owner", label: "Business Owner" },
                    { value: "unemployed", label: "Unemployed" }
                  ]}
                >
                  <option value="employed">Employed</option>
                  <option value="self_employed">Self Employed</option>
                  <option value="business_owner">Business Owner</option>
                  <option value="unemployed">Unemployed</option>
                </Select>

                <Input
                  id="monthlyIncome"
                  label="Monthly Income ($)"
                  value={monthlyIncome}
                  onChange={(e) => setMonthlyIncome(e.target.value)}
                  type="number"
                  step="0.01"
                  min="0"
                  placeholder="0.00"
                  style={{ textAlign: 'center' }}
                />

                <Input
                  id="creditScore"
                  label="Credit Score (Optional)"
                  value={creditScore}
                  onChange={(e) => setCreditScore(e.target.value)}
                  type="number"
                  min="300"
                  max="850"
                  placeholder="e.g., 700"
                  style={{ textAlign: 'center' }}
                />

                <Input
                  id="defaultInterestRate"
                  label="Default Interest Rate (%) (Optional)"
                  value={defaultInterestRate}
                  onChange={(e) => setDefaultInterestRate(e.target.value)}
                  type="number"
                  step="0.1"
                  min="0"
                  max="100"
                  placeholder="e.g., 30.0"
                  style={{ textAlign: 'center' }}
                />
              </Flex>
            </Flex>
          </Card>

          {/* Actions */}
          <Flex gap="m" horizontal="end">
            <Button
              onClick={() => router.back()}
              variant="secondary"
              disabled={submitting}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              loading={submitting}
              disabled={!firstName || !lastName || !email || !phone || !address || !idNumber}
            >
              Create Borrower
            </Button>
          </Flex>
        </Flex>
      </form>
    </Flex>
  );
}
