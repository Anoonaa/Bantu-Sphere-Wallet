import { NextRequest, NextResponse } from "next/server";
import * as cookie from "cookie";

export async function GET(request: NextRequest) {
  try {
    const cookieHeader = request.headers.get("cookie") || "";
    const cookies = cookie.parse(cookieHeader);
    
    // Check for both cookie names to debug
    const authToken = cookies["auth-token"];
    const oldAuthToken = cookies["authToken"];
    
    return NextResponse.json({
      cookies: cookies,
      hasAuthToken: !!authToken,
      hasOldAuthToken: !!oldAuthToken,
      authTokenValue: authToken ? "SET" : "NOT_SET",
      oldAuthTokenValue: oldAuthToken ? "SET" : "NOT_SET"
    });
  } catch (error: any) {
    return NextResponse.json({
      error: error.message,
      cookies: "FAILED_TO_PARSE"
    });
  }
}
