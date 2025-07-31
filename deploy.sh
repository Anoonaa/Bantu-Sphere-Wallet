#!/bin/bash
cd "/mnt/c/Users/test/Documents/wallet"
echo "Adding final TypeScript fix..."
git add .
echo "Committing changes..."
git commit -m "Fix mobileColumns prop error in Posts.tsx

- Remove unsupported mobileColumns prop from Grid component
- All TypeScript errors now resolved for Vercel deployment
- Wallet functionality fully preserved"
echo "Pushing to GitHub..."
git push origin main
echo "Build fix deployed!"
