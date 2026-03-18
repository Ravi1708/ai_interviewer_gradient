import { NextRequest, NextResponse } from "next/server"
import { proxyGet, proxyDelete } from "@/lib/proxy"

export async function GET(
	_request: NextRequest,
	{ params }: { params: Promise<{ sessionId: string }> },
) {
	const { sessionId } = await params

	try {
		return proxyGet(`/api/sessions/${sessionId}`)
	} catch {
		return NextResponse.json(
			{ error: "Failed to reach backend service" },
			{ status: 502 },
		)
	}
}

export async function DELETE(
	_request: NextRequest,
	{ params }: { params: Promise<{ sessionId: string }> },
) {
	const { sessionId } = await params

	try {
		return proxyDelete(`/api/sessions/${sessionId}`)
	} catch {
		return NextResponse.json(
			{ error: "Failed to reach backend service" },
			{ status: 502 },
		)
	}
}
