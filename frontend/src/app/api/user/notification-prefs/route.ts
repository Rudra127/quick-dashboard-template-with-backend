import { NextRequest, NextResponse } from "next/server";
import { parseResponseJson } from "@/lib/backend-fetch";
import { fetchBackendJsonWithAuth } from "@/lib/server-fetch";
import { BACKEND_URL } from "@/lib/backend-url";

export async function GET() {
    const { data, error } = await fetchBackendJsonWithAuth(
        `${BACKEND_URL}/api/v1/user/notification-prefs`
    );
    if (data === null) return NextResponse.json({ error }, { status: 500 });
    return NextResponse.json(data);
}

export async function PATCH(req: NextRequest) {
    const body = await req.json();
    const { data, error } = await fetchBackendJsonWithAuth(
        `${BACKEND_URL}/api/v1/user/notification-prefs`,
        { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }
    );
    if (data === null) return NextResponse.json({ error }, { status: 500 });
    return NextResponse.json(data);
}
