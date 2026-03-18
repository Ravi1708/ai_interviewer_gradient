"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import ConsentDialog from "@/components/ConsentDialog";
import { useInterview } from "@/context/InterviewContext";
import { useEvaluateAnswer } from "@/lib/hooks/queries/useEvaluateAnswer";
import { useGenerateReport } from "@/lib/hooks/queries/useGenerateReport";
import { useTranscribeAnswer } from "@/lib/hooks/queries/useTranscribeAnswer";
import ProgressBar from "@/components/ProgressBar";
import LoadingSpinner from "@/components/LoadingSpinner";
import ErrorAlert from "@/components/ErrorAlert";
import type {
	EnhancedEvaluationScores,
	EnhancedEvaluation,
	AnswerRecord,
	EnhancedGenerateReportRequest,
} from "@/types/interview";

const scoreCriteria: { key: keyof EnhancedEvaluationScores; label: string }[] =
	[
		{ key: "technicalRelevance", label: "Technical Relevance" },
		{ key: "completeness", label: "Completeness" },
		{ key: "clarity", label: "Clarity" },
		{ key: "communicationQuality", label: "Communication" },
		{ key: "confidence", label: "Confidence" },
		{ key: "jdAlignment", label: "JD Alignment" },
	];

function EvaluationDisplay({ evaluation }: { evaluation: EnhancedEvaluation }) {
	const { scores, feedback, jdMatchAnalysis } = evaluation;

	return (
		<div className="space-y-4 rounded-lg border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-900">
			<h3 className="text-sm font-semibold text-gray-900 dark:text-white">
				Evaluation
			</h3>

			<div className="space-y-2">
				{scoreCriteria.map(({ key, label }) => {
					const value = scores[key];
					const pct = (value / 10) * 100;
					return (
						<div key={key} className="flex items-center gap-3">
							<span className="w-40 shrink-0 text-sm text-gray-600 dark:text-gray-400">
								{label}
							</span>
							<div className="h-2.5 flex-1 rounded-full bg-gray-200 dark:bg-gray-700">
								<div
									className="h-2.5 rounded-full bg-blue-600"
									style={{ width: `${pct}%` }}
								/>
							</div>
							<span className="w-8 text-right text-sm font-medium text-gray-900 dark:text-white">
								{value}
							</span>
						</div>
					);
				})}
			</div>

			<p className="text-sm text-gray-700 dark:text-gray-300">{feedback}</p>

			{jdMatchAnalysis && (
				<div className="space-y-2">
					<h4 className="text-sm font-medium text-gray-900 dark:text-white">
						JD Keyword Match
					</h4>
					<div className="grid gap-4 sm:grid-cols-2">
						<div>
							<p className="mb-1 text-xs font-medium text-green-700 dark:text-green-400">
								Addressed ({jdMatchAnalysis.addressedKeywords.length})
							</p>
							{jdMatchAnalysis.addressedKeywords.length > 0 ? (
								<div className="flex flex-wrap gap-1">
									{jdMatchAnalysis.addressedKeywords.map((kw) => (
										<span
											key={kw}
											className="rounded-full bg-green-100 px-2 py-0.5 text-xs text-green-800 dark:bg-green-900/30 dark:text-green-300"
										>
											{kw}
										</span>
									))}
								</div>
							) : (
								<p className="text-xs text-gray-500">None</p>
							)}
						</div>
						<div>
							<p className="mb-1 text-xs font-medium text-red-700 dark:text-red-400">
								Missed ({jdMatchAnalysis.missedKeywords.length})
							</p>
							{jdMatchAnalysis.missedKeywords.length > 0 ? (
								<div className="flex flex-wrap gap-1">
									{jdMatchAnalysis.missedKeywords.map((kw) => (
										<span
											key={kw}
											className="rounded-full bg-red-100 px-2 py-0.5 text-xs text-red-800 dark:bg-red-900/30 dark:text-red-300"
										>
											{kw}
										</span>
									))}
								</div>
							) : (
								<p className="text-xs text-gray-500">None</p>
							)}
						</div>
					</div>
				</div>
			)}
		</div>
	);
}

function getRecordingMimeType(): string {
	if (typeof window === "undefined" || typeof MediaRecorder === "undefined") {
		return "";
	}

	const candidates = [
		"audio/webm;codecs=opus",
		"audio/webm",
		"audio/mp4",
	];

	for (const candidate of candidates) {
		if (MediaRecorder.isTypeSupported(candidate)) {
			return candidate;
		}
	}

	return "";
}

export default function InterviewSessionPage() {
	const router = useRouter();
	const { state, setState, anonymousUserId } = useInterview();
	const {
		questions,
		currentQuestionIndex,
		resumeInput,
		jdInput,
		candidateName,
		answers,
		enhancedEvaluations,
		jdMatchAnalyses,
		enhancedSkillProfile,
		jdProfile,
		sessionId,
		interviewMode,
		consentGiven,
	} = state;
	const displayName = candidateName?.trim() || "there";
	const currentMode = interviewMode ?? "text";
	const activeSessionId = useMemo(
		() => sessionId ?? crypto.randomUUID(),
		[sessionId],
	);

	const [answerText, setAnswerText] = useState("");
	const [loadingMessage, setLoadingMessage] = useState("");
	const [error, setError] = useState<string | null>(null);
	const [followUp, setFollowUp] = useState<string | null>(null);
	const [isFollowUp, setIsFollowUp] = useState(false);
	const [lastEvaluation, setLastEvaluation] =
		useState<EnhancedEvaluation | null>(null);
	const [showGreeting, setShowGreeting] = useState(
		() => currentQuestionIndex === 0 && answers.length === 0,
	);
	const [showConsentDialog, setShowConsentDialog] = useState(false);
	const [isRecording, setIsRecording] = useState(false);
	const [recordingReady, setRecordingReady] = useState(false);
	const [recordingStatus, setRecordingStatus] = useState<string | null>(null);

	const mediaRecorderRef = useRef<MediaRecorder | null>(null);
	const mediaStreamRef = useRef<MediaStream | null>(null);
	const audioChunksRef = useRef<Blob[]>([]);
	const discardRecordingRef = useRef(false);

	const evaluateMutation = useEvaluateAnswer();
	const reportMutation = useGenerateReport();
	const transcribeMutation = useTranscribeAnswer();

	const isLoading =
		evaluateMutation.isPending ||
		reportMutation.isPending ||
		transcribeMutation.isPending;

	const [mounted, setMounted] = useState(false);
	useEffect(() => {
		setMounted(true);
	}, []);

	useEffect(() => {
		if (!sessionId) {
			setState({ sessionId: activeSessionId });
		}
	}, [activeSessionId, sessionId, setState]);

	useEffect(() => {
		if (currentMode === "audio" && !consentGiven) {
			setShowConsentDialog(true);
		}
	}, [consentGiven, currentMode]);

	useEffect(() => {
		return () => {
			stopMediaStream();
		};
	}, []);

	const currentQuestion = questions[currentQuestionIndex];
	const isLastQuestion = currentQuestionIndex >= questions.length - 1;
	const displayedQuestion = isFollowUp ? followUp! : currentQuestion?.text;
	const currentQuestionId =
		isFollowUp && answers[answers.length - 1]
			? answers[answers.length - 1].questionId
			: currentQuestion?.id ?? "";
	const transcriptReady = currentMode === "text" || recordingReady;

	function stopMediaStream() {
		mediaStreamRef.current?.getTracks().forEach((track) => track.stop());
		mediaStreamRef.current = null;
	}

	function resetAudioState() {
		setRecordingReady(false);
		setRecordingStatus(null);
		audioChunksRef.current = [];
		discardRecordingRef.current = false;
	}

	function buildReportPayload(
		updatedAnswers: AnswerRecord[],
		updatedEvaluations: EnhancedEvaluation[],
		updatedJdMatches: typeof jdMatchAnalyses,
	): EnhancedGenerateReportRequest {
		return {
			sessionId: activeSessionId,
			anonymousUserId,
			interviewMode: currentMode,
			questions: updatedAnswers.map((answer) => {
				const question = questions.find((item) => item.id === answer.questionId);
				return {
					question: question?.text ?? "",
					answer: answer.answerText,
				};
			}),
			evaluations: updatedEvaluations,
			skillProfile: enhancedSkillProfile!,
			jdProfile: jdProfile!,
			jdMatchAnalyses: updatedJdMatches,
			questionPlan: {
				questions: questions.map((question, index) => ({
					id: question.id,
					text: question.text,
					category:
						question.category === "behavioral"
							? "situational_behavioral"
							: question.category,
					orderIndex: index,
				})),
				hrCount: questions.filter((question) => question.category === "hr").length,
				technicalCount: questions.filter(
					(question) => question.category === "technical",
				).length,
				situationalBehavioralCount: questions.filter(
					(question) => question.category === "behavioral",
				).length,
			},
			answers: updatedAnswers,
			resumeText: resumeInput,
			jdText: jdInput,
		};
	}

	async function requestMicrophoneAccess() {
		if (
			typeof window === "undefined" ||
			!navigator.mediaDevices?.getUserMedia ||
			typeof MediaRecorder === "undefined"
		) {
			throw new Error(
				"Audio recording is not supported in this browser. Please use text mode instead.",
			);
		}

		const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
		stream.getTracks().forEach((track) => track.stop());
		setState({ consentGiven: true });
		setShowConsentDialog(false);
	}

	async function handleAcceptConsent() {
		try {
			await requestMicrophoneAccess();
			setError(null);
		} catch (err) {
			const message =
				err instanceof Error
					? err.message.includes("denied") ||
						err.message.includes("Permission")
						? "Microphone access was denied. Allow microphone access or switch to text mode."
						: err.message
					: "Unable to access your microphone. Please use text mode instead.";
			setError(message);
			setShowConsentDialog(false);
		}
	}

	function handleDeclineConsent() {
		setShowConsentDialog(false);
		setState({ interviewMode: "text", consentGiven: false });
	}

	async function startRecording() {
		try {
			if (
				typeof window === "undefined" ||
				!navigator.mediaDevices?.getUserMedia ||
				typeof MediaRecorder === "undefined"
			) {
				throw new Error(
					"Audio recording is not supported in this browser. Please use text mode instead.",
				);
			}

			if (!consentGiven) {
				setShowConsentDialog(true);
				return;
			}

			const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
			const mimeType = getRecordingMimeType();
			const recorder = mimeType
				? new MediaRecorder(stream, { mimeType })
				: new MediaRecorder(stream);

			mediaStreamRef.current = stream;
			mediaRecorderRef.current = recorder;
			audioChunksRef.current = [];
			discardRecordingRef.current = false;
			setAnswerText("");
			setRecordingReady(false);
			setRecordingStatus("Recording in progress...");
			setError(null);

			recorder.ondataavailable = (event) => {
				if (event.data.size > 0) {
					audioChunksRef.current.push(event.data);
				}
			};

			recorder.onstop = async () => {
				stopMediaStream();
				setIsRecording(false);

				if (discardRecordingRef.current) {
					resetAudioState();
					return;
				}

				const audioBlob = new Blob(audioChunksRef.current, {
					type: recorder.mimeType || "audio/webm",
				});
				audioChunksRef.current = [];

				if (audioBlob.size < 1024) {
					setRecordingStatus(null);
					setError(
						"Recording was too short or empty. Please record a longer answer.",
					);
					return;
				}

				try {
					setLoadingMessage("Transcribing your answer…");
					setRecordingStatus("Transcribing your answer...");
					const result = await transcribeMutation.mutateAsync({
						sessionId: activeSessionId,
						questionId: currentQuestionId,
						audio: audioBlob,
					});
					setAnswerText(result.transcript);
					setRecordingReady(true);
					setRecordingStatus("Transcript ready. Review and edit before submitting.");
				} catch (err) {
					const message =
						err instanceof Error
							? err.message
							: "Transcription failed. Please try recording again.";
					setRecordingStatus(null);
					setError(message);
				}
			};

			recorder.start();
			setIsRecording(true);
		} catch (err) {
			stopMediaStream();
			setIsRecording(false);
			const message =
				err instanceof Error
					? err.message.includes("denied") ||
						err.message.includes("Permission")
						? "Microphone access was denied. Allow access or switch to text mode."
						: err.message
					: "Unable to start recording. Please try again.";
			setError(message);
		}
	}

	function stopRecording() {
		const recorder = mediaRecorderRef.current;
		if (!recorder || recorder.state === "inactive") {
			return;
		}
		recorder.stop();
	}

	function cancelRecording() {
		discardRecordingRef.current = true;
		setAnswerText("");
		setRecordingReady(false);
		setRecordingStatus("Recording canceled.");
		stopRecording();
	}

	async function submitAnswer() {
		if (!answerText.trim()) return;
		if (!jdProfile || !enhancedSkillProfile) {
			setError("Missing interview data. Please start from the beginning.");
			return;
		}

		setError(null);
		setLastEvaluation(null);

		try {
			if (isFollowUp) {
				const updatedAnswers = [...answers];
				const lastAnswer = updatedAnswers[updatedAnswers.length - 1];
				if (lastAnswer) {
					lastAnswer.followUpQuestion = followUp!;
					lastAnswer.followUpAnswer = answerText.trim();
				}
				setState({ answers: updatedAnswers });

				setLoadingMessage("Evaluating your follow-up answer…");
				await evaluateMutation.mutateAsync({
					question: followUp!,
					answer: answerText.trim(),
					resumeText: resumeInput,
					jdText: jdInput,
					jdProfile,
					questionId: answers[answers.length - 1]?.questionId,
				});

				setFollowUp(null);
				setIsFollowUp(false);
				setAnswerText("");
				setShowGreeting(false);
				resetAudioState();

				if (isLastQuestion) {
					setLoadingMessage("Generating your interview report…");
					const reportResult = await reportMutation.mutateAsync(
						buildReportPayload(
							updatedAnswers,
							enhancedEvaluations,
							jdMatchAnalyses,
						),
					);
					setState({ enhancedReport: reportResult.report });
					router.push("/report");
					return;
				}

				setState({
					currentQuestionIndex: currentQuestionIndex + 1,
				});
				return;
			}

			setLoadingMessage("Evaluating your answer…");
			const newAnswer: AnswerRecord = {
				questionId: currentQuestion.id,
				answerText: answerText.trim(),
			};
			const updatedAnswers = [...answers, newAnswer];
			setState({ answers: updatedAnswers });

			const evalResult = await evaluateMutation.mutateAsync({
				question: currentQuestion.text,
				answer: answerText.trim(),
				resumeText: resumeInput,
				jdText: jdInput,
				jdProfile,
				questionId: currentQuestion.id,
			});

			let updatedEvaluations = [...enhancedEvaluations];
			let updatedJdMatches = [...jdMatchAnalyses];

			if (evalResult) {
				const newEval: EnhancedEvaluation = {
					questionId: currentQuestion.id,
					scores: evalResult.scores,
					feedback: evalResult.feedback,
					jdMatchAnalysis: evalResult.jdMatchAnalysis,
				};
				updatedEvaluations = [...enhancedEvaluations, newEval];
				updatedJdMatches = [...jdMatchAnalyses, evalResult.jdMatchAnalysis];
				setState({
					enhancedEvaluations: updatedEvaluations,
					jdMatchAnalyses: updatedJdMatches,
				});
				setLastEvaluation(newEval);

				if (evalResult.followUpQuestion) {
					setFollowUp(evalResult.followUpQuestion);
					setIsFollowUp(true);
					setAnswerText("");
					setShowGreeting(false);
					resetAudioState();
					return;
				}
			}

			setAnswerText("");
			setShowGreeting(false);
			resetAudioState();

			if (isLastQuestion) {
				setLoadingMessage("Generating your interview report…");
				const reportResult = await reportMutation.mutateAsync(
					buildReportPayload(updatedAnswers, updatedEvaluations, updatedJdMatches),
				);
				setState({ enhancedReport: reportResult.report });
				router.push("/report");
				return;
			}
		} catch (err) {
			const message =
				err instanceof Error
					? err.message
					: "Something went wrong. Please try again.";
			setError(message);
			console.error("Interview error:", err);
		}
	}

	function handleNextQuestion() {
		setLastEvaluation(null);
		setAnswerText("");
		resetAudioState();
		setState({ currentQuestionIndex: currentQuestionIndex + 1 });
	}

	if (!mounted) {
		return null;
	}

	if (!questions || questions.length === 0) {
		return (
			<div className="flex min-h-screen items-start justify-center bg-gray-50 px-4 py-12 dark:bg-gray-950">
				<div className="w-full max-w-2xl">
					<ErrorAlert
						message="No interview questions found. Please go back and generate questions first."
						onRetry={() => router.push("/input")}
					/>
				</div>
			</div>
		);
	}

	return (
		<div className="flex min-h-screen items-start justify-center bg-gray-50 px-4 py-12 dark:bg-gray-950">
			{showConsentDialog && currentMode === "audio" && (
				<ConsentDialog
					onAccept={handleAcceptConsent}
					onDecline={handleDeclineConsent}
				/>
			)}

			<div className="w-full max-w-2xl space-y-6">
				<ProgressBar current={currentQuestionIndex + 1} total={questions.length} />

				{showGreeting && (
					<div className="rounded-lg border border-blue-200 bg-blue-50 p-4 text-blue-800 dark:border-blue-800 dark:bg-blue-950 dark:text-blue-200">
						<p className="font-medium">
							Welcome, {displayName}! I&apos;ll be asking you a series of
							questions. Take your time and answer as thoroughly as you can.
						</p>
					</div>
				)}

				{error && <ErrorAlert message={error} onRetry={() => setError(null)} />}

				{isLoading ? (
					<LoadingSpinner message={loadingMessage} />
				) : lastEvaluation && !isFollowUp ? (
					<>
						<EvaluationDisplay evaluation={lastEvaluation} />
						{!isLastQuestion && (
							<button
								onClick={handleNextQuestion}
								className="w-full rounded-lg bg-blue-600 px-6 py-3 font-semibold text-white shadow transition-colors hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 dark:focus:ring-offset-gray-950"
							>
								Next Question
							</button>
						)}
						{isLastQuestion && (
							<button
								onClick={() => router.push("/report")}
								className="w-full rounded-lg bg-blue-600 px-6 py-3 font-semibold text-white shadow transition-colors hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 dark:focus:ring-offset-gray-950"
							>
								View Report
							</button>
						)}
					</>
				) : (
					<>
						<div className="space-y-2">
							{isFollowUp && (
								<span className="inline-block rounded bg-yellow-100 px-2 py-0.5 text-xs font-medium text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200">
									Follow-up Question
								</span>
							)}
							{!isFollowUp && currentQuestion && (
								<span className="inline-block rounded bg-gray-200 px-2 py-0.5 text-xs font-medium text-gray-600 dark:bg-gray-700 dark:text-gray-300">
									{currentQuestion.category === "behavioral" ||
									(currentQuestion.category as string) ===
										"situational_behavioral"
										? "Situational / Behavioral"
										: currentQuestion.category.charAt(0).toUpperCase() +
											currentQuestion.category.slice(1)}
								</span>
							)}
							<h2 className="text-lg font-semibold text-gray-900 dark:text-white">
								{displayedQuestion}
							</h2>
							{currentMode === "audio" && (
								<p className="text-sm text-gray-600 dark:text-gray-400">
									Record your answer, review the transcript, and edit it before
									submitting.
								</p>
							)}
						</div>

						<div className="space-y-3">
							{currentMode === "audio" && (
								<div className="rounded-lg border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-900">
									<div className="flex flex-wrap gap-3">
										{!isRecording ? (
											<button
												onClick={startRecording}
												className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-blue-700"
											>
												{recordingReady ? "Record Again" : "Answer"}
											</button>
										) : (
											<>
												<button
													onClick={stopRecording}
													className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-red-700"
												>
													Stop Recording
												</button>
												<button
													onClick={cancelRecording}
													className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-semibold text-gray-700 transition-colors hover:bg-gray-100 dark:border-gray-600 dark:text-gray-200 dark:hover:bg-gray-800"
												>
													Cancel Recording
												</button>
											</>
										)}
									</div>
									{recordingStatus && (
										<p className="mt-3 text-sm text-gray-600 dark:text-gray-400">
											{recordingStatus}
										</p>
									)}
								</div>
							)}

							<label htmlFor="answer-input" className="sr-only">
								Your answer
							</label>
							<textarea
								id="answer-input"
								rows={6}
								className="w-full rounded-lg border border-gray-300 bg-white p-3 text-gray-900 placeholder-gray-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:cursor-not-allowed disabled:bg-gray-100 dark:border-gray-600 dark:bg-gray-800 dark:text-white dark:placeholder-gray-500 dark:disabled:bg-gray-900"
								placeholder={
									currentMode === "audio"
										? "Your transcript will appear here after recording..."
										: "Type your answer here…"
								}
								value={answerText}
								onChange={(event) => setAnswerText(event.target.value)}
								disabled={currentMode === "audio" && !transcriptReady}
							/>
							<button
								onClick={submitAnswer}
								disabled={!answerText.trim()}
								className="w-full rounded-lg bg-blue-600 px-6 py-3 font-semibold text-white shadow transition-colors hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 dark:focus:ring-offset-gray-950"
							>
								{isLastQuestion && !isFollowUp
									? "Submit & View Report"
									: "Submit Answer"}
							</button>
						</div>
					</>
				)}
			</div>
		</div>
	);
}
