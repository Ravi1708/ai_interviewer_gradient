"use client";

import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

interface ConsentDialogProps {
	onAccept: () => void;
	onDecline: () => void;
}

export default function ConsentDialog({
	onAccept,
	onDecline,
}: ConsentDialogProps) {
	return (
		<Dialog open={true} onOpenChange={(open) => !open && onDecline()}>
			<DialogContent className="sm:max-w-md">
				<DialogHeader>
					<div className="flex items-center gap-3">
						<div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100 dark:bg-blue-900">
							<svg
								className="h-5 w-5 text-blue-600 dark:text-blue-400"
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
						</div>
						<DialogTitle>Microphone Access Required</DialogTitle>
					</div>
				</DialogHeader>

				<DialogDescription className="space-y-3">
					<div>
						The voice interview requires access to your microphone.
						Here is how your data will be handled:
					</div>
					<ul className="list-inside list-disc space-y-1">
						<li>
							Your microphone audio is recorded only when you
							choose to answer a question
						</li>
						<li>
							Each recording is sent for transcription and is not
							retained after processing
						</li>
						<li>
							You can stop or retry a recording before submitting
							your answer
						</li>
						<li>
							You can delete the entire session and all associated
							data afterward
						</li>
					</ul>
				</DialogDescription>

				<DialogFooter className="mt-6 flex sm:justify-between gap-3 sm:gap-0">
					<Button
						variant="outline"
						className="flex-1 sm:mr-2"
						onClick={onDecline}
					>
						Use Text Instead
					</Button>
					<Button
						className="flex-1 bg-blue-600 hover:bg-blue-700"
						onClick={onAccept}
					>
						Allow Microphone
					</Button>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	);
}
