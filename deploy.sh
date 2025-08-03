#!/bin/bash
cd "/mnt/c/Users/test/Documents/wallet"
echo "Adding UI centering improvements..."
git add .
echo "Committing changes..."
git commit -m "Perfect wallet UI with centered layouts

✨ Design Improvements:
- Center main headline 'Your Money, Simplified. Welcome to Bantu-Sphere.'
- Center hero section text and elements on homepage
- Center 'Latest Updates' section heading
- Center success messages in transfer flows
- Add text alignment for better visual hierarchy
- Improve overall visual balance and user experience

🎯 Enhanced user experience with better visual alignment"
echo "Pushing to GitHub..."
git push origin main
echo "UI improvements deployed!"
