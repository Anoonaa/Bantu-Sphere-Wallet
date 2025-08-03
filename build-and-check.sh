#!/bin/bash
echo "Building Bantu-Sphere Wallet..."
npm run build

if [ $? -eq 0 ]; then
    echo "Build successful! ✅"
    echo "Pages available:"
    echo "- /dashboard (Main dashboard)"
    echo "- /analytics (Spending analytics)" 
    echo "- /currencies (Multi-currency)"
    echo "- /qr (QR payments)"
    echo "- /investment (Portfolio)"
    echo "- /savings (Goals tracking)"
    echo "- /security (Security center)"
    echo "- /receive (Add money with Stripe)"
    echo "- /send (Send money)"
    echo "- /history (Transaction history)"
    echo "- /profile (User profile)"
else
    echo "Build failed! ❌"
    echo "Check the errors above."
fi
