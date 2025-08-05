// Test script to verify authentication flow
const fetch = require('node-fetch');

async function testLogin() {
  const baseUrl = 'http://localhost:3000';
  
  console.log('Testing login endpoint...');
  
  try {
    // Test login with test credentials
    const loginResponse = await fetch(`${baseUrl}/api/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email: 'test@example.com',
        password: 'password123'
      })
    });
    
    console.log('Login response status:', loginResponse.status);
    const loginData = await loginResponse.text();
    console.log('Login response:', loginData);
    
    // Extract cookies from login response
    const setCookieHeader = loginResponse.headers.get('set-cookie');
    console.log('Set-Cookie header:', setCookieHeader);
    
    if (setCookieHeader) {
      // Test auth check with the cookie
      const checkAuthResponse = await fetch(`${baseUrl}/api/check-auth`, {
        headers: {
          'Cookie': setCookieHeader.split(';')[0] // Use just the cookie part
        }
      });
      
      console.log('Check auth response status:', checkAuthResponse.status);
      const checkAuthData = await checkAuthResponse.text();
      console.log('Check auth response:', checkAuthData);
    }
    
  } catch (error) {
    console.error('Test error:', error);
  }
}

testLogin();
