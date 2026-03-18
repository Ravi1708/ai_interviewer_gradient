import { Injectable, Logger, OnModuleInit } from "@nestjs/common"
import * as fs from "fs"
import * as path from "path"
import type { SessionRecord, SessionSummary } from "@shared/interview"

@Injectable()
export class SessionStoreService implements OnModuleInit {
	private readonly logger = new Logger(SessionStoreService.name)
	private readonly dataDir = path.join(process.cwd(), "data")
	private readonly sessionsFilePath = path.join(this.dataDir, "sessions.json")

	async onModuleInit() {
		await fs.promises.mkdir(this.dataDir, { recursive: true })
		if (!fs.existsSync(this.sessionsFilePath)) {
			await fs.promises.writeFile(this.sessionsFilePath, "[]", "utf-8")
		}
	}

	async createSession(session: SessionRecord): Promise<void> {
		const sessions = await this.readSessions()
		const existingIndex = sessions.findIndex(
			(existingSession) => existingSession.sessionId === session.sessionId,
		)

		if (existingIndex >= 0) {
			sessions[existingIndex] = session
		} else {
			sessions.push(session)
		}

		await this.writeSessions(sessions)
	}

	async getSessionById(sessionId: string): Promise<SessionRecord | null> {
		const sessions = await this.readSessions()
		return (
			sessions.find((session) => session.sessionId === sessionId) ?? null
		)
	}

	async listSessionsByUserId(
		anonymousUserId: string,
	): Promise<SessionSummary[]> {
		const sessions = await this.readSessions()

		return sessions
			.filter((session) => session.anonymousUserId === anonymousUserId)
			.sort((a, b) => b.createdAt.localeCompare(a.createdAt))
			.map((session) => ({
				sessionId: session.sessionId,
				createdAt: session.createdAt,
				roleTitle: session.roleTitle,
				overallScore: session.report?.overallScore ?? 0,
				interviewMode: session.interviewMode,
			}))
	}

	async deleteSession(sessionId: string): Promise<boolean> {
		const sessions = await this.readSessions()
		const nextSessions = sessions.filter((session) => session.sessionId !== sessionId)

		if (nextSessions.length === sessions.length) {
			return false
		}

		await this.writeSessions(nextSessions)
		return true
	}

	private async readSessions(): Promise<SessionRecord[]> {
		try {
			const raw = await fs.promises.readFile(this.sessionsFilePath, "utf-8")
			const parsed = JSON.parse(raw) as unknown
			return Array.isArray(parsed) ? (parsed as SessionRecord[]) : []
		} catch (error) {
			this.logger.warn(
				`Failed to read session store, falling back to empty state: ${
					error instanceof Error ? error.message : "Unknown error"
				}`,
			)
			return []
		}
	}

	private async writeSessions(sessions: SessionRecord[]): Promise<void> {
		await fs.promises.writeFile(
			this.sessionsFilePath,
			JSON.stringify(sessions, null, 2),
			"utf-8",
		)
	}
}
