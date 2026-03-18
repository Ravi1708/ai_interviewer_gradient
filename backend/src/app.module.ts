import { Module } from "@nestjs/common"
import { ConfigModule } from "@nestjs/config"
import { ApiModule } from "./api/api.module"
import { HealthModule } from "./health/health.module"
import { OrchestratorModule } from "./orchestrator/orchestrator.module"

@Module({
	imports: [
		ConfigModule.forRoot({ isGlobal: true, envFilePath: ".env" }),
		ApiModule,
		HealthModule,
		OrchestratorModule,
	],
})
export class AppModule {}
