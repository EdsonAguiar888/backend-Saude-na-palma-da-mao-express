
const PreTriagemService = require('../services/PreTriagemService');

class PreTriagemIAController {

  async criar(req, res) {
    try {
      const resultado = await PreTriagemService.criarComIA(req.body);

      return res.status(201).json(resultado);

    } catch (error) {
      console.error('Erro ao criar pré-triagem com IA:', error);

      return res.status(500).json({
        mensagem: 'Erro ao realizar pré-triagem com IA.',
        erro: error.message,
      });
    }
  }



// async buscar(req, res) {
//   try {
//     const resultado = [
//       {
//         id_triagem: 2,
//         id_paciente: 21,
//         id_especialidade_sugerida: 23,
//         descricao_sintomas: 'Dor no pé ao caminhar.',
//         duracao_sintomas: '3 dias',
//         intensidade: 5,
//         nivel_prioridade: 'BAIXA',
//         resumo_ia: 'Paciente relata dor no pé há três dias.',
//         criado_em: new Date(),
//         paciente: {
//           id_paciente: 5,
//           id_usuario: 1
//         },
//         especialidadeSugerida: {
//           id_especialidade: 23,
//           nome: 'Pé e tornozelo',
//           descricao: 'Especialidade para condições do pé e tornozelo.',
//           ativo: true
//         }
//       }
//     ];

//     return res.status(200).json(resultado);

//   } catch (error) {
//     return res.status(500).json({
//       mensagem: 'Erro ao consultar pré-triagem com IA.',
//       erro: error.message,
//     });
//   }
// }






  async buscar(req, res) {
    try {
    const idUsuario = req.user.id_usuario;

    console.log('ID do usuário autenticado:', idUsuario);

    const resultado = await PreTriagemService.buscarPorPacienteComIA(
  idUsuario
);

      return res.status(200).json(resultado);

    } catch (error) {
      console.error('Erro ao consultar pré-triagem com IA:', error);

      return res.status(500).json({
        mensagem: 'Erro ao consultar pré-triagem com IA.',
        erro: error.message,
      });
    }
  }





}

module.exports = new PreTriagemIAController();
