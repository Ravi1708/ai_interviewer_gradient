import { Controller, Get } from "@nestjs/common"
import * as fs from "fs"
import * as path from "path"

@Controller("health")
export class HealthController {
	@Get()
	async check() {
		const uploadsDir = path.join(process.cwd(), "uploads")
		await fs.promises.mkdir(uploadsDir, { recursive: true })
		return { status: "ok" }
	}
}
