import { NextRequest, NextResponse } from "next/server";
import * as cookie from "cookie";
import { getUserBankAccounts, createBankAccount } from "@/lib/database";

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

    // Fetch bank accounts from database
    const bankAccounts = await getUserBankAccounts(userData.id);

    // Transform to match expected format
    const formattedAccounts = bankAccounts.map(account => ({
      id: account.id,
      bankName: account.bank_name,
      accountNumber: account.account_number_masked,
      accountType: account.account_type,
      isDefault: account.is_default
    }));

    return NextResponse.json(formattedAccounts);
  } catch (error) {
    console.error("Error fetching bank accounts:", error);
    return NextResponse.json(
      { error: "Failed to fetch bank accounts" },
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

    // Parse user data from auth cookie
    const userData = JSON.parse(authToken);
    if (!userData || !userData.id) {
      return NextResponse.json({ error: "Invalid authentication" }, { status: 401 });
    }

    const body = await request.json();
    const { bankName, accountType, accountNumber, routingNumber, accountHolderName } = body;

    // Mask account number for storage
    const maskedAccountNumber = `****${accountNumber.slice(-4)}`;

    // Create bank account in database
    const newAccount = await createBankAccount(userData.id, {
      bank_name: bankName,
      account_type: accountType,
      account_number_masked: maskedAccountNumber,
      routing_number: routingNumber,
      account_holder_name: accountHolderName,
      is_default: false
    });

    // Transform to match expected format
    const formattedAccount = {
      id: newAccount.id,
      bankName: newAccount.bank_name,
      accountNumber: newAccount.account_number_masked,
      accountType: newAccount.account_type,
      isDefault: newAccount.is_default
    };

    return NextResponse.json(formattedAccount);
  } catch (error) {
    console.error("Error creating bank account:", error);
    return NextResponse.json(
      { error: "Failed to create bank account" },
      { status: 500 }
    );
  }
}
