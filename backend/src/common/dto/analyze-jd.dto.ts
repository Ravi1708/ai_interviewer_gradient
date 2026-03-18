import { IsNotEmpty, IsString } from "class-validator"

export class AnalyzeJDDto {
	@IsString({ message: "jdText must be a string" })
	@IsNotEmpty({ message: "jdText must not be empty" })
	jdText: string
}
