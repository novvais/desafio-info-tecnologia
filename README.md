<div align="center">

<img src="https://nestjs.com/img/logo-small.svg" width="72" alt="NestJS" />

# Gestão de Frota API

**Plataforma backend de gerenciamento de frota de veículos**
Desafio Técnico — Aivacol

[![Node.js](https://img.shields.io/badge/Node.js-18%2B-339933?style=flat-square&logo=nodedotjs&logoColor=white)](https://nodejs.org)
[![NestJS](https://img.shields.io/badge/NestJS-11.x-E0234E?style=flat-square&logo=nestjs&logoColor=white)](https://nestjs.com)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.7-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://typescriptlang.org)
[![SQL Server](https://img.shields.io/badge/SQL_Server-2022-CC2927?style=flat-square&logo=microsoftsqlserver&logoColor=white)](https://www.microsoft.com/sql-server)
[![Redis](https://img.shields.io/badge/Redis-7-DC382D?style=flat-square&logo=redis&logoColor=white)](https://redis.io)
[![RabbitMQ](https://img.shields.io/badge/RabbitMQ-3-FF6600?style=flat-square&logo=rabbitmq&logoColor=white)](https://rabbitmq.com)
[![MongoDB](https://img.shields.io/badge/MongoDB-6-47A248?style=flat-square&logo=mongodb&logoColor=white)](https://mongodb.com)
[![Jest](https://img.shields.io/badge/Jest-30.x-C21325?style=flat-square&logo=jest&logoColor=white)](https://jestjs.io)
[![Docker](https://img.shields.io/badge/Docker-Compose-2496ED?style=flat-square&logo=docker&logoColor=white)](https://docs.docker.com/compose)

[Sobre](#-sobre-o-projeto) •
[Stack](#-stack-tecnológica) •
[Como Executar](#-como-executar) •
[Endpoints](#-endpoints-da-api) •
[Testes](#-testes) •
[Status](#-status-de-implementação)

</div>

---

## Sumário

- [Sobre o Projeto](#-sobre-o-projeto)
- [Stack Tecnológica](#-stack-tecnológica)
- [Arquitetura](#-arquitetura)
- [Estrutura de Pastas](#-estrutura-de-pastas)
- [Pré-requisitos](#-pré-requisitos)
- [Variáveis de Ambiente](#-variáveis-de-ambiente)
- [Como Executar](#-como-executar)
  - [Com Docker (Recomendado)](#-com-docker-recomendado)
  - [Execução Local](#-execução-local)
- [Banco de Dados](#-banco-de-dados)
  - [Diagrama de Entidades](#diagrama-de-entidades)
  - [Migrations](#migrations)
  - [Seed](#seed)
- [Endpoints da API](#-endpoints-da-api)
- [Cache Redis](#-cache-redis)
- [Mensageria RabbitMQ](#-mensageria-rabbitmq)
- [Auditoria MongoDB](#-auditoria-mongodb)
- [Testes](#-testes)
- [Status de Implementação](#-status-de-implementação)

---

## Sobre o Projeto

API RESTful desenvolvida como solução para o desafio técnico de backend da **Aivacol**, implementando um módulo completo de **Gestão de Frota de Veículos**.

A aplicação controla o ciclo completo da frota — desde o cadastro de marcas e modelos até o gerenciamento individual de cada veículo — com autenticação JWT em todas as rotas, cache Redis para otimização de leitura, mensageria assíncrona via RabbitMQ e registro de auditoria no MongoDB.

### Funcionalidades implementadas

| Funcionalidade | Categoria | Status |
|---|---|---|
| Autenticação JWT — todas as rotas protegidas | Obrigatório | ✅ |
| CRUD completo de Veículos | Obrigatório | ✅ |
| CRUD completo de Modelos | Obrigatório | ✅ |
| Metadados automáticos (`created_at`, `updated_at`, `created_by`) | Obrigatório | ✅ |
| Cache Redis nas consultas de veículos com TTL configurável | Obrigatório | ✅ |
| Invalidação automática de cache em mutações | Obrigatório | ✅ |
| Seed com `seed_vehicles.json` e usuário padrão `aivacol` | Obrigatório | ✅ |
| Testes Jest (regras de negócio, serviços, validações) | Obrigatório | ✅ |
| CRUD de Marcas com associação a Modelos | Bônus | ✅ |
| CRUD de Usuários | Bônus | ✅ |
| Dockerfile multistage | Bônus | ✅ |
| Docker Compose completo (app + SQL Server + Redis + RabbitMQ + MongoDB) | Bônus | ✅ |
| Mensageria RabbitMQ — eventos assíncronos | Bônus | ✅ |
| Auditoria MongoDB — log de todas as interações | Bônus | ✅ |

---

## Stack Tecnológica

| Tecnologia | Versão | Finalidade |
|---|---|---|
| **Node.js** | 18+ | Runtime JavaScript |
| **NestJS** | 11.x | Framework principal |
| **TypeScript** | 5.7 | Tipagem estática |
| **TypeORM** | 1.x | ORM e gerenciamento de migrations |
| **SQL Server** | 2022 | Banco de dados relacional principal |
| **Redis** | 7 | Cache de consultas com TTL |
| **RabbitMQ** | 3 | Mensageria e processamento assíncrono |
| **MongoDB** | 6 | Auditoria de interações (NoSQL) |
| **Passport + JWT** | — | Autenticação e autorização |
| **bcrypt** | 6.x | Hash de senhas |
| **Jest** | 30.x | Testes automatizados |
| **Docker** | — | Containerização e orquestração |

---

## Arquitetura

A aplicação segue a **Arquitetura Modular** do NestJS, com separação de responsabilidades por domínio. Cada módulo encapsula sua própria entidade, DTOs, serviço e controlador.

```
┌──────────────────────────────────────────────────────────────────┐
│                     Cliente HTTP (Port 3000)                     │
└──────────────────────────┬───────────────────────────────────────┘
                           │
                   [JwtAuthGuard]
                           │
            ┌──────────────▼──────────────┐
            │      Controllers Layer       │
            │ /auth /vehicles /models      │
            │ /brands /users               │
            └──────────────┬──────────────┘
                           │
            ┌──────────────▼──────────────┐
            │       Services Layer         │
            │  Regras de negócio, cache,   │
            │  publicação de eventos       │
            └──┬────────┬────────┬─────────┘
               │        │        │
    ┌──────────▼──┐  ┌──▼───┐  ┌▼──────────────┐
    │  SQL Server  │  │Redis │  │  RabbitMQ      │
    │  (TypeORM)  │  │Cache │  │  audit_queue   │
    └─────────────┘  └──────┘  └───────┬────────┘
                                        │
                               ┌────────▼────────┐
                               │    MongoDB       │
                               │  (Auditoria)     │
                               └─────────────────┘
```

**Fluxo de consulta de veículo (com cache):**

```
GET /vehicles/:id
      │
  JwtAuthGuard
      │
  Controller
      │
  Service ──► Redis HIT? ──► retorna imediatamente
      │
   MISS
      │
  Repository (SQL Server)
      │
  Salva no Redis (TTL)
      │
  retorna ao cliente
```

**Fluxo de mutação (POST / PATCH / DELETE):**

```
POST /vehicles
      │
  JwtAuthGuard (extrai userId do token)
      │
  Controller (injeta created_by = userId)
      │
  Service
      ├──► Repository (SQL Server) — persiste
      ├──► Redis — invalida cache
      ├──► RabbitMQ — publica evento vehicle.created
      └──► MongoDB — registra log de auditoria
```

---

## Estrutura de Pastas

```
gestao-frota/
├── src/
│   ├── main.ts                          # Bootstrap, pipes globais, microserviço RMQ
│   ├── app.module.ts                    # Módulo raiz — importa todos os módulos
│   │
│   ├── auth/                            # Módulo de autenticação
│   │   ├── auth.controller.ts           # POST /auth/login
│   │   ├── auth.service.ts              # Validação de credenciais, geração de JWT
│   │   ├── auth.module.ts
│   │   ├── jwt.strategy.ts              # Estratégia Passport-JWT
│   │   ├── guards/
│   │   │   └── jwt-auth.guard.ts        # Guard aplicado globalmente
│   │   └── auth.service.spec.ts
│   │
│   ├── vehicles/                        # Módulo de veículos (obrigatório)
│   │   ├── vehicles.controller.ts
│   │   ├── vehicles.service.ts          # Regras de negócio + lógica de cache
│   │   ├── vehicles.module.ts
│   │   ├── entities/
│   │   │   └── vehicle.entity.ts
│   │   ├── dto/
│   │   │   ├── create-vehicle.dto.ts
│   │   │   └── update-vehicle.dto.ts
│   │   └── vehicles.service.spec.ts
│   │
│   ├── models/                          # Módulo de modelos (obrigatório)
│   │   ├── models.controller.ts
│   │   ├── models.service.ts
│   │   ├── models.module.ts
│   │   ├── entities/
│   │   │   └── model.entity.ts
│   │   ├── dto/
│   │   │   ├── create-model.dto.ts
│   │   │   └── update-model.dto.ts
│   │   └── models.service.spec.ts
│   │
│   ├── brands/                          # Módulo de marcas (bônus)
│   │   ├── brands.controller.ts
│   │   ├── brands.service.ts
│   │   ├── brands.module.ts
│   │   ├── entities/
│   │   │   └── brand.entity.ts
│   │   ├── dto/
│   │   │   ├── create-brand.dto.ts
│   │   │   └── update-brand.dto.ts
│   │   └── brands.service.spec.ts
│   │
│   ├── users/                           # Módulo de usuários (bônus)
│   │   ├── users.controller.ts
│   │   ├── users.service.ts
│   │   ├── users.module.ts
│   │   ├── entities/
│   │   │   └── user.entity.ts
│   │   ├── dto/
│   │   │   ├── create-user.dto.ts
│   │   │   └── update-user.dto.ts
│   │   └── users.service.spec.ts
│   │
│   ├── audit/                           # Módulo de auditoria MongoDB (bônus)
│   │   ├── audit.module.ts
│   │   ├── audit.service.ts
│   │   ├── interceptors/
│   │   │   └── audit.interceptor.ts     # Interceptor global de auditoria
│   │   └── schemas/
│   │       └── audit-log.schema.ts
│   │
│   ├── messaging/                       # Módulo de mensageria RabbitMQ (bônus)
│   │   ├── messaging.module.ts
│   │   └── messaging.service.ts
│   │
│   └── database/                        # Configuração, migrations e seed
│       ├── data-source.ts               # DataSource TypeORM (CLI)
│       ├── seed.ts                      # Script de seed (usuário + veículos)
│       └── migrations/
│           ├── XXXXXXXXXX-CreateUsers.ts
│           ├── XXXXXXXXXX-CreateBrands.ts
│           ├── XXXXXXXXXX-CreateModels.ts
│           └── XXXXXXXXXX-CreateVehicles.ts
│
├── test/
│   └── jest-e2e.json
│
├── seed_vehicles.json                   # Mock de veículos para o seed
├── .env.example                         # Modelo de variáveis de ambiente
├── .gitignore
├── docker-compose.yml
├── Dockerfile
├── package.json
├── tsconfig.json
└── README.md
```

> **Dica:** Para gerar a estrutura real atualizada, instale o `tree` via `choco install tree` (Windows) e execute `tree -L 4 --gitignore` na raiz do projeto.

---

## Pré-requisitos

### Com Docker *(recomendado)*

| Ferramenta | Versão mínima | Link |
|---|---|---|
| Docker Engine | 24.x | [Instalar](https://docs.docker.com/engine/install) |
| Docker Compose | v2.x | Incluído no Docker Desktop |

### Execução local

| Ferramenta | Versão mínima |
|---|---|
| Node.js | 18.x |
| npm | 9.x |
| SQL Server | 2022 |
| Redis | 7.x |
| RabbitMQ | 3.x |
| MongoDB | 6.x |

---

## Variáveis de Ambiente

Copie o arquivo de exemplo e configure os valores antes de executar:

```bash
cp .env.example .env
```

| Variável | Descrição | Padrão |
|---|---|---|
| `DB_HOST` | Host do SQL Server | `localhost` |
| `DB_PORT` | Porta do SQL Server | `1433` |
| `DB_USERNAME` | Usuário do banco | `sa` |
| `DB_PASSWORD` | **Senha do banco** *(obrigatória)* | — |
| `DB_DATABASE` | Nome do banco de dados | `aivacol` |
| `REDIS_HOST` | Host do Redis | `localhost` |
| `REDIS_PORT` | Porta do Redis | `6379` |
| `REDIS_TTL` | Tempo de expiração do cache em segundos | `3600` |
| `RABBITMQ_URI` | URI completa de conexão ao RabbitMQ | `amqp://localhost:5672` |
| `RABBITMQ_USER` | Usuário do RabbitMQ | `aivacol` |
| `RABBITMQ_PASS` | **Senha do RabbitMQ** *(obrigatória)* | — |
| `MONGO_URI` | URI de conexão ao MongoDB | `mongodb://localhost:27017/aivacol_audit` |
| `JWT_SECRET` | **Chave secreta para assinatura JWT** *(obrigatória)* | — |

> **Nunca commite o arquivo `.env` com valores reais.** Ele já está incluído no `.gitignore`.

**Conteúdo do `.env.example`:**

```dotenv
# ──────────────────────────────────────
# Banco de Dados (SQL Server)
# ──────────────────────────────────────
DB_HOST=localhost
DB_PORT=1433
DB_USERNAME=sa
DB_PASSWORD=
DB_DATABASE=aivacol

# ──────────────────────────────────────
# Cache (Redis)
# ──────────────────────────────────────
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_TTL=3600

# ──────────────────────────────────────
# Mensageria (RabbitMQ)
# ──────────────────────────────────────
RABBITMQ_URI=amqp://localhost:5672
RABBITMQ_USER=aivacol
RABBITMQ_PASS=

# ──────────────────────────────────────
# Auditoria (MongoDB)
# ──────────────────────────────────────
MONGO_URI=mongodb://localhost:27017/aivacol_audit

# ──────────────────────────────────────
# Autenticação (JWT)
# ──────────────────────────────────────
JWT_SECRET=
```

---

## Como Executar

### Com Docker (Recomendado)

Este método sobe todos os serviços automaticamente: API, SQL Server, Redis, RabbitMQ e MongoDB.

**1. Clone o repositório:**

```bash
git clone https://github.com/novvais/desafio-info-tecnologia.git
cd desafio-info-tecnologia
```

**2. Configure as variáveis de ambiente:**

```bash
cp .env.example .env
# Edite o .env preenchendo DB_PASSWORD, JWT_SECRET e RABBITMQ_PASS
```

**3. Suba todos os serviços:**

```bash
docker compose up -d
```

> O SQL Server e o RabbitMQ podem levar até 30 segundos para ficarem prontos. A API só inicia após todos os healthchecks passarem.

**4. Verifique se tudo está saudável:**

```bash
docker compose ps
# Todos devem estar como "healthy" ou "running"
```

**5. Execute as migrations:**

```bash
docker compose exec api npm run migration:run
```

**6. Popule o banco com dados iniciais:**

```bash
docker compose exec api npm run seed
```

> O seed cria o usuário padrão `aivacol`, uma marca e modelo de referência, e insere os veículos do `seed_vehicles.json`.

**7. A API está disponível em:**

```
http://localhost:3000
```

---

**Serviços e portas disponíveis:**

| Serviço | Endereço | Finalidade |
|---|---|---|
| **API REST** | `http://localhost:3000` | Aplicação principal |
| **SQL Server** | `localhost:1433` | Banco relacional (DBeaver, Azure Data Studio) |
| **Redis** | `localhost:6379` | Cache (RedisInsight, redis-cli) |
| **RabbitMQ Management** | `http://localhost:15672` | Painel de filas (user/pass do `.env`) |
| **MongoDB** | `localhost:27017` | Auditoria (MongoDB Compass) |

---

**Comandos úteis:**

```bash
# Ver logs da API em tempo real
docker compose logs -f api

# Executar um comando dentro do container da API
docker compose exec api <comando>

# Rebuildar a imagem após alterações no código
docker compose up -d --build api

# Parar todos os serviços (preserva os dados nos volumes)
docker compose down

# Parar e remover todos os dados (reset completo)
docker compose down -v
```

---

### Execução Local

Para desenvolvimento sem Docker, certifique-se de que todos os serviços estão rodando localmente e acessíveis.

**1. Clone e instale as dependências:**

```bash
git clone https://github.com/novvais/desafio-info-tecnologia.git
cd desafio-info-tecnologia
npm install
```

**2. Configure o ambiente:**

```bash
cp .env.example .env
# Certifique-se de que DB_HOST=localhost, REDIS_HOST=localhost, etc.
```

**3. Execute as migrations:**

```bash
npm run migration:run
```

**4. Popule o banco:**

```bash
npm run seed
```

**5. Inicie a aplicação:**

```bash
# Desenvolvimento com hot reload
npm run start:dev

# Build para produção
npm run build
npm run start:prod
```

---

## 🗃 Banco de Dados

### Diagrama de Entidades

```
┌─────────────────┐
│      users      │
├─────────────────┤
│ id (PK)         │◄──────────────────────────────────────┐
│ nickname        │                                        │
│ name            │                                        │
│ email           │                                        │
│ password_hash   │                                        │
│ created_at      │                                        │
│ updated_at      │                                        │
└─────────────────┘                                        │
                                                           │ created_by (FK)
┌─────────────────┐                                        │
│     brands      │                                        │
├─────────────────┤                                        │
│ id (PK)         │◄───────────────────┐                  │
│ name            │                    │                   │
│ created_at      │                    │ brand_id (FK)     │
│ updated_at      │                    │                   │
│ created_by (FK) │────────────────────┼───────────────────┘
└─────────────────┘                    │
                                       │
┌─────────────────┐                    │
│     models      │                    │
├─────────────────┤                    │
│ id (PK)         │◄──────────┐        │
│ name            │           │        │
│ brand_id (FK)   │───────────┼────────┘
│ created_at      │           │ model_id (FK)
│ updated_at      │           │
│ created_by (FK) │           │
└─────────────────┘           │
                              │
┌─────────────────┐           │
│    vehicles     │           │
├─────────────────┤           │
│ id (PK)         │           │
│ license_plate   │           │
│ chassis         │           │
│ renavam         │           │
│ year            │           │
│ model_id (FK)   │───────────┘
│ created_at      │
│ updated_at      │
│ created_by (FK) │
└─────────────────┘
```

### Migrations

As migrations versionam o esquema do banco de dados e devem ser executadas em ordem.

```bash
# Aplicar todas as migrations pendentes
npm run migration:run

# Reverter a última migration aplicada
npm run migration:revert

# Gerar uma nova migration a partir das alterações nas entities
npm run migration:generate -- src/database/migrations/NomeDaMigration
```

> As migrations são aplicadas automaticamente via `npm run migration:run` antes do seed.

### Seed

O script de seed realiza as seguintes operações **em ordem**:

1. Cria o usuário padrão com senha hasheada via `bcrypt`
2. Cria uma marca e um modelo de referência (necessários para o `model_id` dos veículos)
3. Lê o arquivo `seed_vehicles.json` e insere os veículos associados ao modelo criado

```bash
# Executar seed
npm run seed

# Via Docker
docker compose exec api npm run seed
```

**Usuário padrão criado pelo seed:**

| Campo | Valor |
|---|---|
| Nickname | `aivacol` |
| Email | `aivacol@aivacol.com.br` |
| Senha | `aivacol` |

> **Altere as credenciais padrão em ambiente de produção.**

**Formato do `seed_vehicles.json`:**

```json
[
  {
    "license_plate": "AIV0C01",
    "chassis": "1AB2C3D4E5F6G7H8J",
    "renavam": "12345678901",
    "year": "2025"
  },
  {
    "license_plate": "AIV0C02",
    "chassis": "9ZY8X7W6V5U4T3S2R",
    "renavam": "10987654321",
    "year": "2026"
  }
]
```

---

## Endpoints da API

Todas as rotas (exceto `/auth/login`) exigem o header de autenticação:

```
Authorization: Bearer <seu_token_jwt>
```

---

### Autenticação

#### `POST /auth/login`

Autentica um usuário e retorna o token JWT de acesso.

**Request Body:**

```json
{
  "email": "aivacol@aivacol.com.br",
  "password": "aivacol"
}
```

**Response `200 OK`:**

```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**Response `401 Unauthorized`:**

```json
{
  "statusCode": 401,
  "message": "Credenciais inválidas"
}
```

---

### Veículos

> As rotas `GET` utilizam **cache Redis**. O cache é invalidado automaticamente em operações de escrita.

#### `GET /vehicles`

Lista todos os veículos cadastrados. **Resposta cacheada.**

**Response `200 OK`:**

```json
[
  {
    "id": 1,
    "license_plate": "AIV0C01",
    "chassis": "1AB2C3D4E5F6G7H8J",
    "renavam": "12345678901",
    "year": "2025",
    "model_id": 1,
    "created_at": "2026-01-01T00:00:00.000Z",
    "updated_at": "2026-01-01T00:00:00.000Z",
    "created_by": 1
  }
]
```

---

#### `GET /vehicles/:id`

Consulta um veículo pelo ID. **Resposta cacheada.**

**Response `200 OK`:** Retorna o objeto do veículo.

**Response `404 Not Found`:**

```json
{
  "statusCode": 404,
  "message": "Veículo não encontrado"
}
```

---

#### `POST /vehicles`

Registra um novo veículo. Invalida o cache de listagem.

**Request Body:**

```json
{
  "license_plate": "ABC1D23",
  "chassis": "9BWZZZ377VT004251",
  "renavam": "12345678901",
  "year": "2026",
  "model_id": 1
}
```

**Response `201 Created`:**

```json
{
  "id": 3,
  "license_plate": "ABC1D23",
  "chassis": "9BWZZZ377VT004251",
  "renavam": "12345678901",
  "year": "2026",
  "model_id": 1,
  "created_at": "2026-06-08T12:00:00.000Z",
  "updated_at": "2026-06-08T12:00:00.000Z",
  "created_by": 1
}
```

---

#### `PATCH /vehicles/:id`

Atualiza parcialmente os dados de um veículo. Invalida o cache do item e da listagem.

**Request Body** *(todos os campos são opcionais)*:

```json
{
  "year": "2027",
  "model_id": 2
}
```

**Response `200 OK`:** Retorna o veículo atualizado.

---

#### `DELETE /vehicles/:id`

Remove um veículo. Invalida o cache do item e da listagem.

**Response `204 No Content`**

---

### Modelos

#### `GET /models` — Lista todos os modelos

#### `GET /models/:id` — Consulta um modelo por ID

#### `POST /models` — Cria um novo modelo

**Request Body:**

```json
{
  "name": "Civic",
  "brand_id": 1
}
```

#### `PATCH /models/:id` — Atualiza um modelo

#### `DELETE /models/:id` — Remove um modelo

---

### Marcas *(bônus)*

#### `GET /brands` — Lista todas as marcas

#### `GET /brands/:id` — Consulta uma marca com seus modelos associados

#### `POST /brands` — Cria uma nova marca

**Request Body:**

```json
{
  "name": "Toyota"
}
```

#### `PATCH /brands/:id` — Atualiza uma marca

#### `DELETE /brands/:id` — Remove uma marca

---

### Usuários *(bônus)*

#### `GET /users` — Lista todos os usuários

#### `GET /users/:id` — Consulta um usuário por ID

#### `POST /users` — Cria um novo usuário

**Request Body:**

```json
{
  "nickname": "joao",
  "name": "João da Silva",
  "email": "joao@exemplo.com",
  "password": "senha_segura"
}
```

#### `PATCH /users/:id` — Atualiza um usuário

#### `DELETE /users/:id` — Remove um usuário

---

### Tabela resumida de endpoints

| Método | Rota | Descrição | Cache | Auth |
|---|---|---|---|---|
| `POST` | `/auth/login` | Autenticar e obter JWT | — | ✅ |
| `GET` | `/vehicles` | Listar veículos | ✅ Redis | ✅ |
| `GET` | `/vehicles/:id` | Consultar veículo | ✅ Redis | ✅ |
| `POST` | `/vehicles` | Registrar veículo | ♻️ Invalida | ✅ |
| `PATCH` | `/vehicles/:id` | Atualizar veículo | ♻️ Invalida | ✅ |
| `DELETE` | `/vehicles/:id` | Remover veículo | ♻️ Invalida | ✅ |
| `GET` | `/models` | Listar modelos | — | ✅ |
| `GET` | `/models/:id` | Consultar modelo | — | ✅ |
| `POST` | `/models` | Criar modelo | — | ✅ |
| `PATCH` | `/models/:id` | Atualizar modelo | — | ✅ |
| `DELETE` | `/models/:id` | Remover modelo | — | ✅ |
| `GET` | `/brands` | Listar marcas | — | ✅ |
| `GET` | `/brands/:id` | Consultar marca | — | ✅ |
| `POST` | `/brands` | Criar marca | — | ✅ |
| `PATCH` | `/brands/:id` | Atualizar marca | — | ✅ |
| `DELETE` | `/brands/:id` | Remover marca | — | ✅ |
| `GET` | `/users` | Listar usuários | — | ✅ |
| `GET` | `/users/:id` | Consultar usuário | — | ✅ |
| `POST` | `/users` | Criar usuário | — | ✅ |
| `PATCH` | `/users/:id` | Atualizar usuário | — | ✅ |
| `DELETE` | `/users/:id` | Remover usuário | — | ✅ |

---

## Cache Redis

O cache é aplicado exclusivamente nas **consultas de veículos**, reduzindo a carga no SQL Server para leituras frequentes.

### Estratégia

| Operação | Comportamento |
|---|---|
| `GET /vehicles` | Verifica cache → HIT: retorna do Redis; MISS: consulta SQL e salva no cache |
| `GET /vehicles/:id` | Verifica cache por chave `vehicle:{id}` → HIT ou MISS |
| `POST /vehicles` | Persiste no SQL → **invalida** a chave de listagem |
| `PATCH /vehicles/:id` | Persiste no SQL → **invalida** a chave individual e de listagem |
| `DELETE /vehicles/:id` | Remove do SQL → **invalida** a chave individual e de listagem |

### Configuração de TTL

O tempo de expiração é controlado pela variável de ambiente `REDIS_TTL` (em segundos):

```dotenv
REDIS_TTL=3600   # 1 hora (padrão)
REDIS_TTL=300    # 5 minutos
REDIS_TTL=86400  # 24 horas
```

### Chaves utilizadas

```
vehicles:all          → lista completa de veículos
vehicle:{id}          → veículo individual
```

---

## Mensageria RabbitMQ *(bônus)*

Eventos são publicados de forma **assíncrona** após operações de mutação em veículos, desacoplando o processamento principal da API.

**Fila:** `audit_queue` (durable — sobrevive a restarts)

**Eventos publicados:**

| Evento | Gatilho |
|---|---|
| `vehicle.created` | `POST /vehicles` |
| `vehicle.updated` | `PATCH /vehicles/:id` |
| `vehicle.deleted` | `DELETE /vehicles/:id` |

**Payload do evento:**

```json
{
  "event": "vehicle.created",
  "payload": {
    "vehicleId": 1,
    "userId": 1,
    "timestamp": "2026-06-08T12:00:00.000Z"
  }
}
```

**Painel de gerenciamento:** `http://localhost:15672`
Usuário e senha definidos em `RABBITMQ_USER` e `RABBITMQ_PASS` no `.env`.

---

## Auditoria MongoDB *(bônus)*

Todas as interações recebidas pela API são registradas no MongoDB por um **interceptor global**, independentemente do módulo.

**Banco:** `aivacol_audit`
**Collection:** `audit_logs`

**Esquema do documento:**

```json
{
  "_id": "ObjectId",
  "method": "POST",
  "path": "/vehicles",
  "userId": 1,
  "body": {},
  "statusCode": 201,
  "timestamp": "2026-06-08T12:00:00.000Z",
  "duration_ms": 48
}
```

Os logs são persistidos de forma não bloqueante e não afetam a performance ou o retorno das requisições à API.

---

## Testes

Os testes cobrem **regras de negócio**, **serviços**, **validações de DTO** e **integrações** conforme exigido pelo desafio.

```bash
# Executar todos os testes unitários
npm run test

# Relatório de cobertura de código
npm run test:cov

# Modo watch (reexecuta ao salvar)
npm run test:watch

# Testes end-to-end
npm run test:e2e

# Debug de testes com Node.js inspector
npm run test:debug
```

### Cobertura por módulo

| Módulo | Arquivo de teste | O que é testado |
|---|---|---|
| `AuthService` | `auth.service.spec.ts` | Login, geração de JWT, credenciais inválidas |
| `VehiclesService` | `vehicles.service.spec.ts` | CRUD, lógica de cache, invalidação, validações |
| `ModelsService` | `models.service.spec.ts` | CRUD, relação com brands |
| `BrandsService` | `brands.service.spec.ts` | CRUD, associação de modelos |
| `UsersService` | `users.service.spec.ts` | Criação com hash de senha, busca por email |
| DTOs | `*.dto.spec.ts` | Validações de campos obrigatórios e formatos |

---

## Status de Implementação

| Requisito | Categoria | Status |
|---|---|---|
| Modelagem de dados e Migrations | Obrigatório | ✅ Concluído |
| CRUD de Modelos (`/models`) | Obrigatório | ✅ Concluído |
| CRUD de Veículos (`/vehicles`) | Obrigatório | ✅ Concluído |
| Autenticação JWT — rotas protegidas | Obrigatório | ✅ Concluído |
| Metadados (`created_at`, `updated_at`, `created_by`) | Obrigatório | ✅ Concluído |
| Cache Redis nas consultas de veículos | Obrigatório | ✅ Concluído |
| Invalidação automática de cache em mutações | Obrigatório | ✅ Concluído |
| TTL configurável via variável de ambiente | Obrigatório | ✅ Concluído |
| Testes Jest — serviços, regras e validações | Obrigatório | ✅ Concluído |
| Seed com `seed_vehicles.json` + usuário `aivacol` | Obrigatório | ✅ Concluído |
| `created_by` preenchido automaticamente via JWT | Obrigatório | ✅ Concluído |
| CRUD de Marcas (`/brands`) | Bônus | ✅ Concluído |
| CRUD de Usuários (`/users`) | Bônus | ✅ Concluído |
| Dockerfile multistage | Bônus | ✅ Concluído |
| Docker Compose completo | Bônus | ✅ Concluído |
| Mensageria RabbitMQ | Bônus | ✅ Concluído |
| Auditoria MongoDB | Bônus | ✅ Concluído |

---

## Checklist de Entrega

- [x] Repositório público no GitHub
- [x] `seed_vehicles.json` incluído no repositório
- [x] `README.md` com instruções completas
- [x] Scripts de execução documentados no `package.json`
- [x] Testes obrigatórios presentes e passando

---

<div align="center">

Desenvolvido para o desafio técnico da **Info Tecnologia** 

**[github.com/novvais/desafio-info-tecnologia](https://github.com/novvais/desafio-info-tecnologia)**

</div>