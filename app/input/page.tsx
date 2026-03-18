"use client"

import { useState, useRef } from "react"
import { useRouter } from "next/navigation"
import { useInterview } from "@/context/InterviewContext"
import { extractTextFromPdf } from "@/lib/pdfExtract"
import { useUploadResume } from "@/lib/hooks/queries/useUploadResume"
import { useAnalyzeResume } from "@/lib/hooks/queries/useAnalyzeResume"
import { useAnalyzeJD } from "@/lib/hooks/queries/useAnalyzeJD"
import type { AnalyzeResumeRequest } from "@/types/interview"
import LoadingSpinner from "@/components/LoadingSpinner"
import ErrorAlert from "@/components/ErrorAlert"
import { Button } from "@/components/ui/button"
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card"
import { Textarea } from "@/components/ui/textarea"

const REACT_INTERVIEW_MOCK = {
	candidateName: "Riya Sharma",
	resume: `Riya Sharma
Frontend Engineer (React.js)

Summary
Frontend engineer with 3.5 years of experience building React and TypeScript applications for SaaS products. Focused on performance, reusable component architecture, and accessible UI systems.

Experience
Frontend Engineer - PixelForge Labs (2023-Present)
- Led migration from CRA to Next.js App Router, reducing page load time by 32%.
- Built a design-system layer with reusable React components and Tailwind primitives.
- Introduced React Query caching strategies that reduced duplicate API calls by ~45%.

Software Engineer - BrightCart (2022-2023)
- Developed checkout flows in React and Redux with analytics instrumentation.
- Implemented lazy loading and route-based splitting across customer dashboards.
- Collaborated with backend teams on API contracts and error-handling patterns.

Projects
- Interview Coach UI: Real-time transcript panel with optimistic updates in React Query.
- Component Playground: Internal Storybook setup for visual regression checks.

Core Skills
React.js, TypeScript, JavaScript (ES6+), Next.js, Redux Toolkit, React Query, REST APIs, Jest, React Testing Library, Tailwind CSS, Git, CI/CD`,
	jobDescription: `Role: React.js Frontend Developer - SaaS Platform
Location: Bengaluru (Hybrid)
Experience: 2-5 years
Domain: B2B SaaS / Analytics / Enterprise Software

About Our Product
We are building a modern B2B SaaS analytics platform that helps enterprises monitor and optimize their cloud infrastructure. Our customers are DevOps teams and enterprise architects who require real-time data visualization, multi-tenant support, and compliance with enterprise security standards.

We are looking for a React.js Frontend Developer to build responsive, accessible, and high-performance web applications for our SaaS product.

Responsibilities
- Build and maintain scalable React components for real-time analytics dashboards using TypeScript.
- Translate product requirements into clean, reusable UI architecture following enterprise design patterns.
- Optimize rendering performance, bundle size, and Core Web Vitals for multi-tenant SaaS applications.
- Implement data visualization components for large datasets with proper caching and pagination strategies.
- Work closely with designers, backend engineers, and product managers to deliver features end-to-end.
- Write unit/integration tests and contribute to code reviews with focus on enterprise-grade reliability.
- Ensure compliance with data security and privacy requirements in the analytics domain.

Must Have Skills
- Strong React.js fundamentals (hooks, lifecycle, state management) for SaaS applications.
- TypeScript proficiency for large, mission-critical codebases.
- Experience with Next.js, REST API integration, GraphQL, and client-side caching strategies.
- Knowledge of testing tools (Jest, React Testing Library) with test coverage standards.
- Good understanding of accessibility (WCAG 2.1 AA) and responsive design for enterprise users.
- Experience building dashboards or data visualization components.
- Understanding of multi-tenant SaaS architecture and security considerations.

Good to Have
- Experience with Redux Toolkit or Zustand for complex state management in analytics applications.
- Familiarity with CI/CD workflows, frontend observability, and error tracking (e.g., Sentry).
- Exposure to performance profiling using Lighthouse and DevTools for large-scale applications.
- Knowledge of enterprise security standards (SSO, RBAC, SOC 2 compliance).
- Experience with real-time data updates using WebSockets or Server-Sent Events.
- Familiarity with design systems and component libraries in enterprise environments.`,
}

export default function InputPage() {
	const router = useRouter()
	const { state, setState } = useInterview()
	const fileInputRef = useRef<HTMLInputElement>(null)
	const initialCounts = state.requestedQuestionCounts

	const [candidateName, setCandidateName] = useState("")
	const [resume, setResume] = useState("")
	const [jobDescription, setJobDescription] = useState("")
	const [hrCount, setHrCount] = useState(initialCounts.hrCount)
	const [technicalCount, setTechnicalCount] = useState(
		initialCounts.technicalCount,
	)
	const [situationalBehavioralCount, setSituationalBehavioralCount] = useState(
		initialCounts.situationalBehavioralCount,
	)
	const [askFollowUps, setAskFollowUps] = useState(state.askFollowUps)
	const [uploadedFile, setUploadedFile] = useState<File | null>(null)
	const [uploadedFileName, setUploadedFileName] = useState<string | null>(null)
	const [errors, setErrors] = useState<{
		candidateName?: string
		resume?: string
		jd?: string
	}>({})
	const [loadingMessage, setLoadingMessage] = useState("")

	const uploadResume = useUploadResume()
	const analyzeResume = useAnalyzeResume()
	const analyzeJD = useAnalyzeJD()

	// Determine overall loading state
	const isLoading =
		uploadResume.isPending || analyzeResume.isPending || analyzeJD.isPending

	// Get error from any of the mutations
	const apiError =
		uploadResume.error?.message ||
		analyzeResume.error?.message ||
		analyzeJD.error?.message ||
		null

	function validate(): boolean {
		const next: {
			candidateName?: string
			resume?: string
			jd?: string
		} = {}
		if (!candidateName.trim()) next.candidateName = "Candidate name is required"
		if (!resume.trim() && !uploadedFile) next.resume = "Resume is required"
		if (!jobDescription.trim()) next.jd = "Job description is required"
		setErrors(next)
		return Object.keys(next).length === 0
	}

	function loadMockData() {
		setCandidateName(REACT_INTERVIEW_MOCK.candidateName)
		setResume(REACT_INTERVIEW_MOCK.resume)
		setJobDescription(REACT_INTERVIEW_MOCK.jobDescription)
		handleRemoveFile()
		setErrors({})
	}

	function clearAllFields() {
		setCandidateName("")
		setResume("")
		setJobDescription("")
		handleRemoveFile()
		setErrors({})
	}

	async function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
		const file = e.target.files?.[0]
		if (!file) return

		try {
			if (file.type === "application/pdf" || file.name.endsWith(".pdf")) {
				const text = await extractTextFromPdf(file)
				setResume(text)
			} else {
				const text = await file.text()
				setResume(text)
			}
			setUploadedFile(file)
			setUploadedFileName(file.name)
		} catch {
			analyzeResume.reset()
			analyzeJD.reset()
			setLoadingMessage(
				"Failed to read the uploaded file. Please try pasting your resume instead.",
			)
		}
	}

	function handleRemoveFile() {
		setUploadedFile(null)
		setUploadedFileName(null)
		if (fileInputRef.current) fileInputRef.current.value = ""
	}

	async function handleSubmit() {
		if (!validate()) return

		const normalizedCounts = {
			hrCount: Math.min(10, Math.max(1, hrCount)),
			technicalCount: Math.min(10, Math.max(1, technicalCount)),
			situationalBehavioralCount: Math.min(
				10,
				Math.max(1, situationalBehavioralCount),
			),
		}

		uploadResume.reset()
		analyzeResume.reset()
		analyzeJD.reset()
		setLoadingMessage("")

		setState({
			candidateName: candidateName.trim(),
			resumeInput: resume,
			jdInput: jobDescription,
			requestedQuestionCounts: normalizedCounts,
			askFollowUps,
			questions: [],
			currentQuestionIndex: 0,
			answers: [],
			evaluations: [],
			report: null,
			jdMatchAnalyses: [],
			enhancedEvaluations: [],
			enhancedReport: null,
			sessionId: null,
			interviewMode: null,
		})

		try {
			let fileRef: string | null = null

			// Step 1: Upload file if provided
			if (uploadedFile) {
				setLoadingMessage("Uploading resume...")
				const uploadResult = await uploadResume.mutateAsync(uploadedFile)
				fileRef = uploadResult.fileRef
			}

			// Step 2: Analyze resume
			setLoadingMessage("Analyzing resume...")
			const resumePayload: AnalyzeResumeRequest = {}
			if (fileRef) {
				resumePayload.fileRef = fileRef
			}
			if (resume.trim()) {
				resumePayload.resumeText = resume
			}

			const resumeResult = await analyzeResume.mutateAsync(resumePayload)
			const skillProfile = resumeResult.skillProfile

			// Step 3: Analyze JD
			setLoadingMessage("Analyzing job description...")
			const jdResult = await analyzeJD.mutateAsync({
				jdText: jobDescription,
			})
			const jdProfile = jdResult.jdProfile

			// Step 4: Update context and navigate
			setState({
				enhancedSkillProfile: skillProfile,
				jdProfile,
			})
			router.push("/questions")
		} catch (err) {
			// Error is automatically captured in the mutation error state
			console.error("Error during submission:", err)
		} finally {
			setLoadingMessage("")
		}
	}

	const resumeWordCount = resume.trim() ? resume.trim().split(/\s+/).length : 0
	const jdWordCount = jobDescription.trim()
		? jobDescription.trim().split(/\s+/).length
		: 0
	const totalQuestions = hrCount + technicalCount + situationalBehavioralCount
	const estimatedDurationMinutes = Math.ceil(totalQuestions * 1.5)

	return (
		<div className="min-h-screen bg-[radial-gradient(circle_at_top,#dbeafe_0%,#f8fafc_36%,#f8fafc_100%)] px-4 py-10 dark:bg-gray-950">
			<div className="mx-auto w-full max-w-4xl space-y-6">
				<div className="space-y-2 text-center">
					<h1 className="text-3xl font-semibold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
						Create a Focused Mock Interview
					</h1>
					<p className="mx-auto max-w-2xl text-sm text-slate-600 dark:text-slate-400 sm:text-base">
						Add your details, resume context, and job description to generate a
						tailored interview flow.
					</p>
				</div>

				<Card className="border-slate-200 bg-white/95 shadow-xl shadow-slate-200/50 backdrop-blur dark:border-slate-800 dark:bg-slate-900/95 dark:shadow-none">
					<CardHeader className="space-y-3 border-b border-slate-100 pb-5 dark:border-slate-800">
						<div className="flex flex-wrap items-center justify-between gap-3">
							<div>
								<CardTitle className="text-lg text-slate-900 dark:text-white">
									Candidate Intake
								</CardTitle>
								<CardDescription className="mt-1 text-sm">
									Use mock data for a quick preview, or fill your own profile.
								</CardDescription>
							</div>
							<div className="flex flex-wrap items-center gap-2">
								<Button type="button" variant="outline" onClick={loadMockData}>
									Load React.js Mock Data
								</Button>
								<Button type="button" variant="ghost" onClick={clearAllFields}>
									Clear
								</Button>
							</div>
						</div>
					</CardHeader>
					<CardContent className="space-y-8">
						{apiError && (
							<ErrorAlert message={apiError} onRetry={handleSubmit} />
						)}

						{/* Candidate Section */}
						<div className="rounded-xl border border-slate-200 bg-slate-50/60 p-4 dark:border-slate-800 dark:bg-slate-900/40">
							<div className="space-y-2">
								<label
									htmlFor="candidate-name"
									className="text-sm font-semibold text-slate-900 dark:text-slate-100"
								>
									Name <span className="text-rose-500">*</span>
								</label>
								<input
									id="candidate-name"
									type="text"
									value={candidateName}
									onChange={(e) => setCandidateName(e.target.value)}
									placeholder="Enter your full name"
									className="mt-2 flex h-11 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 ring-offset-background placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:ring-offset-2 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500"
									aria-invalid={!!errors.candidateName}
									aria-describedby={
										errors.candidateName ? "candidate-name-error" : undefined
									}
								/>
								{errors.candidateName && (
									<p
										id="candidate-name-error"
										className="text-sm font-medium text-destructive"
									>
										{errors.candidateName}
									</p>
								)}
							</div>
						</div>

						{/* Resume Section */}
						<div className="grid gap-6 lg:grid-cols-2">
							<div className="space-y-3">
								<div className="flex items-center justify-between">
									<label
										htmlFor="resume"
										className="text-sm font-semibold text-slate-900 dark:text-slate-100"
									>
										Resume <span className="text-rose-500">*</span>
									</label>
									<span className="text-xs text-slate-500 dark:text-slate-400">
										{resumeWordCount} words
									</span>
								</div>
								<p className="text-sm text-slate-600 dark:text-slate-400">
									Paste resume text for richer context extraction.
								</p>
								<Textarea
									id="resume"
									rows={12}
									value={resume}
									onChange={(e) => setResume(e.target.value)}
									placeholder="Paste your resume content here..."
									className="rounded-lg border-slate-300 bg-white text-slate-900 placeholder:text-slate-400 focus-visible:ring-sky-500 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500"
									aria-invalid={!!errors.resume}
									aria-describedby={errors.resume ? "resume-error" : undefined}
								/>
								{errors.resume && (
									<p
										id="resume-error"
										className="text-sm font-medium text-destructive"
									>
										{errors.resume}
									</p>
								)}
							</div>

							<div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-900/40">
								<div className="space-y-3">
									<p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
										Upload Resume File
									</p>
									<p className="text-sm text-slate-600 dark:text-slate-400">
										Prefer uploading? We support clean PDF and TXT files.
									</p>
									<Button
										type="button"
										variant="outline"
										onClick={() => fileInputRef.current?.click()}
									>
										Choose File
									</Button>
									<p className="text-xs text-slate-500 dark:text-slate-400">
										Accepted formats: PDF, TXT
									</p>
									<input
										ref={fileInputRef}
										id="file-upload"
										type="file"
										accept=".txt,.pdf,text/plain,application/pdf"
										onChange={handleFileUpload}
										className="sr-only"
									/>
									{uploadedFileName ? (
										<div className="inline-flex max-w-full items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-sm text-emerald-800 dark:border-emerald-900/40 dark:bg-emerald-950/40 dark:text-emerald-300">
											<span className="truncate">{uploadedFileName}</span>
											<button
												type="button"
												onClick={handleRemoveFile}
												className="rounded p-0.5 text-emerald-700 transition-colors hover:bg-emerald-100 hover:text-red-500 dark:text-emerald-300 dark:hover:bg-emerald-900/40"
												aria-label={`Remove uploaded file ${uploadedFileName}`}
											>
												<svg
													className="h-4 w-4"
													fill="none"
													viewBox="0 0 24 24"
													stroke="currentColor"
													aria-hidden="true"
												>
													<path
														strokeLinecap="round"
														strokeLinejoin="round"
														strokeWidth={2}
														d="M6 18L18 6M6 6l12 12"
													/>
												</svg>
											</button>
										</div>
									) : (
										<p className="text-xs text-slate-500 dark:text-slate-400">
											No file selected
										</p>
									)}
								</div>
							</div>
						</div>

						{/* Job Description Section */}
						<div className="space-y-3">
							<div className="flex items-center justify-between">
								<label
									htmlFor="jd"
									className="text-sm font-semibold text-slate-900 dark:text-slate-100"
								>
									Job Description <span className="text-rose-500">*</span>
								</label>
								<span className="text-xs text-slate-500 dark:text-slate-400">
									{jdWordCount} words
								</span>
							</div>
							<p className="text-sm text-slate-600 dark:text-slate-400">
								Paste the exact role requirements to improve question alignment.
							</p>
							<Textarea
								id="jd"
								rows={12}
								value={jobDescription}
								onChange={(e) => setJobDescription(e.target.value)}
								placeholder="Paste the job description here..."
								className="rounded-lg border-slate-300 bg-white text-slate-900 placeholder:text-slate-400 focus-visible:ring-sky-500 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500"
								aria-invalid={!!errors.jd}
								aria-describedby={errors.jd ? "jd-error" : undefined}
							/>
							{errors.jd && (
								<p
									id="jd-error"
									className="text-sm font-medium text-destructive"
								>
									{errors.jd}
								</p>
							)}
						</div>

						{/* Interview Settings */}
						<div className="space-y-4 rounded-xl border border-slate-200 bg-slate-50/80 p-4 dark:border-slate-800 dark:bg-slate-900/40">
							<div className="space-y-1">
								<h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
									Interview Settings
								</h2>
								<p className="text-xs text-slate-600 dark:text-slate-400">
									Choose how many questions to generate in each category.
								</p>
							</div>

							<div className="grid gap-4 sm:grid-cols-3">
								<div className="space-y-2">
									<label
										htmlFor="hr-count"
										className="text-xs font-medium text-slate-700 dark:text-slate-300"
									>
										HR
									</label>
									<input
										id="hr-count"
										type="number"
										min={1}
										max={10}
										value={hrCount}
										onChange={(e) =>
											setHrCount(
												Math.min(10, Math.max(1, Number(e.target.value || 1))),
											)
										}
										className="h-10 w-full rounded-md border border-slate-300 bg-white px-3 text-sm text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
									/>
								</div>
								<div className="space-y-2">
									<label
										htmlFor="technical-count"
										className="text-xs font-medium text-slate-700 dark:text-slate-300"
									>
										Technical
									</label>
									<input
										id="technical-count"
										type="number"
										min={1}
										max={10}
										value={technicalCount}
										onChange={(e) =>
											setTechnicalCount(
												Math.min(10, Math.max(1, Number(e.target.value || 1))),
											)
										}
										className="h-10 w-full rounded-md border border-slate-300 bg-white px-3 text-sm text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
									/>
								</div>
								<div className="space-y-2">
									<label
										htmlFor="behavioral-count"
										className="text-xs font-medium text-slate-700 dark:text-slate-300"
									>
										Situational / Behavioral
									</label>
									<input
										id="behavioral-count"
										type="number"
										min={1}
										max={10}
										value={situationalBehavioralCount}
										onChange={(e) =>
											setSituationalBehavioralCount(
												Math.min(10, Math.max(1, Number(e.target.value || 1))),
											)
										}
										className="h-10 w-full rounded-md border border-slate-300 bg-white px-3 text-sm text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
									/>
								</div>
							</div>

							<label className="flex cursor-pointer items-center justify-between rounded-lg border border-slate-200 bg-white/90 px-3 py-2 dark:border-slate-700 dark:bg-slate-950/60">
								<div className="space-y-0.5">
									<p className="text-sm font-medium text-slate-900 dark:text-slate-100">
										Ask follow-up questions
									</p>
									<p className="text-xs text-slate-600 dark:text-slate-400">
										The interviewer asks deeper follow-ups when enabled.
									</p>
								</div>
								<input
									type="checkbox"
									checked={askFollowUps}
									onChange={(e) => setAskFollowUps(e.target.checked)}
									className="h-4 w-4 rounded border-slate-300 text-sky-600 focus:ring-sky-500 dark:border-slate-700"
								/>
							</label>

							<p className="text-xs text-slate-500 dark:text-slate-400">
								Total questions: {totalQuestions} • Estimated duration: ~
								{estimatedDurationMinutes} min
							</p>
						</div>

						{isLoading ? (
							<LoadingSpinner message={loadingMessage || "Processing..."} />
						) : (
							<div className="space-y-3 border-t border-slate-100 pt-6 dark:border-slate-800">
								<Button
									onClick={handleSubmit}
									className="h-12 w-full rounded-lg bg-slate-900 text-white hover:bg-slate-800 dark:bg-white dark:text-slate-900 dark:hover:bg-slate-200"
									size="lg"
								>
									Generate Questions
								</Button>
								<p className="text-center text-xs text-slate-500 dark:text-slate-400">
									Your interview plan is generated from candidate, resume, and
									JD context.
								</p>
							</div>
						)}
					</CardContent>
				</Card>
			</div>
		</div>
	)
}
