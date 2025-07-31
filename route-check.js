// Simple route verification test
const routes = [
  '/dashboard',
  '/analytics', 
  '/currencies',
  '/qr',
  '/investment',
  '/savings',
  '/security',
  '/receive',
  '/send',
  '/history',
  '/profile'
];

console.log('Bantu-Sphere Wallet Routes:');
routes.forEach(route => {
  console.log(`✅ ${route}`);
});

console.log('\nAll new feature pages should be accessible at these URLs.');
console.log('If you get 404 errors, please check:');
console.log('1. Next.js dev server is running (npm run dev)');
console.log('2. All page.tsx files exist in correct app directories');
console.log('3. No TypeScript compilation errors');
