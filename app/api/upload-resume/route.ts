import { NextRequest, NextResponse } from "next/server"

const BACKEND_URL = process.env.BACKEND_URL || "http://localhost:3001"

export async function POST(request: NextRequest) {
	try {
		const formData = await request.formData()
		const res = await fetch(`${BACKEND_URL}/api/upload-resume`, {
			method: "POST",
			body: formData,
		})
		const data = await res.json()
		return NextResponse.json(data, { status: res.status })
	} catch {
		return NextResponse.json(
			{ error: "Failed to reach backend service" },
			{ status: 502 },
		)
	}
}
