
const Groq = require('groq-sdk');

class GroqService {
  constructor() {
    this.ai = new Groq({
      apiKey: process.env.GROQ_API_KEY,
    });
  }

  async testarConexao() {
    try {
      const resposta = await this.ai.chat.completions.create({
        model: 'openai/gpt-oss-20b',
        messages: [
          {
            role: 'user',
            content: 'Responda apenas: Conexão com a Groq realizada com sucesso.',
          },
        ],
      });

      return resposta.choices[0].message.content;

    } catch (error) {
      console.error('Erro na comunicação com a Groq:');
      console.error('Mensagem:', error.message);
      console.error('Status:', error.status);

      throw error;
    }
  }

  async analisarSintomas(relatoSintomas, especialidadesDisponiveis) {
    try {
      const resposta = await this.ai.chat.completions.create({
        model: 'openai/gpt-oss-20b',

        messages: [
          {
            role: 'system',
            content: `
              Você é um assistente de apoio à pré-triagem de pacientes.

              Sua função é analisar relatos de sintomas e sugerir
              uma especialidade adequada dentre as opções fornecidas.

              Regras:
              - Utilize somente as especialidades recebidas.
              - Não invente especialidades ou identificadores.
              - Não realize diagnósticos médicos.
              - Não determine níveis de urgência.
              - Se nenhuma especialidade for adequada, retorne null.
              - Produza um resumo objetivo do relato.

              Retorne exclusivamente um JSON com esta estrutura:

              {
                "id_especialidade_sugerida": "identificador ou null",
                "resumo_ia": "oriente de forma humanizada a especialidade indicada"                
              }
            `,
          },
          {
            role: 'user',
            content: `
              Relato do paciente:
              ${relatoSintomas}

              Especialidades disponíveis:
              ${JSON.stringify(especialidadesDisponiveis)}
            `,
          },
        ],
      });
const conteudo = resposta.choices[0].message.content;

// Remove os marcadores Markdown, caso a IA os utilize
const jsonLimpo = conteudo
  .replace(/```json/gi, '')
  .replace(/```/g, '')
  .trim();

return JSON.parse(jsonLimpo);

    } catch (error) {
      console.error('Erro na análise dos sintomas pela Groq:');
      console.error('Mensagem:', error.message);
      console.error('Status:', error.status);

      throw error;
    }
  }
}

module.exports = new GroqService();
