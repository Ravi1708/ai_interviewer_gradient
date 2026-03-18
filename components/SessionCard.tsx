"use client"

import { useState } from "react"
import Link from "next/link"
import type { SessionSummary } from "@/types/interview"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"

function scoreColor(value: number): string {
	if (value >= 70) return "text-green-600 dark:text-green-400"
	if (value >= 40) return "text-yellow-600 dark:text-yellow-400"
	return "text-red-600 dark:text-red-400"
}

export default function SessionCard({
	session,
	onDelete,
}: {
	session: SessionSummary
	onDelete: () => void
}) {
	const [confirmOpen, setConfirmOpen] = useState(false)
	const [deleting, setDeleting] = useState(false)

	const date = new Date(session.createdAt)
	const formattedDate = date.toLocaleDateString(undefined, {
		year: "numeric",
		month: "short",
		day: "numeric",
	})
	const formattedTime = date.toLocaleTimeString(undefined, {
		hour: "2-digit",
		minute: "2-digit",
	})

	async function handleDelete() {
		setDeleting(true)
		onDelete()
	}

	return (
		<Card className="relative overflow-hidden transition-shadow hover:shadow-md">
			<Link
				href={`/history/${session.sessionId}`}
				className="block p-5"
				aria-label={`View session: ${session.roleTitle}, scored ${session.overallScore}`}
			>
				<div className="flex items-start justify-between gap-4">
					<div className="min-w-0 flex-1">
						<h3 className="truncate text-base font-semibold text-gray-900 dark:text-white">
							{session.roleTitle}
						</h3>
						<p className="mt-1 text-sm text-gray-500 dark:text-muted-foreground">
							{formattedDate} at {formattedTime}
						</p>
						<Badge
							variant="secondary"
							className="bg-blue-100 text-blue-800 hover:bg-blue-100 dark:bg-blue-900/30 dark:text-blue-300 dark:hover:bg-blue-900/30"
						>
							{session.interviewMode === "audio" ? "🎤 Audio" : "⌨️ Text"}
						</Badge>
					</div>
					<div className="text-right">
						<p
							className={`text-2xl font-bold ${scoreColor(session.overallScore)}`}
						>
							{session.overallScore}
						</p>
						<p className="text-xs text-gray-400">/100</p>
					</div>
				</div>
			</Link>

			{/* Delete button */}
			<button
				onClick={(e) => {
					e.preventDefault()
					setConfirmOpen(true)
				}}
				className="absolute right-3 top-3 rounded p-1 text-gray-400 opacity-60 transition-colors hover:bg-destructive/10 hover:text-destructive hover:opacity-100"
				aria-label={`Delete session: ${session.roleTitle}`}
			>
				<svg
					xmlns="http://www.w3.org/2000/svg"
					className="h-4 w-4"
					viewBox="0 0 20 20"
					fill="currentColor"
				>
					<path
						fillRule="evenodd"
						d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z"
						clipRule="evenodd"
					/>
				</svg>
			</button>

			{/* Delete confirmation dialog */}
			<Dialog open={confirmOpen} onOpenChange={setConfirmOpen}>
				<DialogContent>
					<DialogHeader>
						<DialogTitle>Delete Session?</DialogTitle>
						<DialogDescription>
							This will permanently remove this session and its associated
							resume and report data. This action cannot be undone.
						</DialogDescription>
					</DialogHeader>
					<DialogFooter className="mt-4 gap-2 sm:gap-0">
						<Button
							variant="outline"
							onClick={() => setConfirmOpen(false)}
							disabled={deleting}
						>
							Cancel
						</Button>
						<Button
							variant="destructive"
							onClick={handleDelete}
							disabled={deleting}
						>
							{deleting ? "Deleting…" : "Delete"}
						</Button>
					</DialogFooter>
				</DialogContent>
			</Dialog>
		</Card>
	)
}
