
const AppDataSource = require('../config/database');
const PreTriagemSchema = require('../entities/PreTriagem');

const DisponibilidadeSchema = require('../entities/Disponibilidade');
const ClinicaEspecSchema = require('../entities/ClinicaEspec');
const GroqService = require('../iaTriagem/GroqService');

const PacienteSchema = require('../entities/Paciente');


class PreTriagemService {
  constructor() {
    this.repository = AppDataSource.getRepository(PreTriagemSchema);

    this.disponibilidadeRepository = AppDataSource.getRepository(DisponibilidadeSchema);
    this.clinicaEspecRepository = AppDataSource.getRepository(ClinicaEspecSchema);
  }


  async listarDisponibilidadesDisponiveis() {
  // Obtém a data e o horário atuais
  const agora = new Date();


  const partesData = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Recife',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(agora);

  const dataFormatada = Object.fromEntries(
    partesData.map(parte => [parte.type, parte.value])
  );

  const dataAtual =
    `${dataFormatada.year}-${dataFormatada.month}-${dataFormatada.day}`;

  const partesHora = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'America/Recife',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(agora);

  const horarioFormatado = Object.fromEntries(
    partesHora.map(parte => [parte.type, parte.value])
  );

  const horarioAtual =
    `${horarioFormatado.hour}:${horarioFormatado.minute}:${horarioFormatado.second}`;


  // const dataAtual = agora.toLocaleDateString('en-CA', {
  //   timeZone: 'America/Recife',
  // });

  // const horarioAtual = agora.toLocaleTimeString('pt-BR', {
  //   timeZone: 'America/Recife',
  //   hour12: false,
  // });



  // Busca as disponibilidades cadastradas como DISPONIVEL
  const disponibilidades = await this.disponibilidadeRepository.find({
    where: {
      status: 'DISPONIVEL',
    },
    relations: {
      profissionalClinica: {
        clinica: true,
      },
    },
  });

  // Mantém somente horários futuros ou ainda em andamento
  const disponibilidadesFuturas = disponibilidades.filter(
    disponibilidade => {
      const dataAtendimento = disponibilidade.data_atendimento;

      if (dataAtendimento > dataAtual) {
        return true;
      }

      if (dataAtendimento === dataAtual) {
        return disponibilidade.hora_fim > horarioAtual;
      }

      return false;
    }
  );

  // Busca as especialidades vinculadas às clínicas
  const clinicasEspecialidades = await this.clinicaEspecRepository.find({
    relations: {
      clinica: true,
      especialidade: true,
    },
  });

  // Cruza as disponibilidades com as especialidades da clínica
  const resultado = disponibilidadesFuturas.flatMap(disponibilidade => {
    const idClinica = disponibilidade.profissionalClinica.id_clinica;

    const especialidadesDaClinica = clinicasEspecialidades.filter(
      item => String(item.id_clinica) === String(idClinica)
    );

    return especialidadesDaClinica.map(item => ({
      id_profissional_clinica:
        disponibilidade.id_profissional_clinica,

      id_clinica: item.id_clinica,
      nome_clinica: item.clinica.nome,
      id_especialidade: item.id_especialidade,
      nome_especialidade: item.especialidade.nome,
      data: disponibilidade.data_atendimento,
      hora_inicio: disponibilidade.hora_inicio,
      hora_fim: disponibilidade.hora_fim,
      duracao_minutos: disponibilidade.duracao_minutos,
    }));
  });

  return resultado;
}




// async listarDisponibilidadesDisponiveis() {
//   // 1. Busca as disponibilidades cadastradas como DISPONIVEL
//   const disponibilidades = await this.disponibilidadeRepository.find({
//     where: {
//       status: 'DISPONIVEL',
//     },
//     relations: {
//       profissionalClinica: {
//         clinica: true,
//       },
//     },
//   });



//   // 2. Busca as especialidades vinculadas às clínicas
//   const clinicasEspecialidades = await this.clinicaEspecRepository.find({
//     relations: {
//       clinica: true,
//       especialidade: true,
//     },
//   });

//   // 3. Cruza as disponibilidades com as especialidades da clínica
//   const resultado = disponibilidades.flatMap(disponibilidade => {

//     const idClinica = disponibilidade.profissionalClinica.id_clinica;

//     const especialidadesDaClinica = clinicasEspecialidades.filter(
//       item => String(item.id_clinica) === String(idClinica)
//     );

//     // 4. Monta os dados que serão disponibilizados ao frontend
//     return especialidadesDaClinica.map(item => ({
//       id_profissional_clinica:
//         disponibilidade.id_profissional_clinica,

//       id_clinica:
//         item.id_clinica,

//       nome_clinica:
//         item.clinica.nome,

//       id_especialidade:
//         item.id_especialidade,

//       nome_especialidade:
//         item.especialidade.nome,

//       data:
//         disponibilidade.data_atendimento,

//       hora_inicio:
//         disponibilidade.hora_inicio,

//       hora_fim:
//         disponibilidade.hora_fim,

//       duracao_minutos:
//         disponibilidade.duracao_minutos,
//     }));
//   });

//   return resultado;
// }





async listarEspecialidadesDisponiveis() {
  const disponibilidades = await this.listarDisponibilidadesDisponiveis();

  const especialidades = disponibilidades.map(item => ({
    id_especialidade: item.id_especialidade,
    nome: item.nome_especialidade,
  }));

  // Remove especialidades repetidas
  return especialidades.filter((item, index, lista) =>
    index === lista.findIndex(
      especialidade =>
        String(especialidade.id_especialidade) ===
        String(item.id_especialidade)
    )
  );
}



async analisarRelatoComIA(relatoSintomas) {
  const especialidadesDisponiveis =
    await this.listarEspecialidadesDisponiveis();

  if (especialidadesDisponiveis.length === 0) {
    throw new Error(
      'Não existem especialidades com disponibilidades no momento.'
    );
  }

  const resultadoIA = await GroqService.analisarSintomas(
    relatoSintomas,
    especialidadesDisponiveis
  );

  const especialidadeValida = especialidadesDisponiveis.find(
    item =>
      String(item.id_especialidade) ===
      String(resultadoIA.id_especialidade_sugerida)
  );

  if (!especialidadeValida) {
    throw new Error(
      'A especialidade sugerida pela IA não está disponível.'
    );
  }

  const disponibilidadesCompativeis =
    (await this.listarDisponibilidadesDisponiveis()).filter(
      item =>
        String(item.id_especialidade) ===
        String(especialidadeValida.id_especialidade)
    );

  return {
    resultadoIA,
    especialidadeValida,
    disponibilidadesCompativeis,
  };
}


// async testarBuscaPorUsuario(idUsuario) {
//   const resultado = await AppDataSource
//     .getRepository(PacienteSchema)
//     .find({
//       where: {
//         usuario: {
//           id_usuario: idUsuario,
//         },
//       },
//     });

//   console.log('Pacientes encontrados:', resultado);

//   return resultado;
// }



async buscarPorPacienteComIA(idUsuario) {
  return await this.repository
    .createQueryBuilder('preTriagem')
    .leftJoinAndSelect('preTriagem.paciente', 'paciente')
    .leftJoinAndSelect(
      'preTriagem.especialidadeSugerida',
      'especialidadeSugerida'
    )
    .where('paciente.id_usuario = :idUsuario', {
      idUsuario,
    })
    .andWhere('preTriagem.resumo_ia IS NOT NULL')
    .getMany();
}





async criarComIA(dados) {
  const {
    id_paciente,
    descricao_sintomas,
    duracao_sintomas,
    intensidade,
  } = dados;

  // Realiza a análise dos sintomas com a IA
  const analise = await this.analisarRelatoComIA(
    descricao_sintomas
  );

  // Monta os dados que serão salvos no PostgreSQL
  const dadosPreTriagem = {
    id_paciente,
    id_especialidade_sugerida:
      analise.especialidadeValida.id_especialidade,
    descricao_sintomas,
    duracao_sintomas,
    intensidade,
    nivel_prioridade: 'BAIXA',
    resumo_ia: analise.resultadoIA.resumo_ia,
  };

  // Cria e salva a pré-triagem
  const novaPreTriagem = this.repository.create(
    dadosPreTriagem
  );

  const preTriagemSalva = await this.repository.save(
    novaPreTriagem
  );

  // Retorna os dados da pré-triagem e os horários disponíveis
  return {
     id_triagem: preTriagemSalva.id_triagem,
  id_paciente: preTriagemSalva.id_paciente,
  resultadoIA: analise.resultadoIA,
  especialidadeValida: analise.especialidadeValida,
  disponibilidadesCompativeis: analise.disponibilidadesCompativeis,
  };
}






  async criar(dados) {
    const preTriagem = this.repository.create(dados);
    return await this.repository.save(preTriagem);
  }

  async listar() {
    return await this.repository.find({
      relations: {
        paciente: true,
        especialidadeSugerida: true,
      },
    });
  }

  

  async buscarPorId(id) {
    return await this.repository.findOne({
      where: { id_triagem: id },
      relations: {
        paciente: true,
        especialidadeSugerida: true,
      },
    });
  }

  async atualizar(id, dados) {
    const preTriagem = await this.buscarPorId(id);

    if (!preTriagem) {
      throw new Error('Pré-triagem não encontrada.');
    }

    await this.repository.update(id, dados);
    return await this.buscarPorId(id);
  }

  async deletar(id) {
    const preTriagem = await this.buscarPorId(id);

    if (!preTriagem) {
      throw new Error('Pré-triagem não encontrada.');
    }

    return await this.repository.delete(id);
  }
}

module.exports = new PreTriagemService();
