import axios from "axios"

const response = await axios.post(
	`https://api.digitalocean.com/v2/gradient/agents/${process.env.DO_AGENT_ID}/responses`,
	{
		input: `
Resume:
${resumeText}

Job Description:
${jdText}

Task:
Generate one interview question
`,
	},
	{
		headers: {
			Authorization: `Bearer ${process.env.DO_AGENT_API_KEY}`,
			"Content-Type": "application/json",
		},
	},
)

console.log(response.data)
