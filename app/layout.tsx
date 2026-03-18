import type { Metadata, Viewport } from "next"
import "./globals.css"
import { Providers } from "./providers"

export const viewport: Viewport = {
	width: "device-width",
	initialScale: 1,
}

export const metadata: Metadata = {
	title: "AI Interview Trainer",
	description:
		"Resume-driven mock interviews with JD analysis, AI-generated questions, live evaluation, and actionable performance reports.",
}

export default function RootLayout({
	children,
}: Readonly<{
	children: React.ReactNode
}>) {
	return (
		<html lang="en">
			<body className="antialiased">
				<Providers>{children}</Providers>
			</body>
		</html>
	)
}
