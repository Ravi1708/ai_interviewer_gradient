import { NestFactory } from "@nestjs/core"
import { BadRequestException, ValidationPipe } from "@nestjs/common"
import { AppModule } from "./app.module"

async function bootstrap() {
	const app = await NestFactory.create(AppModule)

	app.useGlobalPipes(
		new ValidationPipe({
			whitelist: true,
			forbidNonWhitelisted: true,
			transform: true,
			exceptionFactory: (errors) => {
				const messages = errors.flatMap((err) => {
					if (err.constraints) {
						return Object.values(err.constraints)
					}
					if (err.children?.length) {
						return err.children.flatMap((child) =>
							child.constraints
								? Object.values(child.constraints).map(
										(msg) => `${err.property}.${child.property}: ${msg}`,
									)
								: [`${err.property}.${child.property} is invalid`],
						)
					}
					return [`${err.property} is invalid`]
				})
				return new BadRequestException({
					error: messages.join("; "),
				})
			},
		}),
	)

	app.enableCors()

	const port = process.env.PORT || 3001
	await app.listen(port)
	console.log(`Backend service running on port ${port}`)
}
bootstrap()
