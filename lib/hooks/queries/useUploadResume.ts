"use client";

import { useMutation } from "@tanstack/react-query";

interface UploadResumeResponse {
	fileRef: string;
}

export function useUploadResume() {
	return useMutation<UploadResumeResponse, Error, File>({
		mutationFn: async (file: File) => {
			const formData = new FormData();
			formData.append("file", file);

			const res = await fetch(`/api/upload-resume`, {
				method: "POST",
				body: formData,
			});

			if (!res.ok) {
				const data = await res.json().catch(() => null);
				throw new Error(
					data?.error || `Resume upload failed (${res.status})`,
				);
			}

			return res.json();
		},
	});
}
