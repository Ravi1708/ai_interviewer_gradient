const BACKEND_URL = process.env.BACKEND_URL || "http://localhost:3001"

/**
 * Proxies a JSON POST request to the NestJS backend.
 */
export async function proxyPost(
	path: string,
	body: unknown,
): Promise<Response> {
	const res = await fetch(`${BACKEND_URL}${path}`, {
		method: "POST",
		headers: { "Content-Type": "application/json" },
		body: JSON.stringify(body),
	})
	const data = await res.json()
	return Response.json(data, { status: res.status })
}

/**
 * Proxies a multipart form POST request to the NestJS backend.
 */
export async function proxyFormPost(
	path: string,
	body: FormData,
): Promise<Response> {
	const res = await fetch(`${BACKEND_URL}${path}`, {
		method: "POST",
		body,
	})
	const data = await res.json()
	return Response.json(data, { status: res.status })
}

/**
 * Proxies a GET request to the NestJS backend.
 */
export async function proxyGet(path: string): Promise<Response> {
	const res = await fetch(`${BACKEND_URL}${path}`)
	const data = await res.json()
	return Response.json(data, { status: res.status })
}

/**
 * Proxies a DELETE request to the NestJS backend.
 */
export async function proxyDelete(path: string): Promise<Response> {
	const res = await fetch(`${BACKEND_URL}${path}`, { method: "DELETE" })
	const data = await res.json()
	return Response.json(data, { status: res.status })
}

export { BACKEND_URL }
