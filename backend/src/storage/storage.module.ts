import { Module } from "@nestjs/common"
import { SessionStoreService } from "./session-store.service"
import { FileStorageService } from "./file-storage.service"
import { DigitalOceanGradientModule } from "../digitalocean-gradient/digitalocean-gradient.module"

@Module({
	imports: [DigitalOceanGradientModule],
	providers: [SessionStoreService, FileStorageService],
	exports: [SessionStoreService, FileStorageService],
})
export class StorageModule {}
