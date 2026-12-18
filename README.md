# Clean Node.js Service Architecture with Fastify or Express (Kiến trúc Dịch vụ Node.js Sạch với Fastify hoặc Express)

> **Category / Danh mục:** Backend & API Architecture | **Repository:** `vbc-official/api-nodejs-fastify-express-clean` | **License:** MIT

- **EN:** Structures maintainable, high-throughput Node.js/TypeScript backend services using Fastify or Express with layered boundaries, schema validation, async error handling, and dependency injection.
- **VI:** **Kiến trúc Dịch vụ Node.js Sạch với Fastify hoặc Express** - Tổ chức dịch vụ backend Node.js/TypeScript dễ bảo trì và thông lượng cao bằng Fastify hoặc Express với phân tầng rõ ràng, schema validation, xử lý lỗi async và dependency injection.

---

## 1. Overview & Core Capabilities / Tổng quan & Chức năng

This bilingual SEO skill equips AI agents and practitioners with a complete, repeatable execution workflow for **Clean Node.js Service Architecture with Fastify or Express** (**Kiến trúc Dịch vụ Node.js Sạch với Fastify hoặc Express**):
1. **Input Schema Enforcement / Kiểm tra đầu vào:** Validates 4 required input fields before execution begins.
2. **Structured 5-Step Workflow / Quy trình 5 bước chuẩn:** Guides execution from discovery and standards checks through final deliverable generation.
3. **Guardrails & Quality Gate / Kiểm soát chất lượng:** Enforces domain rules, highlights common failure modes, and provides a 4-item verification checklist.

## 2. When to Use & Sample Prompts / Khi nào sử dụng & Câu lệnh mẫu

- Bootstrapping a new Node.js/TypeScript REST API or BFF microservice with clean separation of concerns.
- Refactoring a tangled Express codebase where business logic, SQL queries, and HTTP req/res objects are tightly coupled.
- Standardizing request validation, async error propagation, and testability across Node.js teams.

**Sample Prompts (EN / VI):**
- *"Use `api-nodejs-fastify-express-clean` to execute Clean Node.js Service Architecture with Fastify or Express for my current project."*
- *"Áp dụng skill `api-nodejs-fastify-express-clean` (Kiến trúc Dịch vụ Node.js Sạch với Fastify hoặc Express) cho dự án hiện tại và xuất checklist nghiệm thu."*
- *"Generate the required input template and verification checklist for Clean Node.js Service Architecture with Fastify or Express."*

## 3. Core Principles & Standards / Nguyên tắc & Tiêu chuẩn

- Strict layering: Routes/Controllers handle HTTP only; Services own business rules; Repositories own data access. Domain code never imports req/res.
- Validate at the boundary: parse and narrow unknown inputs (params, query, body, env vars) with Zod or TypeBox/AJV before business logic runs.
- Explicit dependency injection: pass repositories and clients into service constructors/factories for fast unit testing without module mocking.

## 4. Required Inputs / Dữ liệu đầu vào

| Input Field | Requirement & Format |
| :--- | :--- |
| **Framework Choice** | Fastify (recommended for schema-first speed) or Express (v4/v5) with TypeScript. |
| **Validation Library** | TypeBox/AJV (native Fastify) or Zod with fastify-type-provider-zod. |
| **Data Access Layer** | Prisma, Drizzle ORM, Kysely, or raw pg pool with transaction management. |
| **Runtime & Tooling** | Node.js LTS (20/22+), ESM/CJS target, Vitest/Node test runner, and Pino logger. |

**Sample JSON Payload (`input.json`):**
```json
{
  "Framework Choice": "<Fastify (recommended for schema-first speed) or >",
  "Validation Library": "<TypeBox/AJV (native Fastify) or Zod with fastify>",
  "Data Access Layer": "<Prisma, Drizzle ORM, Kysely, or raw pg pool with>",
  "Runtime & Tooling": "<Node.js LTS (20/22+), ESM/CJS target, Vitest/Nod>"
}
```

## 5. Step-by-Step Workflow / Quy trình thực hiện từng bước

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

## 6. Rules, Formulas & Guardrails / Quy tắc & Định mức kiểm soát

- Never pass raw req.body directly to an ORM create/update call; always pass explicitly validated DTO fields.
- buildApp() must remain side-effect free (no app.listen() inside the app module) so tests run in-memory via fastify.inject().
- Always set explicit request body limits (for example, 1MB default) to prevent memory exhaustion.

## 7. Common Pitfalls & Verification Checklist / Lỗi thường gặp & Checklist nghiệm thu

### Common Pitfalls to Avoid
- [!] Unhandled promise rejections in Express 4 routes hanging requests indefinitely until socket timeout.
- [!] Using synchronous fs.* or heavy JSON/regex work on the main event loop, blocking all concurrent requests.
- [!] Coupling domain services to HTTP status codes, making them unusable from CLI workers or queue consumers.

### Verification Checklist
- [ ] Feature-modular TypeScript project structure with strict tsconfig.
- [ ] Validated environment config and buildApp(deps) factory.
- [ ] Global error handler mapping domain errors to RFC 9457 JSON.
- [ ] Fast integration tests using fastify.inject() or supertest.

## 8. Installation & Repository Layout / Hướng dẫn Cài đặt & Cấu trúc Kho

### Quick Install / Cài đặt nhanh
```bash
git clone https://github.com/vbc-official/api-nodejs-fastify-express-clean.git
```

- **Antigravity Plugin:** Copy this repository into `%USERPROFILE%\.gemini\config\plugins\api-nodejs-fastify-express-clean` (Windows) or `~/.gemini/config/plugins/api-nodejs-fastify-express-clean` (macOS/Linux).
- **Standalone Skill (Antigravity / Claude Code / Codex / Cursor / Gemini CLI):** Copy `skills/api-nodejs-fastify-express-clean/` into `.agents/skills/api-nodejs-fastify-express-clean` or `.claude/skills/api-nodejs-fastify-express-clean`.

### Repository Layout / Cấu trúc tệp
```text
api-nodejs-fastify-express-clean/
├── SKILL.md                              # Bilingual EN/VI agent instruction specification
├── skills/api-nodejs-fastify-express-clean/SKILL.md         # Plugin-compatible skill path
├── plugin.json                           # Antigravity plugin manifest
├── README.md                             # Bilingual EN/VI user & SEO guide
└── assets/icon.svg
```

## License / Giấy phép

MIT License - Copyright (c) 2026 Vietnam Enterprise Community Development Co., Ltd. (VBC).
