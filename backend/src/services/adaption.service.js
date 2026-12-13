const ADAPTION_URL = 'https://api.prod.adaptionlabs.ai/api/v1/responses';
export async function generateAIResponse(message, instructions) {
const apiKey = process.env.ADAPTION_API_KEY;
if (!apiKey) {
    throw new Error('ADAPTION_API_KEY is not configured');
}
const response = await fetch(ADAPTION_URL, {
    method: 'POST',
    headers: {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
    model: 'deepseek-v4-flash',
    instructions,
    input: message,
    max_output_tokens: 4000,
    temperature: 0.4,
    store: false,
    }),
    signal: AbortSignal.timeout(30000),
});
const result = await response.json();
if (!response.ok) {
    throw new Error(
    result.error?.message || `Adaption API error: ${response.status}`,
    );
}
const answer =
result.output_text ||
result.output
    ?.filter((item) => item.type === 'message')
    .flatMap((item) => item.content || [])
    .map((item) => item.text || item.refusal || '')
    .filter(Boolean)
    .join('\n');
if (!answer?.trim()) {
const details = {
    status: result.status,
    error: result.error?.message,
    incompleteReason: result.incomplete_details?.reason,
    outputTypes: result.output?.map((item) => item.type),
};
throw new Error(
    `Adaption returned no text: ${JSON.stringify(details)}`,
);
}
return answer;
}