"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useInterview } from "@/context/InterviewContext";
import { useEvaluateAnswer } from "@/lib/hooks/queries/useEvaluateAnswer";
import { useGenerateReport } from "@/lib/hooks/queries/useGenerateReport";
import ProgressBar from "@/components/ProgressBar";
import LoadingSpinner from "@/components/LoadingSpinner";
import ErrorAlert from "@/components/ErrorAlert";
import type {
	EnhancedEvaluationScores,
	EnhancedEvaluation,
	AnswerRecord,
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

			{/* 6-criteria scores */}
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

			{/* Feedback */}
			<p className="text-sm text-gray-700 dark:text-gray-300">
				{feedback}
			</p>

			{/* JD Match Analysis */}
			{jdMatchAnalysis && (
				<div className="space-y-2">
					<h4 className="text-sm font-medium text-gray-900 dark:text-white">
						JD Keyword Match
					</h4>
					<div className="grid gap-4 sm:grid-cols-2">
						<div>
							<p className="mb-1 text-xs font-medium text-green-700 dark:text-green-400">
								Addressed (
								{jdMatchAnalysis.addressedKeywords.length})
							</p>
							{jdMatchAnalysis.addressedKeywords.length > 0 ? (
								<div className="flex flex-wrap gap-1">
									{jdMatchAnalysis.addressedKeywords.map(
										(kw) => (
											<span
												key={kw}
												className="rounded-full bg-green-100 px-2 py-0.5 text-xs text-green-800 dark:bg-green-900/30 dark:text-green-300"
											>
												{kw}
											</span>
										),
									)}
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
									{jdMatchAnalysis.missedKeywords.map(
										(kw) => (
											<span
												key={kw}
												className="rounded-full bg-red-100 px-2 py-0.5 text-xs text-red-800 dark:bg-red-900/30 dark:text-red-300"
											>
												{kw}
											</span>
										),
									)}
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
	} = state;
	const displayName = candidateName?.trim() || "there";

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

	// Hooks for API calls
	const evaluateMutation = useEvaluateAnswer();
	const reportMutation = useGenerateReport();

	// Determine overall loading state
	const isLoading = evaluateMutation.isPending || reportMutation.isPending;

	// Hydration guard — avoid SSR/client mismatch caused by sessionStorage
	const [mounted, setMounted] = useState(false);
	useEffect(() => {
		setMounted(true);
	}, []);

	const currentQuestion = questions[currentQuestionIndex];
	const isLastQuestion = currentQuestionIndex >= questions.length - 1;

	async function handleSubmit() {
		if (!answerText.trim()) return;
		// Validate required state
		if (!jdProfile || !enhancedSkillProfile) {
			setError(
				"Missing interview data. Please start from the beginning.",
			);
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
				const evalResult = await evaluateMutation.mutateAsync({
					question: followUp!,
					answer: answerText.trim(),
					resumeText: resumeInput,
					jdText: jdInput,
					jdProfile: jdProfile,
					questionId: answers[answers.length - 1]?.questionId,
				});

				setFollowUp(null);
				setIsFollowUp(false);
				setAnswerText("");
				setShowGreeting(false);

				if (isLastQuestion) {
					setLoadingMessage("Generating your interview report…");
					const reportResult = await reportMutation.mutateAsync({
						sessionId: sessionId ?? crypto.randomUUID(),
						anonymousUserId,
						interviewMode: "text",
						questions: updatedAnswers.map((a) => {
							const q = questions.find(
								(q) => q.id === a.questionId,
							);
							return {
								question: q?.text ?? "",
								answer: a.answerText,
							};
						}),
						evaluations: enhancedEvaluations,
						skillProfile: enhancedSkillProfile,
						jdProfile: jdProfile,
						jdMatchAnalyses: jdMatchAnalyses,
						questionPlan: {
							questions: questions.map((q, i) => ({
								id: q.id,
								text: q.text,
								category:
									q.category === "behavioral"
										? "situational_behavioral"
										: q.category,
								orderIndex: i,
							})),
							hrCount: questions.filter((q) => q.category === "hr")
								.length,
							technicalCount: questions.filter(
								(q) => q.category === "technical",
							).length,
							situationalBehavioralCount: questions.filter(
								(q) => q.category === "behavioral",
							).length,
						},
						answers: updatedAnswers,
						resumeText: resumeInput,
						jdText: jdInput,
					});
					setState({ enhancedReport: reportResult.report });
					router.push("/report");
					return;
				}

				setState({
					currentQuestionIndex: currentQuestionIndex + 1,
				});
				return;
			}

			// Regular question answer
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
				jdProfile: jdProfile,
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
				updatedJdMatches = [
					...jdMatchAnalyses,
					evalResult.jdMatchAnalysis,
				];
				setState({
					enhancedEvaluations: updatedEvaluations,
					jdMatchAnalyses: updatedJdMatches,
				});
				setLastEvaluation(newEval);

				// Handle follow-up question
				if (evalResult.followUpQuestion) {
					setFollowUp(evalResult.followUpQuestion);
					setIsFollowUp(true);
					setAnswerText("");
					setShowGreeting(false);
					return;
				}
			}

			setAnswerText("");
			setShowGreeting(false);

			if (isLastQuestion) {
				setLoadingMessage("Generating your interview report…");
				const reportResult = await reportMutation.mutateAsync({
					sessionId: sessionId ?? crypto.randomUUID(),
					anonymousUserId,
					interviewMode: "text",
					questions: updatedAnswers.map((a) => {
						const q = questions.find((q) => q.id === a.questionId);
						return {
							question: q?.text ?? "",
							answer: a.answerText,
						};
					}),
					evaluations: updatedEvaluations,
					skillProfile: enhancedSkillProfile,
					jdProfile: jdProfile,
					jdMatchAnalyses: updatedJdMatches,
					questionPlan: {
						questions: questions.map((q, i) => ({
							id: q.id,
							text: q.text,
							category:
								q.category === "behavioral"
									? "situational_behavioral"
									: q.category,
							orderIndex: i,
						})),
						hrCount: questions.filter((q) => q.category === "hr")
							.length,
						technicalCount: questions.filter(
							(q) => q.category === "technical",
						).length,
						situationalBehavioralCount: questions.filter(
							(q) => q.category === "behavioral",
						).length,
					},
					answers: updatedAnswers,
					resumeText: resumeInput,
					jdText: jdInput,
				});
				setState({ enhancedReport: reportResult.report });
				router.push("/report");
				return;
			}

			// Brief pause to let user see evaluation before advancing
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
		setState({ currentQuestionIndex: currentQuestionIndex + 1 });
	}

	const displayedQuestion = isFollowUp ? followUp! : currentQuestion?.text;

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
			<div className="w-full max-w-2xl space-y-6">
				<ProgressBar
					current={currentQuestionIndex + 1}
					total={questions.length}
				/>

				{showGreeting && (
					<div className="rounded-lg border border-blue-200 bg-blue-50 p-4 text-blue-800 dark:border-blue-800 dark:bg-blue-950 dark:text-blue-200">
						<p className="font-medium">
							Welcome, {displayName}! I&apos;ll be asking you a
							series of questions. Take your time and answer as
							thoroughly as you can.
						</p>
					</div>
				)}

				{error && (
					<ErrorAlert
						message={error}
						onRetry={() => {
							setError(null);
						}}
					/>
				)}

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
									{currentQuestion.category ===
										"behavioral" ||
									(currentQuestion.category as string) ===
										"situational_behavioral"
										? "Situational / Behavioral"
										: currentQuestion.category
												.charAt(0)
												.toUpperCase() +
											currentQuestion.category.slice(1)}
								</span>
							)}
							<h2 className="text-lg font-semibold text-gray-900 dark:text-white">
								{displayedQuestion}
							</h2>
						</div>

						<div className="space-y-3">
							<label htmlFor="answer-input" className="sr-only">
								Your answer
							</label>
							<textarea
								id="answer-input"
								rows={6}
								className="w-full rounded-lg border border-gray-300 bg-white p-3 text-gray-900 placeholder-gray-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:border-gray-600 dark:bg-gray-800 dark:text-white dark:placeholder-gray-500"
								placeholder="Type your answer here…"
								value={answerText}
								onChange={(e) => setAnswerText(e.target.value)}
							/>
							<button
								onClick={handleSubmit}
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
