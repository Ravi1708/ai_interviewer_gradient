import { Injectable, Logger, OnModuleInit } from "@nestjs/common"
import * as fs from "fs"
import * as path from "path"
import { DigitalOceanGradientService } from "../digitalocean-gradient/digitalocean-gradient.service"

@Injectable()
export class FileStorageService implements OnModuleInit {
	private readonly logger = new Logger(FileStorageService.name)
	private readonly localUploadsDir = path.join(process.cwd(), "uploads")

	constructor(
		private readonly gradientService: DigitalOceanGradientService,
	) {}

	async onModuleInit() {
		await fs.promises.mkdir(this.localUploadsDir, { recursive: true })
	}

	private ensureLocalDir(filePath: string) {
		const dir = path.dirname(filePath)
		if (!fs.existsSync(dir)) {
			fs.mkdirSync(dir, { recursive: true })
		}
	}

	async uploadResume(
		sessionId: string,
		filename: string,
		content: Buffer,
	): Promise<string> {
		const relativePath = `resumes/${sessionId}/${filename}`
		const fullPath = path.join(this.localUploadsDir, relativePath)
		this.ensureLocalDir(fullPath)
		await fs.promises.writeFile(fullPath, content)
		return `local://${relativePath}`
	}

	async storeAudio(
		sessionId: string,
		content: Buffer,
		timestamp?: number,
	): Promise<string> {
		const ts = timestamp ?? Date.now()
		const relativePath = `audio/${sessionId}/recording-${ts}.webm`
		const fullPath = path.join(this.localUploadsDir, relativePath)
		this.ensureLocalDir(fullPath)
		await fs.promises.writeFile(fullPath, content)
		return `local://${relativePath}`
	}

	async transcribeAudio(
		sessionId: string,
		questionId: string,
		file: Express.Multer.File,
	): Promise<string> {
		const tempRef = await this.storeAudio(
			sessionId,
			file.buffer,
			Date.now(),
		)

		try {
			return await this.gradientService.transcribeAudio({
				buffer: file.buffer,
				filename: this.buildAudioFilename(questionId, file.originalname),
				mimeType: file.mimetype || "audio/webm",
			})
		} finally {
			await this.deleteFiles([tempRef])
		}
	}

	async downloadFile(fileRef: string): Promise<Buffer> {
		const relativePath = this.resolvePathFromRef(fileRef)
		const fullPath = path.join(this.localUploadsDir, relativePath)
		return fs.promises.readFile(fullPath)
	}

	async deleteSessionFiles(sessionId: string): Promise<void> {
		const prefixes = [`resumes/${sessionId}/`, `audio/${sessionId}/`]

		for (const prefix of prefixes) {
			const dirPath = path.join(this.localUploadsDir, prefix)
			if (fs.existsSync(dirPath)) {
				await fs.promises.rm(dirPath, { recursive: true, force: true }).catch((err) => {
					this.logger.warn(`Failed to delete local dir ${dirPath}: ${err.message}`)
				})
			}
		}
	}

	async deleteFiles(fileRefs: string[]): Promise<void> {
		await Promise.all(
			fileRefs.map(async (ref) => {
				const relativePath = this.resolvePathFromRef(ref)
				const fullPath = path.join(this.localUploadsDir, relativePath)
				if (fs.existsSync(fullPath)) {
					await fs.promises.unlink(fullPath).catch((err) => {
						this.logger.warn(`Failed to delete local file ${fullPath}: ${err.message}`)
					})
				}
			}),
		)
	}

	private resolvePathFromRef(fileRef: string): string {
		if (fileRef.startsWith("local://")) {
			return fileRef.slice("local://".length)
		}
		return fileRef
	}

	private buildAudioFilename(questionId: string, originalName?: string): string {
		const extension = path.extname(originalName || "") || ".webm"
		return `question-${questionId}${extension}`
	}
}
