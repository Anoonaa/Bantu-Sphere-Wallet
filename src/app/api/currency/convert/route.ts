import { NextRequest, NextResponse } from "next/server";

// Free currency exchange APIs to try in order
const EXCHANGE_APIS = [
  {
    name: 'ExchangeRate-API',
    url: (base: string) => `https://api.exchangerate-api.com/v4/latest/${base}`,
    parseResponse: (data: any) => data.rates
  },
  {
    name: 'CurrencyAPI',
    url: (base: string) => `https://api.currencyapi.com/v3/latest?apikey=your_free_api_key&base_currency=${base}`,
    parseResponse: (data: any) => data.data ? Object.fromEntries(Object.entries(data.data).map(([k, v]: [string, any]) => [k, v.value])) : null
  },
  {
    name: 'Fixer',
    url: (base: string) => `http://data.fixer.io/api/latest?access_key=your_free_api_key&base=${base}`,
    parseResponse: (data: any) => data.rates
  }
];

// Fallback static rates (approximate values for demonstration)
const FALLBACK_RATES = {
  USD: 1,
  EUR: 0.85,
  GBP: 0.73,
  CAD: 1.25,
  JPY: 110.50,
  AUD: 1.35,
  CHF: 0.92,
  CNY: 6.45,
  KES: 110.0,
  NGN: 411.0,
  ZAR: 14.8,
  GHS: 6.1,
  UGX: 3700.0,
  TZS: 2300.0,
  RWF: 1000.0,
  ETB: 55.0
};

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const base = searchParams.get('base') || 'USD';
  const target = searchParams.get('target') || 'EUR';

  try {
    let rates = null;
    let apiUsed = 'fallback';

    // Try each API in order
    for (const api of EXCHANGE_APIS) {
      try {
        const response = await fetch(api.url(base), {
          headers: {
            'User-Agent': 'Bantu-Cash-Wallet/1.0'
          },
          next: { revalidate: 300 } // Cache for 5 minutes
        });

        if (response.ok) {
          const data = await response.json();
          rates = api.parseResponse(data);
          
          if (rates && Object.keys(rates).length > 0) {
            apiUsed = api.name;
            break;
          }
        }
      } catch (error) {
        console.log(`${api.name} failed:`, (error as Error).message);
        continue;
      }
    }

    // Use fallback if all APIs failed
    if (!rates) {
      console.log('All APIs failed, using fallback rates');
      rates = FALLBACK_RATES;
    }

    // Calculate conversion rate
    const fromRate = base === 'USD' ? 1 : (rates[base] || 1);
    const toRate = rates[target] || 1;
    const conversionRate = toRate / fromRate;

    return NextResponse.json({
      success: true,
      base,
      target,
      rate: conversionRate,
      rates: rates,
      apiUsed,
      timestamp: new Date().toISOString(),
      // Add some metadata for the frontend
      supportedCurrencies: Object.keys(rates),
      lastUpdated: new Date().toLocaleString()
    });

  } catch (error) {
    console.error('Currency conversion error:', error);
    
    // Return fallback data even on error
    const fromRate = base === 'USD' ? 1 : (FALLBACK_RATES[base as keyof typeof FALLBACK_RATES] || 1);
    const toRate = FALLBACK_RATES[target as keyof typeof FALLBACK_RATES] || 1;
    const conversionRate = toRate / fromRate;

    return NextResponse.json({
      success: false,
      base,
      target,
      rate: conversionRate,
      rates: FALLBACK_RATES,
      apiUsed: 'fallback',
      timestamp: new Date().toISOString(),
      error: 'API unavailable, using cached rates',
      supportedCurrencies: Object.keys(FALLBACK_RATES),
      lastUpdated: new Date().toLocaleString()
    }, { status: 200 }); // Still return 200 since we have fallback data
  }
}

// POST endpoint for batch currency conversion
export async function POST(request: NextRequest) {
  try {
    const { base, targets, amount } = await request.json();

    if (!base || !targets || !Array.isArray(targets)) {
      return NextResponse.json({
        success: false,
        error: 'Invalid request. Required: base, targets (array), amount (optional)'
      }, { status: 400 });
    }

    // Get rates for base currency
    const ratesResponse = await GET(new NextRequest(`${request.url}?base=${base}`));
    const ratesData = await ratesResponse.json();

    if (!ratesData.success && !ratesData.rates) {
      return NextResponse.json({
        success: false,
        error: 'Could not fetch exchange rates'
      }, { status: 500 });
    }

    // Calculate conversions for all target currencies
    const conversions: Record<string, any> = {};
    const inputAmount = amount || 1;

    targets.forEach((target: string) => {
      const fromRate = base === 'USD' ? 1 : (ratesData.rates[base] || 1);
      const toRate = ratesData.rates[target] || 1;
      const rate = toRate / fromRate;
      const convertedAmount = inputAmount * rate;

      conversions[target] = {
        rate,
        amount: convertedAmount,
        formatted: convertedAmount.toFixed(target === 'JPY' || target === 'KRW' ? 0 : 2)
      };
    });

    return NextResponse.json({
      success: true,
      base,
      amount: inputAmount,
      conversions,
      apiUsed: ratesData.apiUsed,
      timestamp: ratesData.timestamp
    });

  } catch (error) {
    console.error('Batch conversion error:', error);
    return NextResponse.json({
      success: false,
      error: 'Internal server error'
    }, { status: 500 });
  }
}
