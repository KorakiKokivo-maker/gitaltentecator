import type { AnalysisResponse } from '../types';

export async function analyzeCodeForErrors(code: string, fileExtension: string): Promise<AnalysisResponse> {
    try {
        const response = await fetch('/.netlify/functions/analyze-code', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ code, fileExtension }),
        });

        if (!response.ok) {
            const errorData = await response.json().catch(() => ({ message: 'Ocorreu um erro desconhecido.' }));
            
            const friendlyMessage = errorData.message && errorData.message.includes("API_KEY") 
                ? "O aplicativo não está configurado corretamente no servidor."
                : `Erro do servidor: ${errorData.message || 'Não foi possível obter detalhes do erro.'}`;
            throw new Error(friendlyMessage);
        }

        return await response.json() as AnalysisResponse;

    } catch (error) {
        console.error("Erro ao chamar a função de análise:", error);
        const errorMessage = error instanceof Error ? error.message : "Por favor, tente novamente.";
        throw new Error(`Falha ao analisar o código. ${errorMessage}`);
    }
}
