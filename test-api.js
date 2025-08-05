// Comprehensive API Testing Suite for Bantu Sphere Wallet
const fetch = require('node-fetch');

const BASE_URL = 'http://localhost:3000';
const TEST_USER = {
  email: 'test@example.com',
  password: 'password123',
  name: 'Test User'
};

const TEST_RECIPIENT = {
  email: 'recipient@example.com',
  name: 'Recipient User'
};

let authCookie = null;

// Utility functions
const log = (message, type = 'info') => {
  const colors = {
    info: '\x1b[36m',
    success: '\x1b[32m',
    error: '\x1b[31m',
    warning: '\x1b[33m',
    reset: '\x1b[0m'
  };
  console.log(`${colors[type]}${message}${colors.reset}`);
};

const makeRequest = async (endpoint, options = {}) => {
  const url = `${BASE_URL}${endpoint}`;
  const config = {
    headers: {
      'Content-Type': 'application/json',
      ...(authCookie && { 'Cookie': authCookie }),
      ...options.headers
    },
    ...options
  };
  
  try {
    const response = await fetch(url, config);
    const contentType = response.headers.get('content-type');
    
    let data;
    if (contentType && contentType.includes('application/json')) {
      data = await response.json();
    } else {
      data = await response.text();
    }
    
    return {
      status: response.status,
      data,
      headers: response.headers
    };
  } catch (error) {
    log(`Request failed: ${error.message}`, 'error');
    return { status: 0, data: null, error: error.message };
  }
};

// Test functions
const testRouteAccessibility = async () => {
  log('\n🌐 Testing Route Accessibility:', 'info');
  log('=================================');
  
  const routes = [
    { path: '/', name: 'Home page' },
    { path: '/login', name: 'Login page' },
    { path: '/signup', name: 'Signup page' },
    { path: '/dashboard', name: 'Dashboard page' },
    { path: '/send', name: 'Send page' },
    { path: '/receive', name: 'Receive page' },
    { path: '/history', name: 'History page' },
    { path: '/qr', name: 'QR page' },
    { path: '/pricing', name: 'Pricing page' },
    { path: '/investment', name: 'Investment page' },
    { path: '/currencies', name: 'Currencies page' },
    { path: '/analytics', name: 'Analytics page' },
    { path: '/savings', name: 'Savings page' },
    { path: '/security', name: 'Security page' }
  ];
  
  for (const route of routes) {
    const result = await makeRequest(route.path);
    if (result.status === 200) {
      log(`✅ ${route.name} - Accessible`, 'success');
    } else {
      log(`❌ ${route.name} - Status: ${result.status}`, 'error');
    }
  }
};

const testAuthentication = async () => {
  log('\n🔐 Testing Authentication Flow:', 'info');
  log('================================');
  
  // Test unauthenticated check-auth
  log('Testing unauthenticated access...');
  const unauthedResult = await makeRequest('/api/check-auth');
  if (unauthedResult.status === 401) {
    log('✅ Unauthenticated access properly blocked', 'success');
  } else {
    log('❌ Expected 401 for unauthenticated access', 'error');
  }
  
  // Test login
  log('Testing login...');
  const loginResult = await makeRequest('/api/login', {
    method: 'POST',
    body: JSON.stringify({
      email: TEST_USER.email,
      password: TEST_USER.password
    })
  });
  
  if (loginResult.status === 200) {
    log('✅ Login successful', 'success');
    
    // Extract cookie from Set-Cookie header
    const setCookieHeader = loginResult.headers.get('set-cookie');
    if (setCookieHeader) {
      authCookie = setCookieHeader.split(';')[0];
      log(`✅ Auth cookie received: ${authCookie.substring(0, 50)}...`, 'success');
    }
  } else {
    log(`❌ Login failed - Status: ${loginResult.status}`, 'error');
    log(`Response: ${JSON.stringify(loginResult.data)}`, 'error');
  }
  
  // Test authenticated check-auth
  if (authCookie) {
    log('Testing authenticated access...');
    const authedResult = await makeRequest('/api/check-auth');
    if (authedResult.status === 200) {
      log('✅ Authenticated access working', 'success');
    } else {
      log('❌ Authenticated access failed', 'error');
    }
  }
};

const testWalletOperations = async () => {
  log('\n💰 Testing Wallet Operations:', 'info');
  log('==============================');
  
  if (!authCookie) {
    log('❌ Cannot test wallet operations - no authentication', 'error');
    return;
  }
  
  // Test balance check
  log('Testing balance check...');
  const balanceResult = await makeRequest('/api/wallet/balance');
  if (balanceResult.status === 200) {
    log(`✅ Balance check successful: $${balanceResult.data.formattedBalance}`, 'success');
  } else {
    log('❌ Balance check failed', 'error');
  }
  
  // Test add funds
  log('Testing add funds...');
  const addFundsResult = await makeRequest('/api/wallet/add-funds', {
    method: 'POST',
    body: JSON.stringify({
      amount: 100,
      description: 'Test deposit'
    })
  });
  
  if (addFundsResult.status === 200) {
    log(`✅ Add funds successful: New balance $${addFundsResult.data.formattedBalance}`, 'success');
  } else {
    log('❌ Add funds failed', 'error');
    log(`Response: ${JSON.stringify(addFundsResult.data)}`, 'error');
  }
  
  // Test send money
  log('Testing send money...');
  const sendResult = await makeRequest('/api/wallet/send', {
    method: 'POST',
    body: JSON.stringify({
      recipientEmail: TEST_RECIPIENT.email,
      amount: 25,
      description: 'Test transfer'
    })
  });
  
  if (sendResult.status === 200) {
    log(`✅ Send money successful: New balance $${sendResult.data.formattedBalance}`, 'success');
  } else {
    log('❌ Send money failed', 'error');
    log(`Response: ${JSON.stringify(sendResult.data)}`, 'error');
  }
  
  // Test transaction history
  log('Testing transaction history...');
  const historyResult = await makeRequest('/api/wallet/history');
  if (historyResult.status === 200) {
    const transactions = historyResult.data.transactions || [];
    log(`✅ Transaction history retrieved: ${transactions.length} transactions`, 'success');
    
    if (transactions.length > 0) {
      log(`Latest transaction: ${transactions[0].description} - $${transactions[0].formattedAmount}`, 'info');
    }
  } else {
    log('❌ Transaction history failed', 'error');
  }
};

const testBankAccounts = async () => {
  log('\n🏦 Testing Bank Account Management:', 'info');
  log('===================================');
  
  if (!authCookie) {
    log('❌ Cannot test bank accounts - no authentication', 'error');
    return;
  }
  
  const bankAccountsResult = await makeRequest('/api/wallet/bank-accounts');
  if (bankAccountsResult.status === 200) {
    log('✅ Bank accounts endpoint working', 'success');
    log(`Bank accounts: ${JSON.stringify(bankAccountsResult.data)}`, 'info');
  } else {
    log('❌ Bank accounts failed', 'error');
  }
};

const testQRPayments = async () => {
  log('\n📱 Testing QR Payment System:', 'info');
  log('==============================');
  
  if (!authCookie) {
    log('❌ Cannot test QR payments - no authentication', 'error');
    return;
  }
  
  const qrPaymentsResult = await makeRequest('/api/wallet/qr-payments');
  if (qrPaymentsResult.status === 200) {
    log('✅ QR payments endpoint working', 'success');
  } else {
    log('❌ QR payments failed', 'error');
  }
};

// Main test runner
const runTests = async () => {
  log('🧪 Starting Bantu Sphere Wallet API Testing Suite', 'info');
  log('==================================================');
  
  try {
    await testRouteAccessibility();
    await testAuthentication();
    await testWalletOperations();
    await testBankAccounts();
    await testQRPayments();
    
    log('\n🎉 Test Suite Completed!', 'success');
    log('==============================');
    
    if (authCookie) {
      log('✅ Authentication flow working', 'success');
      log('✅ Wallet operations accessible', 'success');
    } else {
      log('❌ Authentication issues detected', 'error');
    }
    
  } catch (error) {
    log(`❌ Test suite failed: ${error.message}`, 'error');
  }
};

// Check if server is running before starting tests
const checkServer = async () => {
  log('🔍 Checking if development server is running...', 'info');
  const result = await makeRequest('/');
  
  if (result.status === 200) {
    log('✅ Development server is running', 'success');
    await runTests();
  } else {
    log('❌ Development server is not running', 'error');
    log('Please start the server with: npm run dev', 'warning');
    log('Then run this test again: node test-api.js', 'warning');
  }
};

// Check if we have the required dependencies
try {
  require('node-fetch');
  checkServer();
} catch (error) {
  log('❌ Missing node-fetch dependency', 'error');
  log('Please install it with: npm install node-fetch', 'warning');
}
