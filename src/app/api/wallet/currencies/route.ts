import { NextRequest, NextResponse } from "next/server";
import * as cookie from "cookie";
import { getUserWallet } from "@/lib/database";

export async function GET(request: NextRequest) {
  try {
    const cookieHeader = request.headers.get("cookie") || "";
    const cookies = cookie.parse(cookieHeader);
    const authToken = cookies["auth-token"];

    if (!authToken) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Parse user data from auth cookie
    const userData = JSON.parse(authToken);
    if (!userData || !userData.id) {
      return NextResponse.json({ error: "Invalid authentication" }, { status: 401 });
    }

    // Get user's main wallet balance
    const wallet = await getUserWallet(userData.id);
    const mainBalance = wallet?.balance || 0;

    // Get live exchange rates from our conversion API
    let exchangeRates;
    try {
      const ratesResponse = await fetch(`${request.url.split('/api')[0]}/api/currency/convert?base=USD`);
      if (ratesResponse.ok) {
        const ratesData = await ratesResponse.json();
        exchangeRates = ratesData.rates;
      } else {
        throw new Error('API failed');
      }
    } catch (error) {
      // Fallback rates
      exchangeRates = {
        USD: 1.00,
        EUR: 0.85,
        GBP: 0.73,
        CAD: 1.25,
        JPY: 110.50,
        AUD: 1.35,
        KES: 110.0,
        NGN: 411.0,
        ZAR: 14.8,
        GHS: 6.1
      };
    }

    // Create currency portfolio with live rates
    const currencies = [
      { 
        code: 'USD', 
        name: 'US Dollar', 
        symbol: '$', 
        rate: 1.00, 
        flag: '🇺🇸', 
        balance: mainBalance,
        isPrimary: true 
      },
      { 
        code: 'EUR', 
        name: 'Euro', 
        symbol: '€', 
        rate: exchangeRates.EUR || 0.85, 
        flag: '🇪🇺', 
        balance: Number((mainBalance * 0.3).toFixed(2)),
        isPrimary: false 
      },
      { 
        code: 'GBP', 
        name: 'British Pound', 
        symbol: '£', 
        rate: exchangeRates.GBP || 0.73, 
        flag: '🇬🇧', 
        balance: Number((mainBalance * 0.15).toFixed(2)),
        isPrimary: false 
      },
      { 
        code: 'CAD', 
        name: 'Canadian Dollar', 
        symbol: 'C$', 
        rate: exchangeRates.CAD || 1.25, 
        flag: '🇨🇦', 
        balance: Number((mainBalance * 0.10).toFixed(2)),
        isPrimary: false 
      },
      { 
        code: 'JPY', 
        name: 'Japanese Yen', 
        symbol: '¥', 
        rate: exchangeRates.JPY || 110.50, 
        flag: '🇯🇵', 
        balance: Number((mainBalance * 50).toFixed(2)),
        isPrimary: false 
      },
      { 
        code: 'AUD', 
        name: 'Australian Dollar', 
        symbol: 'A$', 
        rate: exchangeRates.AUD || 1.35, 
        flag: '🇦🇺', 
        balance: Number((mainBalance * 0.08).toFixed(2)),
        isPrimary: false 
      },
      { 
        code: 'KES', 
        name: 'Kenyan Shilling', 
        symbol: 'KSh', 
        rate: exchangeRates.KES || 110.0, 
        flag: '🇰🇪', 
        balance: Number((mainBalance * 5).toFixed(2)),
        isPrimary: false 
      },
      { 
        code: 'NGN', 
        name: 'Nigerian Naira', 
        symbol: '₦', 
        rate: exchangeRates.NGN || 411.0, 
        flag: '🇳🇬', 
        balance: Number((mainBalance * 20).toFixed(2)),
        isPrimary: false 
      }
    ];

    // Calculate total portfolio value in USD
    const totalValueUSD = currencies.reduce((total, currency) => {
      return total + (currency.balance / currency.rate);
    }, 0);

    return NextResponse.json({
      currencies,
      totalValueUSD,
      exchangeRates,
      lastUpdated: new Date().toISOString()
    });

  } catch (error) {
    console.error("Error fetching currencies:", error);
    return NextResponse.json(
      { error: "Failed to fetch currency data" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const cookieHeader = request.headers.get("cookie") || "";
    const cookies = cookie.parse(cookieHeader);
    const authToken = cookies["auth-token"];

    if (!authToken) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userData = JSON.parse(authToken);
    if (!userData || !userData.id) {
      return NextResponse.json({ error: "Invalid authentication" }, { status: 401 });
    }

    const body = await request.json();
    const { fromCurrency, toCurrency, amount } = body;

    if (!fromCurrency || !toCurrency || !amount || amount <= 0) {
      return NextResponse.json({ error: "Invalid conversion data" }, { status: 400 });
    }

    // Simulate currency conversion
    // In a real app, you'd update actual currency balances in the database
    const exchangeRates = {
      USD: 1.00,
      EUR: 0.85,
      GBP: 0.73,
      CAD: 1.25,
      JPY: 110.50,
      AUD: 1.35
    };

    const fromRate = exchangeRates[fromCurrency as keyof typeof exchangeRates] || 1;
    const toRate = exchangeRates[toCurrency as keyof typeof exchangeRates] || 1;
    const convertedAmount = (amount * fromRate) / toRate;

    return NextResponse.json({
      success: true,
      fromCurrency,
      toCurrency,
      originalAmount: amount,
      convertedAmount,
      exchangeRate: fromRate / toRate,
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error("Error converting currency:", error);
    return NextResponse.json(
      { error: "Currency conversion failed" },
      { status: 500 }
    );
  }
}
