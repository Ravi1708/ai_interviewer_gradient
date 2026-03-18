import type { JDMatchAnalysis } from "@/types/interview"

export default function JDMatchDisplay({
	analysis,
}: {
	analysis: JDMatchAnalysis
}) {
	return (
		<div className="grid gap-4 sm:grid-cols-2">
			<div>
				<h4 className="mb-2 text-sm font-semibold text-green-700 dark:text-green-400">
					Addressed Keywords ({analysis.addressedKeywords.length})
				</h4>
				{analysis.addressedKeywords.length === 0 ? (
					<p className="text-sm text-gray-500">None addressed</p>
				) : (
					<ul className="flex flex-wrap gap-2">
						{analysis.addressedKeywords.map((kw) => (
							<li
								key={kw}
								className="rounded-full bg-green-100 px-3 py-1 text-xs font-medium text-green-800 dark:bg-green-900/30 dark:text-green-300"
							>
								{kw}
							</li>
						))}
					</ul>
				)}
			</div>
			<div>
				<h4 className="mb-2 text-sm font-semibold text-red-700 dark:text-red-400">
					Missed Keywords ({analysis.missedKeywords.length})
				</h4>
				{analysis.missedKeywords.length === 0 ? (
					<p className="text-sm text-gray-500">None missed</p>
				) : (
					<ul className="flex flex-wrap gap-2">
						{analysis.missedKeywords.map((kw) => (
							<li
								key={kw}
								className="rounded-full bg-red-100 px-3 py-1 text-xs font-medium text-red-800 dark:bg-red-900/30 dark:text-red-300"
							>
								{kw}
							</li>
						))}
					</ul>
				)}
			</div>
		</div>
	)
}
