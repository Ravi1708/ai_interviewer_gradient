import { NextRequest, NextResponse } from "next/server"
import { proxyPost } from "@/lib/proxy"

export async function POST(request: NextRequest) {
	try {
		const body = await request.json()
		return proxyPost("/api/generate-report", body)
	} catch {
		return NextResponse.json(
			{ error: "Invalid JSON in request body" },
			{ status: 400 },
		)
	}
}
