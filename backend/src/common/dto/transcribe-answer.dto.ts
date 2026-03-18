import { IsNotEmpty, IsString, IsUUID } from "class-validator"

export class TranscribeAnswerDto {
	@IsString({ message: "sessionId must be a string" })
	@IsUUID("4", { message: "sessionId must be a valid UUID v4" })
	@IsNotEmpty({ message: "sessionId must not be empty" })
	sessionId: string

	@IsString({ message: "questionId must be a string" })
	@IsNotEmpty({ message: "questionId must not be empty" })
	questionId: string
}
