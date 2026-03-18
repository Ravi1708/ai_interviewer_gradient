import { Alert, AlertDescription } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"

export default function ErrorAlert({
	message,
	onRetry,
}: {
	message: string
	onRetry?: () => void
}) {
	return (
		<Alert variant="destructive">
			<AlertDescription className="flex flex-col gap-3">
				<p>{message}</p>
				{onRetry && (
					<Button
						variant="outline"
						size="sm"
						onClick={onRetry}
						className="self-start w-auto"
					>
						Retry
					</Button>
				)}
			</AlertDescription>
		</Alert>
	)
}
