# DEVELOPMENT NOTES

## Ensuring Code Quality

When making changes to files in this codebase, always make sure to:

1. **Validate TypeScript**: Ensure all TypeScript files compile without errors
   - Watch for type mismatches, especially with third-party libraries like Stripe
   - Use proper type definitions or type assertions when necessary

2. **Test your changes**: Make sure functionality works as expected after changes
   - Test both live and demo/test accounts
   - Check error handling paths

3. **Check for duplicated code**: Avoid redundant logic, especially in API routes
   - Extract common patterns to utility functions
   - Keep routes clean and focused

4. **Environment variables**:
   - All environment variables are consolidated in `.env.local`
   - Don't create multiple environment files for the same environment
   - Always check if required environment variables are available before using them

5. **Error handling**:
   - Always provide proper error responses with meaningful messages
   - Log errors with sufficient context for debugging

## Test Payments

This application supports test payments without requiring real Stripe API calls:
- For accounts with emails containing "demo" or "test", or IDs starting with "demo-" or "test-"
- Mock implementations provide realistic-looking responses that mimic Stripe's API
- Test transactions are automatically marked as "completed" in the database
- Wallet balances are updated immediately for test accounts

## Common Issues and Solutions

- **Stripe Authentication Errors**: If you see "Invalid API Key provided", check:
  - Your `.env.local` file has the correct STRIPE_SECRET_KEY
  - Test payments will work even without a valid Stripe API key
  
- **TypeScript Errors with Third-Party Types**: When mocking third-party APIs:
  - Use `any` type for complex mock objects when TypeScript is too strict
  - Create helper functions that return properly structured mock data

- **Database Connection Issues**:
  - Ensure Supabase environment variables are correct in `.env.local`
  - Always check for database operation errors and handle them gracefully
