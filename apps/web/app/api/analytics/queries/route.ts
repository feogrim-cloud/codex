import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  return NextResponse.json({
    projectId: params.get("projectId"),
    period: {
      from: params.get("from"),
      to: params.get("to")
    },
    rows: []
  });
}
