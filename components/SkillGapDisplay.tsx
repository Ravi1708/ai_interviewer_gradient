export default function SkillGapDisplay({
	matched,
	missing,
}: {
	matched: string[]
	missing: string[]
}) {
	return (
		<div className="grid gap-6 sm:grid-cols-2">
			<div>
				<h4 className="mb-2 text-sm font-semibold text-green-700 dark:text-green-400">
					Matched Skills ({matched.length})
				</h4>
				{matched.length === 0 ? (
					<p className="text-sm text-gray-500">None identified</p>
				) : (
					<ul className="flex flex-wrap gap-2">
						{matched.map((skill) => (
							<li
								key={skill}
								className="rounded-full bg-green-100 px-3 py-1 text-xs font-medium text-green-800 dark:bg-green-900/30 dark:text-green-300"
							>
								{skill}
							</li>
						))}
					</ul>
				)}
			</div>
			<div>
				<h4 className="mb-2 text-sm font-semibold text-red-700 dark:text-red-400">
					Missing Skills ({missing.length})
				</h4>
				{missing.length === 0 ? (
					<p className="text-sm text-gray-500">None identified</p>
				) : (
					<ul className="flex flex-wrap gap-2">
						{missing.map((skill) => (
							<li
								key={skill}
								className="rounded-full bg-red-100 px-3 py-1 text-xs font-medium text-red-800 dark:bg-red-900/30 dark:text-red-300"
							>
								{skill}
							</li>
						))}
					</ul>
				)}
			</div>
		</div>
	)
}
