"use client"

interface InterviewerStatusProps {
	status: "listening" | "speaking" | "thinking"
}

const statusConfig = {
	listening: {
		label: "Listening",
		color: "bg-green-500",
		textColor: "text-green-700 dark:text-green-400",
		icon: (
			<svg
				className="h-4 w-4"
				fill="none"
				viewBox="0 0 24 24"
				stroke="currentColor"
				aria-hidden="true"
			>
				<path
					strokeLinecap="round"
					strokeLinejoin="round"
					strokeWidth={2}
					d="M12 18.75a6 6 0 006-6v-1.5m-6 7.5a6 6 0 01-6-6v-1.5m6 7.5v3.75m-3.75 0h7.5M12 15.75a3 3 0 01-3-3V4.5a3 3 0 116 0v8.25a3 3 0 01-3 3z"
				/>
			</svg>
		),
	},
	speaking: {
		label: "Speaking",
		color: "bg-blue-500",
		textColor: "text-blue-700 dark:text-blue-400",
		icon: (
			<svg
				className="h-4 w-4"
				fill="none"
				viewBox="0 0 24 24"
				stroke="currentColor"
				aria-hidden="true"
			>
				<path
					strokeLinecap="round"
					strokeLinejoin="round"
					strokeWidth={2}
					d="M19.114 5.636a9 9 0 010 12.728M16.463 8.288a5.25 5.25 0 010 7.424M6.75 8.25l4.72-4.72a.75.75 0 011.28.53v15.88a.75.75 0 01-1.28.53l-4.72-4.72H4.51c-.88 0-1.704-.507-1.938-1.354A9.009 9.009 0 012.25 12c0-.83.112-1.633.322-2.396C2.806 8.756 3.63 8.25 4.51 8.25H6.75z"
				/>
			</svg>
		),
	},
	thinking: {
		label: "Thinking",
		color: "bg-yellow-500",
		textColor: "text-yellow-700 dark:text-yellow-400",
		icon: (
			<svg
				className="h-4 w-4 animate-pulse"
				fill="none"
				viewBox="0 0 24 24"
				stroke="currentColor"
				aria-hidden="true"
			>
				<path
					strokeLinecap="round"
					strokeLinejoin="round"
					strokeWidth={2}
					d="M12 6.042A8.967 8.967 0 006 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 016 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.966 0 016-2.292c1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0018 18a8.967 8.967 0 00-6 2.292m0-14.25v14.25"
				/>
			</svg>
		),
	},
}

export default function InterviewerStatus({ status }: InterviewerStatusProps) {
	const config = statusConfig[status]

	return (
		<div className="flex items-center gap-2" role="status" aria-live="polite">
			<span className="relative flex h-3 w-3">
				<span
					className={`absolute inline-flex h-full w-full animate-ping rounded-full opacity-75 ${config.color}`}
				/>
				<span
					className={`relative inline-flex h-3 w-3 rounded-full ${config.color}`}
				/>
			</span>
			{config.icon}
			<span className={`text-sm font-medium ${config.textColor}`}>
				{config.label}
			</span>
		</div>
	)
}
