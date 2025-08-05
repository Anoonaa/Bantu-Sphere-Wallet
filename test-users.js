// Quick database verification script
const fetch = require('node-fetch');

const BASE_URL = 'http://localhost:3000';

async function testUserAccounts() {
  console.log('🔍 Testing User Accounts Setup...\n');
  
  const users = [
    { email: 'test@example.com', password: 'password123', name: 'Demo User' },
    { email: 'recipient@example.com', password: 'password123', name: 'Test User' }
  ];
  
  for (const user of users) {
    console.log(`\n--- Testing ${user.email} ---`);
    
    // Test login
    try {
      const loginResponse = await fetch(`${BASE_URL}/api/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: user.email,
          password: user.password
        })
      });
      
      if (loginResponse.ok) {
        console.log(`✅ ${user.email} login successful`);
        
        // Get auth cookie
        const setCookie = loginResponse.headers.get('set-cookie');
        const authCookie = setCookie ? setCookie.split(';')[0] : null;
        
        if (authCookie) {
          // Test balance
          const balanceResponse = await fetch(`${BASE_URL}/api/wallet/balance`, {
            headers: { 'Cookie': authCookie }
          });
          
          if (balanceResponse.ok) {
            const balanceData = await balanceResponse.json();
            console.log(`✅ ${user.email} balance: $${balanceData.formattedBalance}`);
          } else {
            console.log(`❌ ${user.email} balance check failed`);
          }
          
          // Test transaction history
          const historyResponse = await fetch(`${BASE_URL}/api/wallet/history`, {
            headers: { 'Cookie': authCookie }
          });
          
          if (historyResponse.ok) {
            const historyData = await historyResponse.json();
            const transactions = historyData.transactions || [];
            console.log(`✅ ${user.email} has ${transactions.length} transactions`);
            if (transactions.length > 0) {
              console.log(`   Latest: ${transactions[0].description} - ${transactions[0].formattedAmount}`);
            }
          } else {
            console.log(`❌ ${user.email} history check failed`);
          }
        }
      } else {
        console.log(`❌ ${user.email} login failed - Status: ${loginResponse.status}`);
        const errorData = await loginResponse.text();
        console.log(`   Error: ${errorData}`);
      }
    } catch (error) {
      console.log(`❌ ${user.email} test failed: ${error.message}`);
    }
  }
  
  console.log('\n🧪 Testing Transfer Between Accounts...\n');
  
  // Test transfer from test@example.com to recipient@example.com
  try {
    // Login as sender
    const senderLogin = await fetch(`${BASE_URL}/api/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'test@example.com',
        password: 'password123'
      })
    });
    
    if (senderLogin.ok) {
      const senderCookie = senderLogin.headers.get('set-cookie').split(';')[0];
      
      // Get initial balances
      const senderBalanceResponse = await fetch(`${BASE_URL}/api/wallet/balance`, {
        headers: { 'Cookie': senderCookie }
      });
      const senderBalance = await senderBalanceResponse.json();
      console.log(`Sender initial balance: $${senderBalance.formattedBalance}`);
      
      // Send money
      const transferResponse = await fetch(`${BASE_URL}/api/wallet/send`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Cookie': senderCookie
        },
        body: JSON.stringify({
          recipientEmail: 'recipient@example.com',
          amount: 10,
          description: 'Test transfer'
        })
      });
      
      if (transferResponse.ok) {
        const transferData = await transferResponse.json();
        console.log(`✅ Transfer successful!`);
        console.log(`   Sender new balance: $${transferData.formattedBalance}`);
        console.log(`   Recipient exists: ${transferData.recipientExists}`);
        console.log(`   Message: ${transferData.message}`);
        
        // Check recipient balance
        const recipientLogin = await fetch(`${BASE_URL}/api/login`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            email: 'recipient@example.com',
            password: 'password123'
          })
        });
        
        if (recipientLogin.ok) {
          const recipientCookie = recipientLogin.headers.get('set-cookie').split(';')[0];
          const recipientBalanceResponse = await fetch(`${BASE_URL}/api/wallet/balance`, {
            headers: { 'Cookie': recipientCookie }
          });
          
          if (recipientBalanceResponse.ok) {
            const recipientBalance = await recipientBalanceResponse.json();
            console.log(`   Recipient balance: $${recipientBalance.formattedBalance}`);
            
            // Check recipient transactions
            const recipientHistoryResponse = await fetch(`${BASE_URL}/api/wallet/history`, {
              headers: { 'Cookie': recipientCookie }
            });
            
            if (recipientHistoryResponse.ok) {
              const recipientHistory = await recipientHistoryResponse.json();
              const recentTransactions = recipientHistory.transactions.slice(0, 3);
              console.log(`   Recipient recent transactions:`);
              recentTransactions.forEach(tx => {
                console.log(`     ${tx.type}: ${tx.formattedAmount} - ${tx.description}`);
              });
            }
          }
        }
      } else {
        const errorData = await transferResponse.json();
        console.log(`❌ Transfer failed: ${errorData.message}`);
      }
    }
  } catch (error) {
    console.log(`❌ Transfer test failed: ${error.message}`);
  }
}

// Check if server is running
fetch(`${BASE_URL}/`)
  .then(response => {
    if (response.ok) {
      console.log('✅ Server is running, starting tests...\n');
      testUserAccounts();
    } else {
      console.log('❌ Server not responding');
    }
  })
  .catch(error => {
    console.log('❌ Server not running. Start with: npm run dev');
  });
