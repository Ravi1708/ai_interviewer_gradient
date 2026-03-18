"use client";

import { useMutation } from "@tanstack/react-query";
import type {
	TranscribeAnswerRequest,
	TranscribeAnswerResponse,
} from "@/types/interview";

export function useTranscribeAnswer() {
	return useMutation<
		TranscribeAnswerResponse,
		Error,
		TranscribeAnswerRequest
	>({
		mutationFn: async ({ sessionId, questionId, audio }) => {
			const formData = new FormData();
			formData.append("sessionId", sessionId);
			formData.append("questionId", questionId);
			formData.append("audio", audio, "answer.webm");

			const res = await fetch("/api/transcribe-answer", {
				method: "POST",
				body: formData,
			});

			if (!res.ok) {
				const data = await res.json().catch(() => ({}));
				throw new Error(
					data?.error ||
						`Transcription failed (${res.status}). Please try again.`,
				);
			}

			return res.json();
		},
	});
}
