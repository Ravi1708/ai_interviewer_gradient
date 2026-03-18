"use client"

import { Progress } from "@/components/ui/progress"

export default function ProgressBar({
	current,
	total,
}: {
	current: number
	total: number
}) {
	const pct = total > 0 ? Math.round((current / total) * 100) : 0

	return (
		<div className="w-full">
			<p className="mb-2 text-sm font-medium text-gray-700 dark:text-gray-300">
				{current} / {total}
			</p>
			<Progress value={pct} className="h-2 w-full" />
		</div>
	)
}
