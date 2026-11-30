
const { GoogleGenAI } = require('@google/genai');

class GeminiService {
  constructor() {
    this.ai = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
    });
  }

  async testarConexao() {
    console.log('1. Iniciando teste da Gemini API');

    try {
      const response = await this.ai.interactions.create(
        {
          model: 'gemini-3.8-flash',
          input: 'Responda apenas: Conexão realizada com sucesso.',
          store: false,
        },
        {
          timeout_ms: 30000,
        }
      );

      console.log('2. Resposta recebida da Gemini');

      return response.output_text;

    } catch (error) {
      console.error('Erro na comunicação com a Gemini:');
      console.error('Nome:', error.name);
      console.error('Mensagem:', error.message);
      console.error('Status:', error.status);
      throw error;
    }
  }
}

module.exports = new GeminiService();
