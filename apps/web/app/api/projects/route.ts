import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json({
    items: [
      {
        id: "demo-project-1",
        name: "example.com",
        verified: true,
        lastSuccessfulSyncAt: null
      }
    ]
  });
}
