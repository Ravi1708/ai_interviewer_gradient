import {
	HttpException,
	HttpStatus,
	Injectable,
	Logger,
} from "@nestjs/common"

interface ChatMessage {
	role: "system" | "user" | "assistant"
	content: string
}

interface ChatCompletionResponse {
	choices?: Array<{
		message?: {
			content?: string | Array<{ type?: string; text?: string }>
		}
	}>
	error?: {
		message?: string
	}
}

interface RequestOptions {
	temperature?: number
	maxCompletionTokens?: number
}

interface QuestionGenerationOptions extends RequestOptions {
	questionCountHint?: {
		hrCount?: number
		technicalCount?: number
		situationalBehavioralCount?: number
	}
}

interface EvaluateAnswerInput {
	resumeText: string
	jdText: string
	question: string
	answer: string
}

interface FinalReportInput {
	resumeText: string
	jdText: string
	qaPairs: Array<{
		question: string
		answer: string
		evaluation?: unknown
	}>
}

interface TranscriptionInput {
	buffer: Buffer
	filename: string
	mimeType: string
}

interface AudioTranscriptionResponse {
	text?: string
	error?: {
		message?: string
	}
}

const DEFAULT_BASE_URL = "https://inference.do-ai.run/v1"

@Injectable()
export class DigitalOceanGradientService {
	private readonly logger = new Logger(DigitalOceanGradientService.name)
	private readonly apiKey: string
	private readonly baseUrl: string
	private readonly model: string
	private readonly transcriptionBaseUrl: string
	private readonly transcriptionApiKey: string
	private readonly transcriptionModel: string
	private readonly agentId?: string
	private readonly mode: "agent" | "inference"

	constructor() {
		this.apiKey = process.env.DO_GRADIENT_API_KEY?.trim() ?? ""
		const configuredBaseUrl =
			process.env.DO_GRADIENT_BASE_URL?.trim() || DEFAULT_BASE_URL
		this.mode = this.detectMode(configuredBaseUrl)
		this.baseUrl = this.normalizeBaseUrl(configuredBaseUrl, this.mode)
		this.model = this.normalizeModelId(process.env.DO_GRADIENT_MODEL?.trim() ?? "")
		this.transcriptionBaseUrl = this.normalizeTranscriptionBaseUrl(
			process.env.DO_GRADIENT_TRANSCRIPTION_BASE_URL?.trim() ||
				(this.mode === "agent" ? DEFAULT_BASE_URL : configuredBaseUrl),
		)
		this.transcriptionApiKey =
			process.env.DO_GRADIENT_TRANSCRIPTION_API_KEY?.trim() || this.apiKey
		this.transcriptionModel = this.normalizeModelId(
			process.env.DO_GRADIENT_TRANSCRIPTION_MODEL?.trim() ||
				"gpt-4o-mini-transcribe",
		)
		this.agentId = process.env.DO_GRADIENT_AGENT_ID?.trim() || undefined

		if (!this.apiKey) {
			throw new Error("DO_GRADIENT_API_KEY environment variable is not set")
		}
		if (this.mode === "inference" && !this.model) {
			throw new Error("DO_GRADIENT_MODEL environment variable is not set")
		}
	}

	async generateStructuredOutput<T>(
		taskName: string,
		prompt: string,
		options?: RequestOptions,
	): Promise<T> {
		const content = await this.requestChatCompletion(
			taskName,
			[
				{
					role: "system",
					content:
						"You are a precise JSON API. Return only valid JSON with no markdown, no commentary, and no code fences.",
				},
				{
					role: "user",
					content: prompt,
				},
			],
			options,
		)

		return this.parseJsonResponse<T>(taskName, content)
	}

	async generateInterviewQuestions<T>(
		resumeText: string,
		jdText: string,
		options?: QuestionGenerationOptions,
	): Promise<T> {
		const countHint = options?.questionCountHint
		const prompt = [
			"You are an expert interview planner.",
			"Use the candidate resume and job description to create tailored interview questions.",
			"Return valid JSON only.",
			"",
			"Question count guidance:",
			`- hrCount: ${countHint?.hrCount ?? 3}`,
			`- technicalCount: ${countHint?.technicalCount ?? 3}`,
			`- situationalBehavioralCount: ${countHint?.situationalBehavioralCount ?? 3}`,
			"",
			"Resume:",
			resumeText,
			"",
			"Job Description:",
			jdText,
		].join("\n")

		return this.generateStructuredOutput<T>(
			"generateInterviewQuestions",
			prompt,
			options,
		)
	}

	async evaluateAnswer<T>(
		input: EvaluateAnswerInput,
		options?: RequestOptions,
	): Promise<T> {
		const prompt = [
			"You are an expert interview evaluator.",
			"Evaluate the candidate answer using the question, answer, resume, and job description.",
			"Return valid JSON only.",
			"",
			"Question:",
			input.question,
			"",
			"Answer:",
			input.answer,
			"",
			"Resume:",
			input.resumeText,
			"",
			"Job Description:",
			input.jdText,
		].join("\n")

		return this.generateStructuredOutput<T>("evaluateAnswer", prompt, options)
	}

	async generateFinalReport<T>(
		input: FinalReportInput,
		options?: RequestOptions,
	): Promise<T> {
		const prompt = [
			"You are an expert interview feedback coach.",
			"Generate a final interview report using the resume, job description, and question/answer pairs.",
			"Return valid JSON only.",
			"",
			"Resume:",
			input.resumeText,
			"",
			"Job Description:",
			input.jdText,
			"",
			"Question and answer pairs:",
			JSON.stringify(input.qaPairs, null, 2),
		].join("\n")

		return this.generateStructuredOutput<T>(
			"generateFinalReport",
			prompt,
			options,
		)
	}

	async transcribeAudio(input: TranscriptionInput): Promise<string> {
		const endpoint = `${this.transcriptionBaseUrl}/audio/transcriptions`
		const formData = new FormData()
		const bytes = new Uint8Array(input.buffer)
		formData.append(
			"file",
			new Blob([bytes], { type: input.mimeType }),
			input.filename,
		)
		formData.append("model", this.transcriptionModel)

		const response = await fetch(endpoint, {
			method: "POST",
			headers: {
				Authorization: `Bearer ${this.transcriptionApiKey}`,
			},
			body: formData,
		}).catch((error: unknown) => {
			const message =
				error instanceof Error ? error.message : "Unknown network error"
			this.logger.error(`Gradient transcription request failed: ${message}`)
			throw new HttpException(
				{ error: "DigitalOcean Gradient request failed for transcribeAnswer" },
				HttpStatus.BAD_GATEWAY,
			)
		})

		const responseText = await response.text().catch(() => "")
		const payload = this.safeParseTranscriptionResponse(responseText)

		if (!response.ok) {
			const message =
				payload.error?.message ||
				responseText ||
				`DigitalOcean Gradient returned HTTP ${response.status}`
			this.logger.error(`Gradient transcription failed: ${message}`)
			throw new HttpException(
				{
					error: `DigitalOcean Gradient request failed for transcribeAnswer: ${message}`,
				},
				HttpStatus.BAD_GATEWAY,
			)
		}

		const transcript = typeof payload.text === "string" ? payload.text.trim() : ""
		if (!transcript) {
			throw new HttpException(
				{
					error: "DigitalOcean Gradient returned an empty response for transcribeAnswer",
				},
				HttpStatus.BAD_GATEWAY,
			)
		}

		return transcript
	}

	private async requestChatCompletion(
		taskName: string,
		messages: ChatMessage[],
		options?: RequestOptions,
	): Promise<string> {
		const endpoint = this.buildChatCompletionEndpoint()
		const payloadBody =
			this.mode === "agent"
				? {
						messages,
						stream: false,
						include_functions_info: false,
						include_retrieval_info: false,
						include_guardrails_info: false,
				  }
				: {
						model: this.model,
						messages,
						temperature: options?.temperature ?? 0.2,
						max_completion_tokens: options?.maxCompletionTokens ?? 2500,
				  }
		const response = await fetch(endpoint, {
			method: "POST",
			headers: {
				Authorization: `Bearer ${this.apiKey}`,
				"Content-Type": "application/json",
			},
			body: JSON.stringify(payloadBody),
		}).catch((error: unknown) => {
			const message =
				error instanceof Error ? error.message : "Unknown network error"
			this.logger.error(`Gradient request failed for ${taskName}: ${message}`)
			throw new HttpException(
				{
					error: `DigitalOcean Gradient request failed for ${taskName}`,
				},
				HttpStatus.BAD_GATEWAY,
			)
		})

		const responseText = await response.text().catch(() => "")
		const payload = this.safeParseResponse(responseText)

		if (!response.ok) {
			const message =
				payload.error?.message ||
				responseText ||
				`DigitalOcean Gradient returned HTTP ${response.status}`
			this.logger.error(
				`Gradient request failed for ${taskName}: ${message}. mode=${this.mode} endpoint=${endpoint}${this.model ? ` model=${this.model}` : ""}`,
				this.agentId
					? `agentId configured but serverless inference path is in use (${this.agentId})`
					: undefined,
			)
			throw new HttpException(
				{
					error: `DigitalOcean Gradient request failed for ${taskName}: ${message}`,
				},
				HttpStatus.BAD_GATEWAY,
			)
		}

		const content = this.extractMessageContent(payload)
		if (!content) {
			this.logger.error(`Gradient response was empty for ${taskName}`)
			throw new HttpException(
				{
					error: `DigitalOcean Gradient returned an empty response for ${taskName}`,
				},
				HttpStatus.BAD_GATEWAY,
			)
		}

		return content
	}

	private extractMessageContent(payload: ChatCompletionResponse): string {
		const content = payload.choices?.[0]?.message?.content
		if (typeof content === "string") {
			return content.trim()
		}
		if (Array.isArray(content)) {
			return content
				.map((item) => item.text ?? "")
				.join("")
				.trim()
		}
		return ""
	}

	private safeParseResponse(responseText: string): ChatCompletionResponse {
		if (!responseText.trim()) {
			return {}
		}

		try {
			return JSON.parse(responseText) as ChatCompletionResponse
		} catch {
			return {
				error: {
					message: responseText.trim(),
				},
			}
		}
	}

	private safeParseTranscriptionResponse(
		responseText: string,
	): AudioTranscriptionResponse {
		if (!responseText.trim()) {
			return {}
		}

		try {
			return JSON.parse(responseText) as AudioTranscriptionResponse
		} catch {
			return {
				error: {
					message: responseText.trim(),
				},
			}
		}
	}

	private parseJsonResponse<T>(taskName: string, rawContent: string): T {
		const normalized = this.stripCodeFences(rawContent)
		const candidates = [normalized, this.extractJsonBlock(normalized)].filter(
			(value): value is string => Boolean(value?.trim()),
		)

		for (const candidate of candidates) {
			try {
				return this.parseCandidate<T>(candidate)
			} catch {
				continue
			}
		}

		this.logger.error(
			`Failed to parse JSON for ${taskName}. Raw response: ${rawContent.slice(0, 1000)}`,
		)
		throw new HttpException(
			{
				error: `DigitalOcean Gradient returned invalid JSON for ${taskName}`,
			},
			HttpStatus.BAD_GATEWAY,
		)
	}

	private stripCodeFences(value: string): string {
		const trimmed = value.trim()
		if (!trimmed.startsWith("```")) {
			return trimmed
		}
		return trimmed
			.replace(/^```(?:json)?\s*/i, "")
			.replace(/\s*```$/, "")
			.trim()
	}

	private extractJsonBlock(value: string): string | null {
		const firstBrace = value.indexOf("{")
		const firstBracket = value.indexOf("[")
		const startCandidates = [firstBrace, firstBracket].filter(
			(index) => index >= 0,
		)

		if (startCandidates.length === 0) {
			return null
		}

		const start = Math.min(...startCandidates)
		const opening = value[start]
		const closing = opening === "{" ? "}" : "]"
		let depth = 0
		let inString = false
		let escaped = false

		for (let index = start; index < value.length; index++) {
			const char = value[index]

			if (inString) {
				if (escaped) {
					escaped = false
					continue
				}
				if (char === "\\") {
					escaped = true
					continue
				}
				if (char === '"') {
					inString = false
				}
				continue
			}

			if (char === '"') {
				inString = true
				continue
			}

			if (char === opening) {
				depth += 1
			} else if (char === closing) {
				depth -= 1
				if (depth === 0) {
					return value.slice(start, index + 1)
				}
			}
		}

		return null
	}

	private parseCandidate<T>(candidate: string): T {
		const parsed = JSON.parse(candidate) as unknown
		if (typeof parsed === "string") {
			const nested = this.stripCodeFences(parsed)
			const nestedBlock = this.extractJsonBlock(nested)
			if (nestedBlock) {
				return this.parseCandidate<T>(nestedBlock)
			}
			return this.parseCandidate<T>(nested)
		}
		return parsed as T
	}

	private detectMode(rawBaseUrl: string): "agent" | "inference" {
		if (rawBaseUrl.includes(".agents.do-ai.run")) {
			return "agent"
		}
		if (rawBaseUrl.includes("/api/v1")) {
			return "agent"
		}
		return "inference"
	}

	private buildChatCompletionEndpoint(): string {
		if (this.mode === "agent") {
			return `${this.baseUrl}/api/v1/chat/completions`
		}
		return `${this.baseUrl}/chat/completions`
	}

	private normalizeBaseUrl(rawBaseUrl: string, mode: "agent" | "inference"): string {
		const trimmed = rawBaseUrl.replace(/\/+$/, "")
		if (mode === "agent") {
			if (trimmed.endsWith("/api/v1/chat/completions")) {
				return trimmed.slice(0, -"/api/v1/chat/completions".length)
			}
			if (trimmed.endsWith("/api/v1")) {
				return trimmed.slice(0, -"/api/v1".length)
			}
			return trimmed
		}
		if (trimmed.endsWith("/v1/chat/completions")) {
			return trimmed.slice(0, -"/chat/completions".length)
		}
		if (trimmed.endsWith("/chat/completions")) {
			return `${trimmed.slice(0, -"/chat/completions".length)}/v1`
		}
		if (trimmed.endsWith("/v1")) {
			return trimmed
		}
		return `${trimmed}/v1`
	}

	private normalizeTranscriptionBaseUrl(rawBaseUrl: string): string {
		const trimmed = rawBaseUrl.replace(/\/+$/, "")
		if (trimmed.endsWith("/audio/transcriptions")) {
			return trimmed.slice(0, -"/audio/transcriptions".length)
		}
		if (trimmed.endsWith("/v1")) {
			return trimmed
		}
		if (trimmed.endsWith("/chat/completions")) {
			return `${trimmed.slice(0, -"/chat/completions".length)}/v1`
		}
		if (trimmed.endsWith("/v1/chat/completions")) {
			return trimmed.slice(0, -"/chat/completions".length)
		}
		return `${trimmed}/v1`
	}

	private normalizeModelId(rawModel: string): string {
		if (!rawModel) {
			return rawModel
		}

		if (
			rawModel.startsWith("openai-") ||
			rawModel.startsWith("anthropic-") ||
			rawModel.startsWith("alibaba-") ||
			rawModel.startsWith("deepseek-") ||
			rawModel.startsWith("llama") ||
			rawModel.startsWith("mistral-") ||
			rawModel.startsWith("nvidia-") ||
			rawModel.startsWith("minimax-") ||
			rawModel.startsWith("kimi-") ||
			rawModel.startsWith("fal-") ||
			rawModel.startsWith("z-ai-")
		) {
			return rawModel
		}

		if (
			rawModel.startsWith("gpt-") ||
			rawModel.startsWith("o1") ||
			rawModel.startsWith("o3")
		) {
			return `openai-${rawModel}`
		}

		return rawModel
	}
}
