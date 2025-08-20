import { NextRequest, NextResponse } from "next/server";
import * as cookie from "cookie";
import { getLoanById } from "@/lib/database";

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const cookies = cookie.parse(request.headers.get("cookie") || "");
    const authToken = cookies["auth-token"];

    if (!authToken) {
      return NextResponse.json({ message: "Authentication required" }, { status: 401 });
    }

    const userData = JSON.parse(authToken);
    if (!userData || !userData.id) {
      return NextResponse.json({ message: "Invalid authentication" }, { status: 401 });
    }

    const loanId = params.id;

    // Get loan from database/demo data
    const loan = await getLoanById(loanId);

    if (!loan) {
      return NextResponse.json({ message: "Loan not found" }, { status: 404 });
    }

    // For demo purposes, we'll allow access to any loan
    // In a real app, you'd verify the loan belongs to the authenticated borrower
    // if (loan.borrower_id !== userData.borrower_id) {
    //   return NextResponse.json({ message: "Access denied" }, { status: 403 });
    // }

    return NextResponse.json({
      success: true,
      loan
    });

  } catch (error) {
    console.error("Error fetching loan details:", error);
    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 }
    );
  }
}
