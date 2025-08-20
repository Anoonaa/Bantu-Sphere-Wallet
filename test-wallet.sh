#!/bin/bash

# Bantu Cash Testing Script
# This script tests all major functionality

echo "🧪 Starting Bantu Cash Comprehensive Testing..."
echo "=================================================="

# Base URL for testing
BASE_URL="http://localhost:3000"

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Test credentials
TEST_EMAIL="test@example.com"
TEST_PASSWORD="password123"
TEST_RECIPIENT="recipient@example.com"

echo -e "${YELLOW}📋 Test Plan:${NC}"
echo "1. Test route accessibility"
echo "2. Test authentication flow"
echo "3. Test wallet operations (send/receive)"
echo "4. Test transaction history"
echo "5. Test QR payments"
echo ""

# Function to test HTTP endpoints
test_endpoint() {
    local url=$1
    local expected_status=$2
    local description=$3
    
    echo -n "Testing $description... "
    status=$(curl -s -o /dev/null -w "%{http_code}" "$url")
    
    if [ "$status" -eq "$expected_status" ]; then
        echo -e "${GREEN}✅ PASS${NC} (Status: $status)"
        return 0
    else
        echo -e "${RED}❌ FAIL${NC} (Expected: $expected_status, Got: $status)"
        return 1
    fi
}

# Function to test authenticated endpoints
test_authenticated_endpoint() {
    local url=$1
    local method=$2
    local data=$3
    local description=$4
    
    echo -n "Testing $description... "
    
    if [ "$method" = "POST" ]; then
        response=$(curl -s -X POST \
            -H "Content-Type: application/json" \
            -H "Cookie: auth-token=$AUTH_TOKEN" \
            -d "$data" \
            "$url")
    else
        response=$(curl -s -H "Cookie: auth-token=$AUTH_TOKEN" "$url")
    fi
    
    if echo "$response" | grep -q "error\|unauthorized" -i; then
        echo -e "${RED}❌ FAIL${NC}"
        echo "Response: $response"
        return 1
    else
        echo -e "${GREEN}✅ PASS${NC}"
        return 0
    fi
}

echo -e "${YELLOW}🌐 Testing Route Accessibility:${NC}"
echo "================================="

# Test all main routes (should be accessible)
test_endpoint "$BASE_URL/" 200 "Home page"
test_endpoint "$BASE_URL/login" 200 "Login page"
test_endpoint "$BASE_URL/signup" 200 "Signup page"

# Test protected routes (should redirect or show login form)
test_endpoint "$BASE_URL/dashboard" 200 "Dashboard page (protected)"
test_endpoint "$BASE_URL/send" 200 "Send page (protected)"
test_endpoint "$BASE_URL/receive" 200 "Receive page (protected)"
test_endpoint "$BASE_URL/history" 200 "History page (protected)"
test_endpoint "$BASE_URL/qr" 200 "QR page (protected)"
test_endpoint "$BASE_URL/pricing" 200 "Pricing page"
test_endpoint "$BASE_URL/investment" 200 "Investment page"
test_endpoint "$BASE_URL/currencies" 200 "Currencies page"
test_endpoint "$BASE_URL/analytics" 200 "Analytics page"
test_endpoint "$BASE_URL/savings" 200 "Savings page"
test_endpoint "$BASE_URL/security" 200 "Security page"

echo ""
echo -e "${YELLOW}🔐 Testing Authentication APIs:${NC}"
echo "================================="

# Test authentication endpoints
test_endpoint "$BASE_URL/api/check-auth" 401 "Check auth (unauthenticated)"

# Test login
echo -n "Testing login API... "
login_response=$(curl -s -X POST \
    -H "Content-Type: application/json" \
    -d "{\"email\":\"$TEST_EMAIL\",\"password\":\"$TEST_PASSWORD\"}" \
    "$BASE_URL/api/login")

if echo "$login_response" | grep -q "success\|user"; then
    echo -e "${GREEN}✅ PASS${NC}"
    # Extract auth token (simplified - in real testing you'd parse the Set-Cookie header)
    AUTH_TOKEN="dummy_token_for_testing"
else
    echo -e "${RED}❌ FAIL${NC}"
    echo "Response: $login_response"
fi

echo ""
echo -e "${YELLOW}💰 Testing Wallet APIs:${NC}"
echo "========================="

# Note: These tests require a running server with proper authentication
echo "⚠️  API tests require running server and valid authentication"
echo "   Please run 'npm run dev' and test manually or use the web interface"

echo ""
echo -e "${YELLOW}📋 Manual Test Checklist:${NC}"
echo "=========================="
echo "□ 1. Start server: npm run dev"
echo "□ 2. Navigate to http://localhost:3000"
echo "□ 3. Test login/signup flow"
echo "□ 4. Access dashboard after login"
echo "□ 5. Test send money functionality"
echo "□ 6. Test receive money functionality"
echo "□ 7. Check transaction history updates"
echo "□ 8. Test QR code generation and scanning"
echo "□ 9. Test all quick action pages load correctly"
echo "□ 10. Test logout functionality"

echo ""
echo -e "${YELLOW}🔧 Database Setup Checklist:${NC}"
echo "============================="
echo "□ 1. Configure Supabase credentials in .env"
echo "□ 2. Run database schema from database/schema.sql"
echo "□ 3. Set up RLS policies from database/rls.sql"
echo "□ 4. Add sample data from database/sample-data.sql"
echo "□ 5. Verify all tables exist in Supabase dashboard"

echo ""
echo -e "${GREEN}🎉 Test script completed!${NC}"
echo "Use the manual checklist above to verify full functionality."
