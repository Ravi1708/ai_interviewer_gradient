import { NextRequest, NextResponse } from "next/server"

export async function POST(request: NextRequest) {
	try {
		await request.json()
	} catch {
		return NextResponse.json(
			{ error: "Invalid JSON in request body" },
			{ status: 400 },
		)
	}

	return NextResponse.json(
		{
			error:
				"This route is deprecated. Use /api/analyze-resume, /api/analyze-jd, and /api/plan-questions instead.",
		},
		{ status: 410 },
	)
}
