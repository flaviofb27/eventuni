# EventUni — Sistema de Inscrições em Eventos Acadêmicos

Aplicação Web desenvolvida para a disciplina de Programação Web (UFOPA), permitindo o cadastro e gerenciamento de eventos acadêmicos e o controle de inscrições de estudantes com limite de vagas.

## Autor
- **Nome:** Flávio Figueiredo Bentes
- **Matrícula:** 2024013634

## Tecnologias Utilizadas
- **Frontend:** HTML5, CSS3 e JavaScript (Fetch API com async/await)
- **Backend:** Node.js 22+ e Express
- **Banco de Dados:** SQLite com `better-sqlite3`

## Como Instalar e Executar
1. Instale as dependências do projeto:
   `npm install`
2. (Opcional) Copie `.env.example` para `.env` para personalizar porta ou caminho do banco:
   `cp .env.example .env`
3. Inicie o servidor:
   `npm start`
4. Acesse `http://localhost:3000` no navegador.

## Rotas da API

| Método | Rota | Descrição | Sucesso |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/eventos` | Lista todos os eventos com vagas restantes | `200` |
| `GET` | `/api/eventos/:id` | Detalha um evento específico | `200` |
| `POST` | `/api/eventos` | Cadastra um novo evento | `201` |
| `PUT` | `/api/eventos/:id` | Atualiza todos os campos de um evento | `200` |
| `DELETE` | `/api/eventos/:id` | Remove um evento e suas inscrições | `204` |
| `GET` | `/api/eventos/:id/inscricoes` | Lista os inscritos de um evento | `200` |
| `POST` | `/api/eventos/:id/inscricoes` | Inscreve um participante no evento | `201` |
| `DELETE` | `/api/inscricoes/:id` | Cancela uma inscrição | `204` |
| `GET` | `/api/saude` | Verifica o status da aplicação | `200` |

## Decisões
- Optou-se pelo SQLite com `better-sqlite3` por dispensar servidor de banco externo e oferecer operações síncronas simples com suporte nativo a chaves estrangeiras (`ON DELETE CASCADE`) e restrição de unicidade por `(evento_id, email)`.
- A arquitetura segue o padrão MVC estrito, isolando todas as consultas SQL parametrizadas (`?`) nos Models e concentrando validações e regras de negócio (como bloqueio por lotação ou redução inválida de vagas) nos Controllers.
- IDs não numéricos nas rotas retornam status `400` com mensagem explicativa antes de consultar o banco, evitando buscas desnecessárias.
- No cliente, os dados vindos do usuário são inseridos exclusivamente via `textContent` para prevenir injeção de HTML/XSS.
