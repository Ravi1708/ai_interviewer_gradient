"use client"

interface ModeSelectorProps {
	onSelectMode: (mode: "text" | "audio") => void
}

export default function ModeSelector({ onSelectMode }: ModeSelectorProps) {
	return (
		<div className="space-y-3">
			<h2 className="text-lg font-semibold text-gray-800 dark:text-gray-200">
				Choose Interview Mode
			</h2>
			<div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
				<button
					onClick={() => onSelectMode("text")}
					className="flex flex-col items-center gap-2 rounded-lg border-2 border-gray-200 bg-white p-5 transition-colors hover:border-blue-500 hover:bg-blue-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 dark:border-gray-700 dark:bg-gray-900 dark:hover:border-blue-400 dark:hover:bg-blue-950 dark:focus:ring-offset-gray-950"
				>
					<svg
						className="h-8 w-8 text-blue-600 dark:text-blue-400"
						fill="none"
						viewBox="0 0 24 24"
						stroke="currentColor"
						aria-hidden="true"
					>
						<path
							strokeLinecap="round"
							strokeLinejoin="round"
							strokeWidth={1.5}
							d="M7.5 8.25h9m-9 3H12m-9.75 1.51c0 1.6 1.123 2.994 2.707 3.227 1.087.16 2.185.283 3.293.369V21l4.076-4.076a1.526 1.526 0 011.037-.443 48.282 48.282 0 005.68-.494c1.584-.233 2.707-1.626 2.707-3.228V6.741c0-1.602-1.123-2.995-2.707-3.228A48.394 48.394 0 0012 3c-2.392 0-4.744.175-7.043.513C3.373 3.746 2.25 5.14 2.25 6.741v6.018z"
						/>
					</svg>
					<span className="text-sm font-semibold text-gray-900 dark:text-white">
						Text Interview
					</span>
					<span className="text-xs text-gray-500 dark:text-gray-400">
						Type your answers at your own pace
					</span>
				</button>
				<button
					onClick={() => onSelectMode("audio")}
					className="flex flex-col items-center gap-2 rounded-lg border-2 border-gray-200 bg-white p-5 transition-colors hover:border-blue-500 hover:bg-blue-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 dark:border-gray-700 dark:bg-gray-900 dark:hover:border-blue-400 dark:hover:bg-blue-950 dark:focus:ring-offset-gray-950"
				>
					<svg
						className="h-8 w-8 text-blue-600 dark:text-blue-400"
						fill="none"
						viewBox="0 0 24 24"
						stroke="currentColor"
						aria-hidden="true"
					>
						<path
							strokeLinecap="round"
							strokeLinejoin="round"
							strokeWidth={1.5}
							d="M12 18.75a6 6 0 006-6v-1.5m-6 7.5a6 6 0 01-6-6v-1.5m6 7.5v3.75m-3.75 0h7.5M12 15.75a3 3 0 01-3-3V4.5a3 3 0 116 0v8.25a3 3 0 01-3 3z"
						/>
					</svg>
					<span className="text-sm font-semibold text-gray-900 dark:text-white">
						Audio Interview
					</span>
					<span className="text-xs text-gray-500 dark:text-gray-400">
						Record each answer, review the transcript, then submit
					</span>
				</button>
			</div>
		</div>
	)
}
