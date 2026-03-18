import { Module } from "@nestjs/common"
import { JDAnalyzerAgent } from "./jd-analyzer.agent"
import { DigitalOceanGradientModule } from "../../digitalocean-gradient/digitalocean-gradient.module"

@Module({
	imports: [DigitalOceanGradientModule],
	providers: [JDAnalyzerAgent],
	exports: [JDAnalyzerAgent],
})
export class JDAnalyzerModule {}
