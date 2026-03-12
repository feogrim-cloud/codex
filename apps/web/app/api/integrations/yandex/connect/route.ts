import { NextResponse } from "next/server";

export async function POST() {
  return NextResponse.json({
    connectUrl: "https://oauth.yandex.ru/authorize?response_type=code&client_id=demo",
    state: "workspace-bound-state"
  });
}
