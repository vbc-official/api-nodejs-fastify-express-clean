---
name: api-nodejs-fastify-express-clean
description: >-
  Use when: Bootstrapping a new Node.js/TypeScript REST API or BFF microservice with clean separation of concerns. Structures maintainable, high-throughput Node.js/TypeScript backend services using Fastify or Express with layered boundaries, schema validation, async error handling, and dependency injection. Produces: Feature-modular TypeScript project structure with strict tsconfig. | Kích hoạt khi cần: Kiến trúc Dịch vụ Node.js Sạch với Fastify hoặc Express - Tổ chức dịch vụ backend Node.js/TypeScript dễ bảo trì và thông lượng cao bằng Fastify hoặc Express với phân tầng rõ ràng, schema validation, xử lý lỗi async và dependency injection..
---

# Clean Node.js Service Architecture with Fastify or Express (Kiến trúc Dịch vụ Node.js Sạch với Fastify hoặc Express)

> **Language Rule / Quy tắc ngôn ngữ:** Respond in the user's language (English or Vietnamese) or bilingually when requested.
> **Category / Danh mục:** Backend & API Architecture | **Repository:** `vbc-official/api-nodejs-fastify-express-clean`
> **VI Summary:** Tổ chức dịch vụ backend Node.js/TypeScript dễ bảo trì và thông lượng cao bằng Fastify hoặc Express với phân tầng rõ ràng, schema validation, xử lý lỗi async và dependency injection.

## 1. When to Use / Khi nào kích hoạt
- Bootstrapping a new Node.js/TypeScript REST API or BFF microservice with clean separation of concerns.
- Refactoring a tangled Express codebase where business logic, SQL queries, and HTTP req/res objects are tightly coupled.
- Standardizing request validation, async error propagation, and testability across Node.js teams.

## 2. Core Principles & Standards / Nguyên tắc & Tiêu chuẩn
- Strict layering: Routes/Controllers handle HTTP only; Services own business rules; Repositories own data access. Domain code never imports req/res.
- Validate at the boundary: parse and narrow unknown inputs (params, query, body, env vars) with Zod or TypeBox/AJV before business logic runs.
- Explicit dependency injection: pass repositories and clients into service constructors/factories for fast unit testing without module mocking.

## 3. Required Inputs / Dữ liệu đầu vào
| Input Field | Requirement & Format |
| :--- | :--- |
| **Framework Choice** | Fastify (recommended for schema-first speed) or Express (v4/v5) with TypeScript. |
| **Validation Library** | TypeBox/AJV (native Fastify) or Zod with fastify-type-provider-zod. |
| **Data Access Layer** | Prisma, Drizzle ORM, Kysely, or raw pg pool with transaction management. |
| **Runtime & Tooling** | Node.js LTS (20/22+), ESM/CJS target, Vitest/Node test runner, and Pino logger. |

## 4. Step-by-Step Workflow / Quy trình thực hiện
### Step 1: Organize Modular Directory Structure
  - Structure by feature/domain module (modules/orders/orders.routes.ts, orders.service.ts, orders.repo.ts, orders.schema.ts) plus shared core/ infrastructure.
  - Validate all process.env configuration at startup using a typed schema and fail fast on missing secrets.

### Step 2: Configure Boundary Validation & Serialization
  - Attach request and response schemas to every route (in Fastify this also enables fast-json-stringify and automatic OpenAPI generation).
  - Strip unknown properties by default to prevent mass-assignment vulnerabilities.

### Step 3: Centralize Error Mapping and Async Handling
  - Define typed domain errors (NotFoundError, ConflictError, ValidationError) with zero HTTP coupling in the service layer.
  - Map domain errors to RFC 9457 Problem Details in a single global error handler; ensure Express 4 async routes are wrapped cleanly.

### Step 4: Wire Dependency Injection and Transactions
  - Create a buildApp(deps) factory that wires DB pools, Redis, and services without binding to a port, enabling supertest/fastify.inject() in tests.
  - Pass a Unit-of-Work / transaction handle into repository methods when multi-table atomicity is required.

### Step 5: Add Fastify/Express Security & Operational Middleware
  - Enable Helmet headers, strict CORS allowlists, request body size limits, and request timeouts.
  - Keep event-loop lag low by offloading CPU-heavy tasks (crypto/image/PDF) to worker threads or background queues.

## 5. Rules, Formulas & Guardrails / Quy tắc kiểm soát
- Never pass raw req.body directly to an ORM create/update call; always pass explicitly validated DTO fields.
- buildApp() must remain side-effect free (no app.listen() inside the app module) so tests run in-memory via fastify.inject().
- Always set explicit request body limits (for example, 1MB default) to prevent memory exhaustion.

## 6. Common Pitfalls & Verification Checklist / Lỗi thường gặp & Checklist nghiệm thu
### Common Pitfalls to Avoid
- [!] Unhandled promise rejections in Express 4 routes hanging requests indefinitely until socket timeout.
- [!] Using synchronous fs.* or heavy JSON/regex work on the main event loop, blocking all concurrent requests.
- [!] Coupling domain services to HTTP status codes, making them unusable from CLI workers or queue consumers.

### Verification Checklist
- [ ] Feature-modular TypeScript project structure with strict tsconfig.
- [ ] Validated environment config and buildApp(deps) factory.
- [ ] Global error handler mapping domain errors to RFC 9457 JSON.
- [ ] Fast integration tests using fastify.inject() or supertest.
