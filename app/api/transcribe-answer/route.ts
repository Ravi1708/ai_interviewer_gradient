import { NextRequest, NextResponse } from "next/server"
import { proxyFormPost } from "@/lib/proxy"

export async function POST(request: NextRequest) {
	try {
		const body = await request.formData()
		return proxyFormPost("/api/transcribe-answer", body)
	} catch {
		return NextResponse.json(
			{ error: "Invalid form data in request body" },
			{ status: 400 },
		)
	}
}
