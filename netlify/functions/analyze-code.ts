import { GoogleGenAI, Type } from "@google/genai";
import type { Handler, HandlerEvent } from "@netlify/functions";

// Mapeia a extensão do arquivo para um nome de linguagem conhecido
const getLanguageName = (extension: string): string => {
    const mapping: { [key: string]: string } = {
        'js': 'JavaScript', 'ts': 'TypeScript', 'jsx': 'JSX', 'tsx': 'TSX', 'py': 'Python', 'java': 'Java', 'c': 'C', 'cpp': 'C++', 'cs': 'C#', 'go': 'Go', 'rb': 'Ruby', 'php': 'PHP', 'html': 'HTML', 'css': 'CSS', 'json': 'JSON', 'md': 'Markdown', 'sh': 'Shell', 'sql': 'SQL', 'yaml': 'YAML', 'yml': 'YAML', 'xml': 'XML',
    };
    return mapping[extension.toLowerCase()] || 'code';
};

const handler: Handler = async (event: HandlerEvent) => {
    if (event.httpMethod !== 'POST') {
        return {
            statusCode: 405,
            body: JSON.stringify({ message: 'Method Not Allowed' }),
        };
    }

    const apiKey = process.env.API_KEY;

    if (!apiKey) {
        return {
            statusCode: 500,
            body: JSON.stringify({ message: "A variável de ambiente API_KEY não está configurada no servidor." }),
        };
    }

    try {
        const { code, fileExtension } = JSON.parse(event.body || '{}');

        if (!code || typeof fileExtension === 'undefined') {
            return {
                statusCode: 400,
                body: JSON.stringify({ message: 'Faltando "code" ou "fileExtension" no corpo da requisição.' }),
            };
        }

        const ai = new GoogleGenAI({ apiKey });
        const language = getLanguageName(fileExtension);

        const prompt = `
You are a world-class AI programming assistant and expert code reviewer. Your task is to analyze the provided code for any errors, bugs, anti-patterns, or potential improvements.

The user will provide a code snippet. You must respond with a JSON object that strictly adheres to the following schema:
{ "explanation": "A concise, markdown-formatted explanation of the issues found and the rationale behind the proposed fix.", "fixedCode": "The complete, corrected version of the code snippet." }

Do not add any text before or after the JSON object.

Here is the ${language} code to analyze:
\`\`\`${language}
${code}
\`\`\`
`;
        
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-pro',
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        explanation: { type: Type.STRING },
                        fixedCode: { type: Type.STRING },
                    },
                    required: ['explanation', 'fixedCode'],
                },
            },
        });

        const jsonText = response.text.trim();
        const result = JSON.parse(jsonText);

        return {
            statusCode: 200,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(result),
        };

    } catch (error) {
        console.error("Erro na função Netlify:", error);
        const errorMessage = error instanceof Error ? error.message : "Um erro desconhecido ocorreu";
        return {
            statusCode: 500,
            body: JSON.stringify({ message: "Falha ao obter análise da IA.", details: errorMessage }),
        };
    }
};

export { handler };
