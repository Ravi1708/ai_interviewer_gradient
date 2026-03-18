import { NextRequest, NextResponse } from "next/server"
import { proxyGet } from "@/lib/proxy"

export async function GET(request: NextRequest) {
	const { searchParams } = new URL(request.url)
	const anonymousUserId = searchParams.get("anonymousUserId")

	if (!anonymousUserId) {
		return NextResponse.json(
			{ error: "Missing required query parameter: anonymousUserId" },
			{ status: 400 },
		)
	}

	try {
		return proxyGet(
			`/api/sessions?anonymousUserId=${encodeURIComponent(anonymousUserId)}`,
		)
	} catch {
		return NextResponse.json(
			{ error: "Failed to reach backend service" },
			{ status: 502 },
		)
	}
}
