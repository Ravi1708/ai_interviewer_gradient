"use client";

import { useRouter } from "next/navigation";
import {
	ArrowRight,
	BrainCircuit,
	FileSearch,
	LineChart,
	MessageSquareText,
	Mic,
	Radar,
	Sparkles,
	Target,
	Zap,
} from "lucide-react";
import { Button } from "@/components/ui/button";

const valueProps = [
	{
		title: "Questions tailored to the role",
		description:
			"Your resume and target JD are analyzed together so the mock interview matches the actual opportunity.",
		icon: Target,
	},
	{
		title: "Feedback while the interview is fresh",
		description:
			"Practice with AI-led prompts and follow-ups, then review communication and technical performance right away.",
		icon: Mic,
	},
	{
		title: "Clear next steps after every run",
		description:
			"See skill gaps, coverage signals, and improvement prompts you can use before the real interview.",
		icon: Radar,
	},
];

const steps = [
	{
		label: "Step 1",
		title: "Upload your resume and paste the JD",
		description:
			"Start with the exact materials you are applying with so the session reflects the role, tools, and expected experience level.",
	},
	{
		label: "Step 2",
		title: "Generate interview questions that fit",
		description:
			"Create a role-aware mix of technical, behavioral, and follow-up prompts instead of practicing from a generic question bank.",
	},
	{
		label: "Step 3",
		title: "Run the mock interview session",
		description:
			"Answer in a realistic flow while the AI interviewer probes depth, clarity, and how well your examples actually land.",
	},
	{
		label: "Step 4",
		title: "Review scores, gaps, and improvement areas",
		description:
			"Finish with an actionable report showing overall performance, JD coverage, and where your answers need more structure.",
	},
];

const capabilities = [
	{
		title: "Resume analysis",
		description:
			"Extracts signals from uploaded or pasted resumes to understand experience, tools, and likely strengths.",
		icon: FileSearch,
	},
	{
		title: "JD skill-gap analysis",
		description:
			"Compares what the role asks for against what your resume and interview answers actually demonstrate.",
		icon: Target,
	},
	{
		title: "AI question generation",
		description:
			"Builds interview sets aligned to the role instead of repeating the same canned prompts every session.",
		icon: Sparkles,
	},
	{
		title: "Live interview flow",
		description:
			"Supports a realistic question-and-answer experience with room for follow-up prompts and deeper probing.",
		icon: MessageSquareText,
	},
	{
		title: "Answer evaluation",
		description:
			"Scores relevance, clarity, confidence, and completeness so feedback goes beyond a simple pass or fail.",
		icon: BrainCircuit,
	},
	{
		title: "Final feedback report",
		description:
			"Summarizes what you did well, what you missed, and how closely your responses map to the target role.",
		icon: LineChart,
	},
];

const scoreBreakdown = [
	{ label: "Technical relevance", value: 82 },
	{ label: "Completeness", value: 74 },
	{ label: "Clarity", value: 78 },
	{ label: "JD alignment", value: 69 },
];

const coveredKeywords = ["Node.js", "REST APIs", "System design", "Ownership"];
const missingKeywords = ["Docker", "CI/CD", "Testing strategy"];

export default function LandingPage() {
	const router = useRouter();

	function scrollToSection(sectionId: string) {
		const section = document.getElementById(sectionId);
		if (!section) return;
		section.scrollIntoView({ behavior: "smooth", block: "start" });
	}

	return (
		<div className="min-h-screen overflow-hidden bg-[radial-gradient(circle_at_top_left,_rgba(255,255,255,0.95),_rgba(233,247,255,0.88)_38%,_rgba(255,244,214,0.72)_72%,_rgba(255,255,255,0.98)_100%)] text-slate-950 dark:bg-[radial-gradient(circle_at_top_left,_rgba(30,41,59,1),_rgba(15,23,42,1)_40%,_rgba(2,6,23,1)_100%)] dark:text-slate-50">
			<div className="relative mx-auto flex w-full max-w-7xl flex-col px-4 pb-20 pt-6 sm:px-6 lg:px-8">
				<div className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[32rem] bg-[radial-gradient(circle_at_20%_20%,rgba(14,165,233,0.20),transparent_34%),radial-gradient(circle_at_80%_8%,rgba(249,115,22,0.18),transparent_28%),radial-gradient(circle_at_60%_32%,rgba(59,130,246,0.16),transparent_36%)] dark:bg-[radial-gradient(circle_at_20%_20%,rgba(56,189,248,0.20),transparent_34%),radial-gradient(circle_at_80%_8%,rgba(251,146,60,0.14),transparent_28%),radial-gradient(circle_at_60%_32%,rgba(96,165,250,0.14),transparent_36%)]" />

				<main className="space-y-8">
					<section className="grid gap-10 py-10 lg:grid-cols-[1.15fr_0.85fr] lg:items-center lg:py-16">
						<div className="max-w-3xl">
							<div className="mb-6 inline-flex items-center gap-2 rounded-full border border-sky-200 bg-white/85 px-4 py-2 text-sm font-medium text-sky-900 shadow-sm backdrop-blur dark:border-sky-900/60 dark:bg-slate-900/70 dark:text-sky-200">
								<Sparkles
									className="h-4 w-4"
									aria-hidden="true"
								/>
								Built to help you practice better and get
								actionable feedback
							</div>

							<h1 className="max-w-4xl text-5xl font-semibold leading-tight tracking-tight text-slate-950 sm:text-6xl lg:text-7xl dark:text-white">
								Turn a resume and job description into a
								high-pressure mock interview.
							</h1>

							<p className="mt-6 max-w-2xl text-lg leading-8 text-slate-700 sm:text-xl dark:text-slate-300">
								Practice for real interviews with AI-powered
								feedback and insights. No more generic question
								banks or vague advice — get a tailored
								experience that helps you improve where it
								actually matters.
							</p>

							<div className="mt-8 flex flex-col gap-4 sm:flex-row">
								<Button
									size="lg"
									onClick={() => router.push("/input")}
									className="rounded-full bg-slate-950 py-8 font-bold px-7 text-base text-white shadow-xl shadow-sky-200/60 hover:bg-slate-800 dark:bg-sky-400 dark:text-slate-950 dark:shadow-sky-900/40 dark:hover:bg-sky-300"
								>
									Start Mock Interview
									<ArrowRight
										className="h-4 w-4"
										aria-hidden="true"
									/>
								</Button>
							</div>

							<div className="mt-10 grid gap-4 sm:grid-cols-3">
								<div className="rounded-3xl border border-white/80 bg-white/85 p-4 shadow-lg shadow-sky-100/70 backdrop-blur dark:border-slate-800 dark:bg-slate-900/65 dark:shadow-none">
									<p className="text-3xl font-semibold text-slate-950 dark:text-white">
										4
									</p>
									<p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
										stages from input to report
									</p>
								</div>
								<div className="rounded-3xl border border-white/80 bg-white/85 p-4 shadow-lg shadow-orange-100/70 backdrop-blur dark:border-slate-800 dark:bg-slate-900/65 dark:shadow-none">
									<p className="text-3xl font-semibold text-slate-950 dark:text-white">
										6
									</p>
									<p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
										core AI-assisted capabilities
									</p>
								</div>
								<div className="rounded-3xl border border-white/80 bg-white/85 p-4 shadow-lg shadow-cyan-100/70 backdrop-blur dark:border-slate-800 dark:bg-slate-900/65 dark:shadow-none">
									<p className="text-3xl font-semibold text-slate-950 dark:text-white">
										1
									</p>
									<p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
										actionable report after every run
									</p>
								</div>
							</div>
						</div>

						<div className="relative">
							<div className="absolute -left-6 top-12 hidden h-24 w-24 rounded-full bg-sky-300/30 blur-3xl lg:block dark:bg-sky-500/20" />
							<div className="absolute -right-2 bottom-8 hidden h-28 w-28 rounded-full bg-orange-300/30 blur-3xl lg:block dark:bg-orange-500/15" />
							<div className="relative rounded-[2rem] border border-white/70 bg-slate-950 p-6 text-white shadow-2xl shadow-sky-200/80 dark:border-slate-800 dark:shadow-none">
								<div className="rounded-[1.5rem] border border-white/10 bg-white/5 p-5">
									<div className="flex items-center justify-between">
										<div>
											<p className="text-sm font-medium text-sky-200">
												Interview Preview
											</p>
											<p className="mt-1 text-2xl font-semibold">
												Backend Engineer Mock
											</p>
										</div>
										<div className="rounded-full bg-emerald-400/15 px-3 py-1 text-xs font-semibold text-emerald-200">
											Live analysis
										</div>
									</div>

									<div className="mt-6 space-y-4">
										<div className="rounded-2xl bg-white/8 p-4">
											<p className="text-xs font-semibold tracking-[0.22em] text-sky-200">
												Input Signals
											</p>
											<div className="mt-3 flex flex-wrap gap-2 text-xs text-slate-200">
												<span className="rounded-full bg-white/10 px-3 py-1">
													Node.js
												</span>
												<span className="rounded-full bg-white/10 px-3 py-1">
													REST APIs
												</span>
												<span className="rounded-full bg-white/10 px-3 py-1">
													System Design
												</span>
												<span className="rounded-full bg-white/10 px-3 py-1">
													Docker
												</span>
											</div>
										</div>

										<div className="grid gap-3 sm:grid-cols-2">
											<div className="rounded-2xl bg-white/8 p-4">
												<p className="text-sm text-slate-300">
													Question fit
												</p>
												<p className="mt-2 text-3xl font-semibold">
													92%
												</p>
												<p className="mt-1 text-xs text-slate-400">
													based on resume + JD overlap
												</p>
											</div>
											<div className="rounded-2xl bg-white/8 p-4">
												<p className="text-sm text-slate-300">
													Report depth
												</p>
												<p className="mt-2 text-3xl font-semibold">
													78%
												</p>
												<p className="mt-1 text-xs text-slate-400">
													relevance, clarity,
													confidence, and more
												</p>
											</div>
										</div>

										<div className="rounded-2xl border border-sky-400/20 bg-gradient-to-r from-sky-400/15 to-cyan-300/10 p-4">
											<p className="text-sm font-medium text-sky-100">
												Realistic Interview Experience
											</p>
											<p className="mt-2 text-sm leading-6 text-slate-200">
												It shows a complete loop:
												candidate context in, realistic
												interview out, measurable
												coaching back.
											</p>
										</div>
									</div>
								</div>
							</div>
						</div>
					</section>

					<section className="grid gap-4 md:grid-cols-3">
						{valueProps.map((item) => {
							const Icon = item.icon;
							return (
								<article
									key={item.title}
									className="rounded-[1.75rem] border border-white/80 bg-white/80 p-6 shadow-lg shadow-slate-200/50 backdrop-blur dark:border-slate-800 dark:bg-slate-900/65 dark:shadow-none"
								>
									<div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-sky-100 text-sky-700 dark:bg-sky-950/80 dark:text-sky-300">
										<Icon
											className="h-5 w-5"
											aria-hidden="true"
										/>
									</div>
									<h2 className="mt-5 text-xl font-semibold text-slate-950 dark:text-white">
										{item.title}
									</h2>
									<p className="mt-3 text-sm leading-7 text-slate-600 dark:text-slate-300">
										{item.description}
									</p>
								</article>
							);
						})}
					</section>

					<section id="features" className="py-6">
						<div className="max-w-2xl">
							<h2 className="mt-3 text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl dark:text-white">
								Capabilities that power the experience
							</h2>
						</div>

						<div className="mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
							{capabilities.map((feature) => {
								const Icon = feature.icon;
								return (
									<article
										key={feature.title}
										className="rounded-[1.75rem] border border-white/80 bg-white/85 p-6 shadow-lg shadow-slate-200/50 backdrop-blur transition-transform duration-200 hover:-translate-y-1 dark:border-slate-800 dark:bg-slate-900/65 dark:shadow-none"
									>
										<div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-950 text-white dark:bg-sky-400 dark:text-slate-950">
											<Icon
												className="h-5 w-5"
												aria-hidden="true"
											/>
										</div>
										<h3 className="mt-5 text-xl font-semibold text-slate-950 dark:text-white">
											{feature.title}
										</h3>
										<p className="mt-3 text-sm leading-7 text-slate-600 dark:text-slate-300">
											{feature.description}
										</p>
									</article>
								);
							})}
						</div>
					</section>

					<section className="grid gap-6 lg:grid-cols-[0.92fr_1.08fr]">
						<div className="rounded-[2rem] border border-slate-200/80 bg-slate-950 p-8 text-white shadow-2xl shadow-sky-200/60 dark:border-slate-800 dark:shadow-none">
							<h2 className="mt-3 text-3xl font-semibold tracking-tight">
								A report that tells you exactly what to fix
								before interview day.
							</h2>
							<p className="mt-4 text-base leading-8 text-slate-300">
								The outcome is not just a score. It is a
								coaching surface with breakdowns, coverage
								signals, and concrete improvement direction.
							</p>

							<div className="mt-8 space-y-4">
								<div className="rounded-[1.5rem] bg-white/8 p-5">
									<p className="text-sm text-slate-300">
										Overall score
									</p>
									<div className="mt-3 flex items-end gap-2">
										<span className="text-5xl font-semibold text-white">
											78
										</span>
										<span className="pb-1 text-base text-slate-400">
											/ 100
										</span>
									</div>
									<p className="mt-2 text-sm text-emerald-300">
										Strong foundation with room to improve
										JD alignment
									</p>
								</div>

								<div className="rounded-[1.5rem] bg-white/8 p-5">
									<ul className="mt-3 space-y-2 text-sm leading-7 text-slate-200">
										<li>
											Use more concrete project examples
											when explaining impact.
										</li>
										<li>
											Mention scalability trade-offs
											instead of only implementation
											steps.
										</li>
										<li>
											Address missing JD keywords directly
											in technical answers.
										</li>
									</ul>
								</div>
							</div>
						</div>

						<div className="rounded-[2rem] border border-white/80 bg-white/85 p-6 shadow-xl shadow-slate-200/50 backdrop-blur sm:p-8 dark:border-slate-800 dark:bg-slate-900/65 dark:shadow-none">
							<div className="grid gap-4 sm:grid-cols-2">
								{scoreBreakdown.map((item) => (
									<div
										key={item.label}
										className="rounded-[1.5rem] border border-slate-200/80 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950/70"
									>
										<div className="flex items-center justify-between">
											<p className="text-sm font-medium text-slate-600 dark:text-slate-300">
												{item.label}
											</p>
											<p className="text-sm font-semibold text-slate-950 dark:text-white">
												{item.value}%
											</p>
										</div>
										<div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
											<div
												className="h-full rounded-full bg-gradient-to-r from-sky-500 to-cyan-400"
												style={{
													width: `${item.value}%`,
												}}
												aria-hidden="true"
											/>
										</div>
									</div>
								))}
							</div>

							<div className="mt-6 grid gap-4 sm:grid-cols-2">
								<div className="rounded-[1.5rem] border border-emerald-200 bg-emerald-50 p-5 dark:border-emerald-900/70 dark:bg-emerald-950/30">
									<p className="text-sm font-semibold text-emerald-800 dark:text-emerald-300">
										Covered keywords
									</p>
									<div className="mt-3 flex flex-wrap gap-2">
										{coveredKeywords.map((keyword) => (
											<span
												key={keyword}
												className="rounded-full bg-white px-3 py-1 text-xs font-medium text-emerald-800 shadow-sm dark:bg-emerald-900/50 dark:text-emerald-200"
											>
												{keyword}
											</span>
										))}
									</div>
								</div>

								<div className="rounded-[1.5rem] border border-rose-200 bg-rose-50 p-5 dark:border-rose-900/70 dark:bg-rose-950/30">
									<p className="text-sm font-semibold text-rose-800 dark:text-rose-300">
										Missing keywords
									</p>
									<div className="mt-3 flex flex-wrap gap-2">
										{missingKeywords.map((keyword) => (
											<span
												key={keyword}
												className="rounded-full bg-white px-3 py-1 text-xs font-medium text-rose-800 shadow-sm dark:bg-rose-900/50 dark:text-rose-200"
											>
												{keyword}
											</span>
										))}
									</div>
								</div>
							</div>

							<div className="mt-6 rounded-[1.5rem] border border-sky-200 bg-sky-50 p-5 dark:border-sky-900/70 dark:bg-sky-950/30">
								<p className="text-sm font-semibold text-sky-800 dark:text-sky-300">
									Why this matters
								</p>
								<p className="mt-2 text-sm leading-7 text-slate-700 dark:text-slate-300">
									A good product does not stop at generating
									questions. It closes the loop by translating
									performance into next actions the candidate
									can actually use.
								</p>
							</div>
						</div>
					</section>
					{/* footer */}
					<footer className="border-t border-slate-200/80 bg-slate-50 p-6 dark:border-slate-800 dark:bg-slate-950/70 w-full justify-center text-center">
						<div className="max-w-7xl mx-auto">
							<p className="text-sm text-slate-500 dark:text-slate-400">
								developed by{" "}
								<a
									href="https://github.com/Ravi1708"
									target="_blank"
									rel="noopener noreferrer"
									className="font-medium text-sky-600 hover:underline dark:text-sky-400"
								>
									Ravi
								</a>
								. Built with Next.js, Tailwind CSS, and DigitalOcean Gradient AI.{" "}
								<a
									href="https://github.com/Ravi1708/ai-interview-trainer-hackathon"
									target="_blank"
									rel="noopener noreferrer"
									className="font-medium text-sky-600 hover:underline dark:text-sky-400"
								>
									View the source code
								</a>
							</p>
						</div>
					</footer>
				</main>
			</div>
		</div>
	);
}
