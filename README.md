# 🩺 API Backend, Saúde na Palma da Mão

<p align="center">
  <img src="https://img.shields.io/badge/status-em%20desenvolvimento-blue" alt="Status do Projeto">
  <img src="https://img.shields.io/badge/Node.js-339933?style=flat&logo=nodedotjs&logoColor=white" alt="Node.js">
  <img src="https://img.shields.io/badge/Express.js%205-000000?style=flat&logo=express&logoColor=white" alt="Express.js">
  <img src="https://img.shields.io/badge/PostgreSQL-4169E1?style=flat&logo=postgresql&logoColor=white" alt="PostgreSQL">
  <img src="https://img.shields.io/badge/TypeORM-FE0803?style=flat&logo=typeorm&logoColor=white" alt="TypeORM">
  <img src="https://img.shields.io/badge/JWT-000000?style=flat&logo=jsonwebtokens&logoColor=white" alt="JWT">
  <img src="https://img.shields.io/badge/IA-Groq-F55036?style=flat" alt="Groq">
  <img src="https://img.shields.io/badge/Swagger-85EA2D?style=flat&logo=swagger&logoColor=black" alt="Swagger">
</p>

Repositório oficial do **Back-end (API REST)** da aplicação **Saúde na Palma da Mão** (app **TriaOrto+**), desenvolvido como artefato do Projeto Integrador do 3º período do curso de Análise e Desenvolvimento de Sistemas da **Faculdade Senac Pernambuco**.

| Recurso | Link |
| --- | --- |
| API em produção | https://backend-saude-na-palma-da-mao-express.onrender.com/api/v1 |
| Documentação Swagger | https://backend-saude-na-palma-da-mao-express.onrender.com/api/v1/docs/ |
| Verificação de saúde | https://backend-saude-na-palma-da-mao-express.onrender.com/api/v1/health |

> A API está hospedada no plano gratuito do Render. Depois de um período sem uso, a primeira requisição pode demorar alguns segundos enquanto o serviço é reativado.

---

## 📑 Sumário

- [Sobre o projeto](#-sobre-o-projeto)
- [Funcionalidades implementadas](#-funcionalidades-implementadas)
- [Pré-triagem com Inteligência Artificial](#-pré-triagem-com-inteligência-artificial)
- [Tecnologias](#️-tecnologias)
- [Estrutura do projeto](#️-estrutura-do-projeto)
- [Modelo de dados](#️-modelo-de-dados)
- [Endpoints](#-endpoints)
- [Autenticação e perfis de acesso](#-autenticação-e-perfis-de-acesso)
- [Como executar localmente](#️-como-executar-localmente)
- [Testando a API](#-testando-a-api)
- [Deploy](#-deploy)
- [Segurança e LGPD](#-segurança-e-lgpd)
- [Próximos passos](#-próximos-passos)
- [Equipe](#-equipe-de-desenvolvimento)
- [Cronograma](#-cronograma-de-entregas-acadêmicas)

---

## 🎯 Sobre o Projeto

O **Saúde na Palma da Mão** é uma plataforma digital voltada a reduzir barreiras de acesso aos serviços de saúde e facilitar o agendamento de consultas, especialmente para pessoas idosas e seus cuidadores. O foco inicial está nas especialidades de **Ortopedia e Fisioterapia**.

Esta API, construída com **Node.js + Express** e **PostgreSQL** (via **TypeORM**), é a camada de comunicação entre o banco de dados e os clientes da aplicação:

- **Frontend Web** desenvolvido em Angular;
- **Aplicação mobile** desenvolvida em React Native.

Além do gerenciamento de usuários, clínicas, profissionais, horários e agendamentos, a API conta com um módulo de **pré-triagem assistida por Inteligência Artificial**, que analisa o relato de sintomas do paciente, sugere a especialidade adequada e devolve os horários disponíveis para essa especialidade.

---

## ✅ Funcionalidades Implementadas

| Módulo | O que já faz | Requisitos (SRS) |
| --- | --- | --- |
| **Autenticação** | Cadastro de pacientes, login com e-mail e senha, emissão de token JWT | RF-001, RF-002 |
| **Usuários** | CRUD de usuários com perfis `PACIENTE`, `PROFISSIONAL` e `ADMINISTRADOR`; senhas com hash bcrypt | RF-001, RF-002 |
| **Administrador inicial** | Seed que cria ou sincroniza a conta de administrador a partir das variáveis de ambiente | RF-010 |
| **Clínicas** | CRUD de clínicas parceiras (escrita restrita a administradores) | RF-003 |
| **Especialidades** | CRUD do catálogo de especialidades | RF-004 |
| **Clínica × Especialidade** | Vínculo entre clínicas e as especialidades que atendem | RF-003, RF-004 |
| **Pacientes** | CRUD dos dados complementares do paciente (CPF, nascimento, sexo, observações) | RF-001 |
| **Profissionais** | CRUD de profissionais com conselho (CRM, CREFITO), registro e UF (escrita restrita a administradores) | RF-005 |
| **Profissional × Clínica** | Vínculo do profissional com as clínicas onde atende | RF-005 |
| **Profissional × Especialidade** | Vínculo do profissional com suas especialidades | RF-005 |
| **Disponibilidades** | Cadastro de janelas de atendimento (data, início, fim, duração) com status `DISPONIVEL`, `RESERVADO` ou `BLOQUEADO` | RF-006 |
| **Agendamentos** | CRUD de consultas com status `PENDENTE`, `CONFIRMADO`, `CANCELADO` ou `CONCLUIDO` | RF-007, RF-008, RF-009 |
| **Pré-triagem** | CRUD manual das pré-triagens | — |
| **Pré-triagem com IA** | Análise do relato por IA, sugestão de especialidade, gravação da triagem e retorno de horários compatíveis; histórico do paciente autenticado | 2ª entrega |
| **Mensagens de triagem** | Registro das mensagens trocadas entre `PACIENTE` e `IA` em uma triagem, com ordem | 2ª entrega |
| **Triagem × Agendamento** | Associação entre uma pré-triagem e o agendamento gerado a partir dela | 2ª entrega |
| **Notificações** | Notificações por usuário (`AGENDAMENTO`, `LEMBRETE`, `SISTEMA`), listagem por usuário e marcação como lida | — |
| **Documentação** | Swagger UI servido pela própria API em `/api/v1/docs` | — |

---

## 🤖 Pré-triagem com Inteligência Artificial

A pré-triagem com IA ajuda o paciente a chegar à especialidade certa a partir de um relato em linguagem natural (ex.: *"Estou sentindo dor no joelho direito ao caminhar"*).

### Como funciona

```mermaid
sequenceDiagram
    autonumber
    participant App as App (Web/Mobile)
    participant API as API Express
    participant DB as PostgreSQL
    participant IA as Groq (LLM)

    App->>API: POST /api/v1/pre-triagens/ia (JWT + relato)
    API->>DB: Busca disponibilidades com status DISPONIVEL
    API->>API: Mantém apenas horários futuros (fuso America/Recife)
    API->>DB: Cruza com as especialidades de cada clínica
    API->>IA: Relato + lista de especialidades com horários livres
    IA-->>API: JSON { id_especialidade_sugerida, resumo_ia }
    API->>API: Valida se a especialidade sugerida está na lista
    API->>DB: Salva a pré-triagem (com resumo_ia)
    API-->>App: Triagem + especialidade + horários compatíveis
```

1. O app envia o relato do paciente, a duração e a intensidade dos sintomas (escala de 1 a 10).
2. A API monta a lista de **especialidades que têm horário livre** naquele momento: considera apenas disponibilidades `DISPONIVEL`, futuras ou ainda em andamento (fuso `America/Recife`), e cruza com as especialidades atendidas por cada clínica.
3. Essa lista e o relato são enviados ao modelo **`openai/gpt-oss-20b`**, executado na plataforma **[Groq](https://groq.com/)**.
4. O prompt de sistema define limites claros para a IA:
   - escolher **somente** entre as especialidades recebidas, sem inventar nomes ou identificadores;
   - **não** fazer diagnósticos médicos;
   - **não** definir nível de urgência;
   - devolver `null` quando nenhuma especialidade for adequada;
   - responder exclusivamente em JSON, com `id_especialidade_sugerida` e `resumo_ia`.
5. A API **valida** a resposta: se a especialidade sugerida não estiver entre as disponíveis, a requisição é recusada. A IA nunca grava dados diretamente.
6. A pré-triagem é salva na tabela `pre_triagem` com o resumo gerado e a resposta inclui os horários compatíveis, prontos para o paciente escolher e agendar.

> No estado atual, o campo `nivel_prioridade` é gravado sempre como `BAIXA`, já que a IA, por decisão de projeto, não classifica urgência.

### Endpoints

| Método | Rota | Descrição |
| --- | --- | --- |
| `POST` | `/api/v1/pre-triagens/ia` | Cria uma pré-triagem analisada pela IA e retorna os horários compatíveis |
| `GET` | `/api/v1/pre-triagens/ia` | Lista o histórico de pré-triagens com IA do **usuário autenticado** |

Ambos exigem o cabeçalho `Authorization: Bearer <token>`.

**Exemplo de requisição**

```http
POST /api/v1/pre-triagens/ia
Content-Type: application/json
Authorization: Bearer <token>

{
  "id_paciente": 21,
  "descricao_sintomas": "Estou sentindo dor no joelho direito ao caminhar.",
  "duracao_sintomas": "3 dias",
  "intensidade": 5
}
```

**Exemplo de resposta (`201 Created`)**

```json
{
  "id_triagem": "6",
  "id_paciente": 21,
  "resultadoIA": {
    "id_especialidade_sugerida": "19",
    "resumo_ia": "Paciente relata dor no joelho direito ao caminhar."
  },
  "especialidadeValida": {
    "id_especialidade": "19",
    "nome": "Joelho"
  },
  "disponibilidadesCompativeis": [
    {
      "id_profissional_clinica": "1",
      "id_clinica": "1",
      "nome_clinica": "Clínica Ortopédica do Recife",
      "id_especialidade": "19",
      "nome_especialidade": "Joelho",
      "data": "2026-11-30",
      "hora_inicio": "13:00:00",
      "hora_fim": "18:00:00",
      "duracao_minutos": 30
    }
  ]
}
```

**Possíveis erros (`500`)**

| Mensagem | Causa |
| --- | --- |
| `Não existem especialidades com disponibilidades no momento.` | Nenhuma disponibilidade futura cadastrada para clínicas com especialidade vinculada |
| `A especialidade sugerida pela IA não está disponível.` | A IA retornou `null` ou um identificador fora da lista |

### Provedores de IA

| Arquivo | Provedor | Uso atual |
| --- | --- | --- |
| `src/iaTriagem/GroqService.js` | Groq (`groq-sdk`) | **Em produção**: análise dos sintomas |
| `src/iaTriagem/GeminiService.js` | Google Gemini (`@google/genai`) | Apenas teste de conexão; não é usado no fluxo da triagem |

---

## 🛠️ Tecnologias

| Tecnologia | Uso no projeto |
| --- | --- |
| [Node.js](https://nodejs.org/) | Ambiente de execução (JavaScript, CommonJS) |
| [Express 5](https://expressjs.com/) | Rotas, middlewares e servidor HTTP |
| [PostgreSQL](https://www.postgresql.org/) | Banco de dados relacional |
| [TypeORM](https://typeorm.io/) | Mapeamento das entidades (`EntitySchema`) e acesso ao banco |
| [jsonwebtoken](https://github.com/auth0/node-jsonwebtoken) | Geração e validação de tokens JWT |
| [bcryptjs](https://github.com/dcodeIO/bcrypt.js) | Hash e verificação de senhas |
| [groq-sdk](https://github.com/groq/groq-typescript) | Integração com o modelo de linguagem da pré-triagem |
| [@google/genai](https://github.com/googleapis/js-genai) | SDK do Gemini (em teste) |
| [cors](https://github.com/expressjs/cors) e [dotenv](https://github.com/motdotla/dotenv) | CORS e variáveis de ambiente |
| [Swagger UI](https://swagger.io/tools/swagger-ui/) | Documentação interativa (`docs/swagger.yaml`) |
| [nodemon](https://nodemon.io/) | Recarga automática em desenvolvimento |
| [Render](https://render.com/) | Hospedagem da API e do banco |

---

## 🏗️ Estrutura do Projeto

A aplicação segue uma arquitetura em camadas: **rotas → controllers → services → entities**.

```text
backend-Saude-na-palma-da-mao-express/
├── docs/
│   └── swagger.yaml            # Especificação OpenAPI servida em /api/v1/docs
├── src/
│   ├── config/
│   │   └── database.js         # DataSource do TypeORM (PostgreSQL)
│   ├── controllers/            # Recebem a requisição e montam a resposta HTTP
│   ├── entities/               # Tabelas e relacionamentos (EntitySchema)
│   ├── iaTriagem/
│   │   ├── GroqService.js      # Análise de sintomas com IA
│   │   └── GeminiService.js    # Teste de conexão com o Gemini
│   ├── middlewares/
│   │   ├── authMiddleware.js   # Valida o token JWT
│   │   └── adminMiddleware.js  # Restringe a rota ao perfil ADMINISTRADOR
│   ├── routes/                 # Definição dos endpoints por módulo
│   ├── seeds/
│   │   └── seedAdmin.js        # Cria ou sincroniza o administrador inicial
│   ├── services/               # Regras de negócio e acesso aos repositórios
│   └── server.js               # Configura o Express, as rotas e inicia o servidor
├── .env.example
├── package.json
├── requisicoes_test.http       # Coleção de requisições (REST Client)
└── README.md
```

| Camada | Responsabilidade |
| --- | --- |
| **Routes** | Declaram os endpoints e aplicam os middlewares de autorização |
| **Controllers** | Leem `req`, chamam o service e devolvem o status HTTP adequado |
| **Services** | Regras de negócio (ex.: cruzamento de disponibilidades e validação da IA) |
| **Entities** | Estrutura das tabelas, enums e relacionamentos |
| **Middlewares** | Autenticação (JWT) e autorização por perfil |
| **iaTriagem** | Comunicação com os provedores de IA |

---

## 🗄️ Modelo de Dados

```mermaid
erDiagram
    USUARIO ||--o| PACIENTE : "é"
    USUARIO ||--o| PROFISSIONAL : "é"
    USUARIO ||--o{ NOTIFICACAO : recebe
    CLINICA ||--o{ CLINICA_ESPECIALIDADE : oferece
    ESPECIALIDADE ||--o{ CLINICA_ESPECIALIDADE : ""
    PROFISSIONAL ||--o{ PROFISSIONAL_ESPECIALIDADE : possui
    ESPECIALIDADE ||--o{ PROFISSIONAL_ESPECIALIDADE : ""
    PROFISSIONAL ||--o{ PROFISSIONAL_CLINICA : "atende em"
    CLINICA ||--o{ PROFISSIONAL_CLINICA : ""
    PROFISSIONAL_CLINICA ||--o{ DISPONIBILIDADE : define
    PROFISSIONAL_CLINICA ||--o{ AGENDAMENTO : realiza
    PACIENTE ||--o{ AGENDAMENTO : marca
    ESPECIALIDADE ||--o{ AGENDAMENTO : ""
    PACIENTE ||--o{ PRE_TRIAGEM : faz
    ESPECIALIDADE ||--o{ PRE_TRIAGEM : "sugerida em"
    PRE_TRIAGEM ||--o{ MENSAGEM_TRIAGEM : contém
    PRE_TRIAGEM ||--o{ TRIAGEM_AGENDAMENTO : gera
    AGENDAMENTO ||--o{ TRIAGEM_AGENDAMENTO : ""
```

| Tabela | Principais campos |
| --- | --- |
| `usuario` | `nome`, `email`, `senha_hash`, `telefone`, `tipo_usuario` (`PACIENTE` / `PROFISSIONAL` / `ADMINISTRADOR`), `ativo` |
| `paciente` | `id_usuario`, `cpf`, `data_nascimento`, `sexo`, `observacoes` |
| `profissional` | `id_usuario`, `cpf`, `conselho`, `registro_profissional`, `uf_registro`, `ativo` |
| `clinica` | `nome`, `cnpj`, `telefone`, `email`, endereço, `uf`, `ativo` |
| `especialidade` | `nome`, `descricao`, `ativo` |
| `disponibilidade` | `id_profissional_clinica`, `data_atendimento`, `hora_inicio`, `hora_fim`, `duracao_minutos`, `status` |
| `agendamento` | `id_paciente`, `id_profissional_clinica`, `id_especialidade`, `data_hora`, `status`, `observacao` |
| `pre_triagem` | `id_paciente`, `id_especialidade_sugerida`, `descricao_sintomas`, `duracao_sintomas`, `intensidade`, `nivel_prioridade`, `resumo_ia` |
| `mensagem_triagem` | `id_triagem`, `autor` (`PACIENTE` / `IA`), `conteudo`, `ordem` |
| `triagem_agendamento` | `id_triagem`, `id_agendamento` |
| `notificacao` | `id_usuario`, `titulo`, `mensagem`, `tipo` (`AGENDAMENTO` / `LEMBRETE` / `SISTEMA`), `lida` |

As tabelas são criadas e atualizadas automaticamente pelo TypeORM (`synchronize: true`).

---

## 🔗 Endpoints

Prefixo de todas as rotas: **`/api/v1`**. Legenda: 🔓 pública · 🔐 exige JWT · 👑 exige JWT de administrador.

| Recurso | Rotas | Acesso |
| --- | --- | --- |
| Saúde | `GET /health` | 🔓 |
| Documentação | `GET /docs` | 🔓 |
| Autenticação | `POST /auth/cadastro` · `POST /auth/login` | 🔓 |
| Usuários | `GET /usuarios` · `POST /usuarios` | 👑 |
| | `GET` · `PUT` · `DELETE /usuarios/:id` | 🔐 |
| Clínicas | `GET /clinicas` · `GET /clinicas/:id` | 🔐 |
| | `POST /clinicas` · `PUT` · `DELETE /clinicas/:id` | 👑 |
| Profissionais | `GET /profissionais` · `GET /profissionais/:id` | 🔐 |
| | `POST /profissionais` · `PUT` · `DELETE /profissionais/:id` | 👑 |
| Pacientes | CRUD em `/pacientes` e `/pacientes/:id` | 🔐 |
| Especialidades | CRUD em `/especialidades` e `/especialidades/:id` | 🔓 |
| Clínica × Especialidade | `GET` · `POST /clinica-especialidade` · `GET` · `DELETE /clinica-especialidade/:idClinica/:idEspecialidade` | 🔓 |
| Profissional × Clínica | CRUD em `/profissional-clinica` e `/profissional-clinica/:id` | 🔓 |
| Profissional × Especialidade | `GET` · `POST /profissional-especialidade` · `GET` · `DELETE /profissional-especialidade/:idProfissional/:idEspecialidade` | 🔓 |
| Disponibilidades | CRUD em `/disponibilidades` e `/disponibilidades/:id` | 🔓 |
| Agendamentos | CRUD em `/agendamentos` e `/agendamentos/:id` | 🔓 |
| Pré-triagem com IA | `POST /pre-triagens/ia` · `GET /pre-triagens/ia` | 🔐 |
| Pré-triagens | CRUD em `/pre-triagens` e `/pre-triagens/:id` | 🔐 |
| Mensagens de triagem | CRUD em `/mensagens-triagem` e `/mensagens-triagem/:id` | 🔐 |
| Triagem × Agendamento | CRUD em `/triagem-agendamentos` e `/triagem-agendamentos/:id` | 🔐 |
| Notificações | CRUD em `/notificacoes` e `/notificacoes/:id` | 🔐 |
| | `GET /notificacoes/usuario/:idUsuario` · `PATCH /notificacoes/:id/lida` | 🔐 |

Os detalhes de cada rota (corpo da requisição, exemplos e respostas) estão no **[Swagger](https://backend-saude-na-palma-da-mao-express.onrender.com/api/v1/docs/)**.

---

## 🔐 Autenticação e Perfis de Acesso

1. **Cadastro** (`POST /auth/cadastro`): cria uma conta com perfil `PACIENTE`. Campos: `nome`, `email`, `senha` e `telefone` (opcional).
2. **Login** (`POST /auth/login`): recebe `email` e `senha` e retorna um `token` JWT e os dados básicos do usuário.
3. **Uso do token**: envie em todas as rotas protegidas:

   ```http
   Authorization: Bearer <token>
   ```

O token carrega `id_usuario` e `tipo_usuario` e expira conforme `JWT_EXPIRES_IN` (padrão `24h`). Contas com `ativo = false` não conseguem fazer login.

Perfis:

- **PACIENTE**: criado pelo cadastro público.
- **PROFISSIONAL**: criado por um administrador.
- **ADMINISTRADOR**: criado pelo seed (`npm run seed:admin`), executado automaticamente no `npm start`.

---

## ⚙️ Como Executar Localmente

### Pré-requisitos

- [Node.js](https://nodejs.org/) (versão LTS) e npm
- [PostgreSQL](https://www.postgresql.org/download/) em execução, com um banco criado para o projeto
- [Git](https://git-scm.com/)
- Uma chave de API da [Groq](https://console.groq.com/keys), para a pré-triagem com IA

### 1. Clone o repositório

```bash
git clone https://github.com/EdsonAguiar888/backend-Saude-na-palma-da-mao-express.git
cd backend-Saude-na-palma-da-mao-express
```

### 2. Instale as dependências

```bash
npm install
```

### 3. Configure as variáveis de ambiente

Crie um arquivo `.env` na raiz do projeto:

```env
# Servidor
APP_PORT=3000

# Banco de dados (PostgreSQL)
DB_HOST=localhost
DB_PORT=5432
DB_USER=postgres
DB_PASSWORD=sua_senha
DB_NAME=saude_na_palma_mao

# Autenticação
JWT_SECRET=defina_uma_chave_secreta_forte
JWT_EXPIRES_IN=24h

# Administrador inicial (criado pelo seed)
ADMIN_NAME=Administrador
ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=defina_uma_senha_forte

# Inteligência Artificial
GROQ_API_KEY=sua_chave_groq
# GEMINI_API_KEY=sua_chave_gemini   # opcional, usado apenas em teste
```

| Variável | Obrigatória | Descrição |
| --- | --- | --- |
| `APP_PORT` | Não | Porta HTTP (padrão `3000`) |
| `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME` | Sim | Conexão com o PostgreSQL |
| `JWT_SECRET` | Sim | Chave usada para assinar os tokens |
| `JWT_EXPIRES_IN` | Não | Validade do token (padrão `24h`) |
| `ADMIN_NAME` | Não | Nome do administrador (padrão `Administrador`) |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD` | Sim, para o seed | Credenciais do administrador; a senha precisa ter pelo menos 6 caracteres |
| `GROQ_API_KEY` | Sim, para a IA | Chave da Groq usada na pré-triagem |
| `GEMINI_API_KEY` | Não | Chave do Gemini (somente teste) |

> ⚠️ Nunca publique o arquivo `.env` nem credenciais reais no repositório.

### 4. Inicie a API

```bash
# Desenvolvimento, com recarga automática (não executa o seed)
npm run dev

# Execução normal: roda o seed do administrador e inicia o servidor
npm start

# Apenas o seed do administrador
npm run seed:admin
```

Na primeira execução, o TypeORM cria as tabelas automaticamente. A API ficará disponível em:

- API: `http://localhost:3000/api/v1`
- Swagger: `http://localhost:3000/api/v1/docs`
- Health check: `http://localhost:3000/api/v1/health`

### 5. Prepare os dados para testar a IA

Para a pré-triagem com IA retornar resultados, o banco precisa ter, nesta ordem:

1. Especialidades (`POST /especialidades`);
2. Uma clínica (`POST /clinicas`) e o vínculo dela com as especialidades (`POST /clinica-especialidade`);
3. Um profissional (`POST /profissionais`) vinculado à clínica (`POST /profissional-clinica`);
4. Disponibilidades **futuras** com status `DISPONIVEL` (`POST /disponibilidades`);
5. Um usuário paciente com registro em `paciente` (`POST /pacientes`).

---

## 🧪 Testando a API

- **Swagger UI**: em `/api/v1/docs`, clique em **Authorize** e informe o token obtido no login para testar as rotas protegidas.
- **REST Client**: o arquivo `requisicoes_test.http` reúne exemplos de requisições para todos os módulos. Use a extensão [REST Client](https://marketplace.visualstudio.com/items?itemName=humao.rest-client) do VS Code e ajuste as variáveis `baseUrl` e `token` no início do arquivo.

Ainda não há testes automatizados configurados (`npm test` apenas exibe uma mensagem).

---

## 🚀 Deploy

A API e o banco PostgreSQL estão hospedados no **[Render](https://render.com/)**.

| Configuração | Valor |
| --- | --- |
| Build command | `npm install` |
| Start command | `npm start` |
| Variáveis de ambiente | Todas as listadas na seção [variáveis de ambiente](#3-configure-as-variáveis-de-ambiente) |

A cada inicialização, o `npm start` executa o seed: cria o administrador se ele ainda não existir ou sincroniza nome, senha e status ativo com `ADMIN_NAME`, `ADMIN_EMAIL` e `ADMIN_PASSWORD`. Assim, o valor de `ADMIN_PASSWORD` passa a ser a senha de login do administrador após cada deploy.

Documentação oficial: [Node.js/Express no Render](https://render.com/docs/deploy-node-express-app) e [PostgreSQL no Render](https://render.com/docs/databases).

---

## 🛡️ Segurança e LGPD

Por lidar com dados de saúde, a API adota:

- senhas armazenadas apenas como hash (bcrypt);
- autenticação por JWT e autorização por perfil (`adminMiddleware`);
- credenciais e chaves de API em variáveis de ambiente;
- IA restrita: sem diagnóstico, sem classificação de urgência e com validação da resposta antes de gravar;
- HTTPS no ambiente de produção (Render).

O tratamento de dados pessoais deve observar a [Lei nº 13.709/2018 (LGPD)](https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm). O relato de sintomas é enviado a um provedor externo de IA (Groq); por isso, recomenda-se não incluir no relato dados que identifiquem o paciente.

---

## 🧭 Próximos Passos

- [ ] Proteger com JWT as rotas que ainda estão públicas (especialidades, vínculos, disponibilidades e agendamentos), restringindo a escrita aos perfis adequados.
- [ ] Usar o paciente do token na pré-triagem com IA, em vez de receber `id_paciente` no corpo da requisição.
- [ ] Regras de negócio no agendamento: impedir conflito de horário e atualizar o status da disponibilidade (`RESERVADO`) ao agendar.
- [ ] Documentar no Swagger os módulos de pré-triagem manual, mensagens de triagem, triagem × agendamento e notificações.
- [ ] Retornar `400`/`404` em vez de `500` para erros de validação da pré-triagem com IA.
- [ ] Substituir `synchronize: true` por migrations versionadas.
- [ ] Adicionar testes automatizados (Jest ou Vitest).

---

## 👥 Equipe de Desenvolvimento

- Danilo Henrique
- Edson Aguiar
- Estevão Enoque
- Evencio Neto
- Igor Barbosa
- José Paulo Coutinho
- Mayara M. da Silva

**Docente responsável:** Prof. Dr. Geraldo Gomes da Cruz Júnior

**Professora de UX:** Profa. Ms. Samantha Pimentel

---

## 📅 Cronograma de Entregas Acadêmicas

| Entrega | Data | Escopo | Situação |
| --- | --- | --- | --- |
| 1ª | 14/10/2026 | MVP Web: frontend Angular, API Express.js e banco PostgreSQL | ✅ Concluída |
| 2ª | 09/12/2026 | Aplicação mobile em React Native integrada à API, com pré-triagem por Inteligência Artificial | 🚧 Em andamento (pré-triagem com IA já disponível na API) |

---

## 📄 Licença

Projeto desenvolvido para fins acadêmicos no âmbito da Faculdade Senac Pernambuco.
