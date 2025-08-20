// Simple test to check borrower creation functionality
const fetch = require('node-fetch');

async function testBorrowerCreation() {
  try {
    const response = await fetch('http://localhost:3001/api/admin/borrowers', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        first_name: 'Test',
        last_name: 'User',
        email: 'test.user@example.com',
        phone: '+254123456789',
        address: '123 Test Street, Nairobi',
        id_number: '12345678',
        employment_status: 'employed',
        monthly_income: 50000,
        credit_score: 700,
        default_interest_rate: 25
      }),
    });

    const data = await response.json();
    console.log('Response status:', response.status);
    console.log('Response data:', data);
    
    if (response.ok) {
      console.log('✅ Borrower created successfully!');
      console.log('Borrower ID:', data.borrower.id);
    } else {
      console.log('❌ Failed to create borrower');
      console.log('Error:', data.message);
    }
  } catch (error) {
    console.error('Error testing borrower creation:', error);
  }
}

// Also test getting all borrowers
async function testGetBorrowers() {
  try {
    const response = await fetch('http://localhost:3001/api/admin/borrowers');
    const data = await response.json();
    
    console.log('\n--- All Borrowers ---');
    console.log('Response status:', response.status);
    console.log('Number of borrowers:', data.borrowers?.length || 0);
    if (data.borrowers?.length > 0) {
      data.borrowers.forEach(borrower => {
        console.log(`- ${borrower.first_name} ${borrower.last_name} (${borrower.email})`);
      });
    }
  } catch (error) {
    console.error('Error getting borrowers:', error);
  }
}

console.log('Testing borrower creation...\n');
testGetBorrowers()
  .then(() => testBorrowerCreation())
  .then(() => testGetBorrowers());
