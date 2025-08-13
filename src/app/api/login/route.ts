import { NextRequest, NextResponse } from "next/server";
import * as cookie from "cookie";
import { findUserByCredentials } from "@/lib/auth";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { identifier, email, password } = body;

    const id = (identifier || email || '').toString().trim();
    if (!id || !password) {
      return NextResponse.json(
        { message: "Identifier/email and password are required" },
        { status: 400 }
      );
    }

    // Resolve identifier to an email address (supports phone login)
    let resolvedEmail = id;
    if (!id.includes('@')) {
      // Treat as phone number; normalize and map to an email
      const normalize = (p: string) => p.replace(/\D/g, '').replace(/^0+/, '');
      const phoneDigits = normalize(id);
      // Load mapping from env or fallback to demo/test numbers
      let mapping: Record<string, string> = {};
      try {
        if (process.env.PHONE_LOGIN_MAP) {
          mapping = JSON.parse(process.env.PHONE_LOGIN_MAP);
        }
      } catch {}
      mapping = {
        // defaults (normalized digits only)
  '263771234567': 'demo@bantu.cash',
  '263719876543': 'test@bantu.cash',
        ...mapping
      };
      const mapped = mapping[phoneDigits];
      if (!mapped) {
        return NextResponse.json(
          { message: "Phone number not recognized" },
          { status: 401 }
        );
      }
      resolvedEmail = mapped;
    }

    // Authenticate user with database
    let user = await findUserByCredentials(resolvedEmail, password);

    // Fallback demo accounts (when DB isn't seeded/configured)
    if (!user) {
      const demoUsers: Record<string, { id: string; name: string; balance: number; password: string }>= {
        'demo@bantu.cash': { id: 'demo-1', name: 'Demo User', balance: 500, password: 'demo123' },
        'test@bantu.cash': { id: 'test-1', name: 'Test User', balance: 250, password: 'test123' },
      };
      const demo = demoUsers[resolvedEmail];
      if (demo && password === demo.password) {
        user = {
          id: demo.id,
          email: resolvedEmail,
          name: demo.name,
          balance: demo.balance,
        } as any;
      }
    }

    if (!user) {
      return NextResponse.json(
        { message: "Invalid credentials" },
        { status: 401 }
      );
    }

    // Create response with user data (excluding password)
    const userData = {
      id: user.id,
  email: user.email,
      name: user.name,
      balance: user.balance,
    };

    const response = NextResponse.json(
      { 
        success: true, 
        user: userData,
        message: "Login successful" 
      },
      { status: 200 }
    );

    // Set authentication cookie using NextResponse cookies API
    response.cookies.set("auth-token", JSON.stringify(userData), {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      maxAge: 60 * 60 * 24, // 24 hours
      sameSite: "strict",
      path: "/",
    });

    return response;
  } catch (error) {
    console.error('Login error:', error);
    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 }
    );
  }
}
