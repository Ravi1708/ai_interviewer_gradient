import { Module } from "@nestjs/common"
import { SessionStoreService } from "./session-store.service"
import { FileStorageService } from "./file-storage.service"

@Module({
	providers: [SessionStoreService, FileStorageService],
	exports: [SessionStoreService, FileStorageService],
})
export class StorageModule {}
