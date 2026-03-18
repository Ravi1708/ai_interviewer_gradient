export default function LoadingSpinner({ message }: { message?: string }) {
	return (
		<div
			className="flex flex-col items-center justify-center gap-3 py-8"
			role="status"
		>
			<div className="h-8 w-8 animate-spin rounded-full border-4 border-gray-300 border-t-blue-600" />
			{message && <p className="text-sm text-gray-600">{message}</p>}
			<span className="sr-only">Loading</span>
		</div>
	)
}
