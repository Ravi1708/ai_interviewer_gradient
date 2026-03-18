import { Module } from "@nestjs/common"
import { DigitalOceanGradientService } from "./digitalocean-gradient.service"

@Module({
	providers: [DigitalOceanGradientService],
	exports: [DigitalOceanGradientService],
})
export class DigitalOceanGradientModule {}
