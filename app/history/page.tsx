"use client"

import { useEffect, useState, useCallback } from "react"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { useInterview } from "@/context/InterviewContext"
import SessionCard from "@/components/SessionCard"
import LoadingSpinner from "@/components/LoadingSpinner"
import ErrorAlert from "@/components/ErrorAlert"
import type { SessionSummary } from "@/types/interview"

export default function SessionHistoryPage() {
	const router = useRouter()
	const { anonymousUserId } = useInterview()
	const [sessions, setSessions] = useState<SessionSummary[]>([])
	const [loading, setLoading] = useState(true)
	const [error, setError] = useState<string | null>(null)
	const [deleteMessage, setDeleteMessage] = useState<string | null>(null)

	const fetchSessions = useCallback(async () => {
		setLoading(true)
		setError(null)
		try {
			const res = await fetch(
				`/api/sessions?anonymousUserId=${encodeURIComponent(anonymousUserId)}`,
			)
			if (!res.ok) {
				const data = await res.json().catch(() => ({}))
				const msg = data.error || "Failed to load sessions."
				setError(msg)
				toast.error(msg)
				return
			}
			const data = (await res.json()) as { sessions: SessionSummary[] }
			setSessions(data.sessions)
		} catch {
			const msg = "Failed to load sessions. Please check your connection."
			setError(msg)
			toast.error(msg)
		} finally {
			setLoading(false)
		}
	}, [anonymousUserId])

	useEffect(() => {
		fetchSessions()
	}, [fetchSessions])

	async function handleDelete(sessionId: string) {
		setDeleteMessage(null)
		try {
			const res = await fetch(`/api/sessions/${sessionId}`, {
				method: "DELETE",
			})
			if (!res.ok) {
				const data = await res.json().catch(() => ({}))
				const msg = data.error || "Failed to delete session."
				setError(msg)
				toast.error(msg)
				return
			}
			setSessions((prev) => prev.filter((s) => s.sessionId !== sessionId))
			setDeleteMessage("Session deleted successfully.")
			setTimeout(() => setDeleteMessage(null), 3000)
		} catch {
			const msg = "Failed to delete session. Please check your connection."
			setError(msg)
			toast.error(msg)
		}
	}

	return (
		<div className="flex min-h-screen justify-center bg-gray-50 px-4 py-12 dark:bg-gray-950">
			<div className="w-full max-w-2xl space-y-6">
				<div className="flex items-center justify-between">
					<div>
						<h1 className="text-2xl font-bold text-gray-900 dark:text-white">
							Session History
						</h1>
						<p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
							Review your past interview sessions
						</p>
					</div>
					<button
						onClick={() => router.push("/input")}
						className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow transition-colors hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 dark:focus:ring-offset-gray-950"
					>
						New Interview
					</button>
				</div>

				{deleteMessage && (
					<div
						role="status"
						className="rounded-lg border border-green-300 bg-green-50 p-3 text-sm text-green-800 dark:border-green-700 dark:bg-green-900/20 dark:text-green-300"
					>
						{deleteMessage}
					</div>
				)}

				{error && <ErrorAlert message={error} onRetry={fetchSessions} />}

				{loading ? (
					<LoadingSpinner message="Loading your sessions…" />
				) : sessions.length === 0 ? (
					<div className="rounded-lg border border-gray-200 bg-white p-8 text-center dark:border-gray-700 dark:bg-gray-900">
						<p className="text-gray-500 dark:text-gray-400">
							No interview sessions yet. Start your first interview to see your
							history here.
						</p>
						<button
							onClick={() => router.push("/input")}
							className="mt-4 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-700"
						>
							Start Interview
						</button>
					</div>
				) : (
					<div className="space-y-3">
						{sessions.map((session) => (
							<SessionCard
								key={session.sessionId}
								session={session}
								onDelete={() => handleDelete(session.sessionId)}
							/>
						))}
					</div>
				)}
			</div>
		</div>
	)
}
