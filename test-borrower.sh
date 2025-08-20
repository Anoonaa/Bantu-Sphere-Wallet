#!/bin/bash
echo "=== Testing Borrower Creation ==="

echo "1. Getting existing borrowers:"
curl -s http://localhost:3001/api/admin/borrowers | jq '.borrowers | length' || echo "Failed to get borrowers"

echo ""
echo "2. Creating a new borrower:"
RESPONSE=$(curl -s -X POST http://localhost:3001/api/admin/borrowers \
  -H "Content-Type: application/json" \
  -d '{
    "first_name": "Alice",
    "last_name": "Johnson",
    "email": "alice.johnson@test.com",
    "phone": "+254123456789",
    "address": "456 Demo Street, Nairobi",
    "id_number": "ALICE123",
    "employment_status": "self_employed",
    "monthly_income": 75000,
    "credit_score": 720
  }')

echo "Response: $RESPONSE"

echo ""
echo "3. Getting borrowers after creation:"
curl -s http://localhost:3001/api/admin/borrowers | jq '.borrowers | length' || echo "Failed to get borrowers"

echo ""
echo "4. Listing all borrower names:"
curl -s http://localhost:3001/api/admin/borrowers | jq '.borrowers[].first_name + " " + .borrowers[].last_name' || echo "Failed to list names"
