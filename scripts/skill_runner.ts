import fs from "node:fs";
import path from "node:path";

export interface SkillInputSpec {
  field: string;
  detail: string;
}

export interface WorkflowStepSpec {
  stepTitle: string;
  actions: string[];
}

export interface SkillSpecification {
  id: string;
  slug: string;
  title: string;
  description: string;
  category: string;
  language: string;
  inputsRequired: SkillInputSpec[];
  workflowSteps: WorkflowStepSpec[];
  rules: string[];
  pitfalls: string[];
  checklist: string[];
}

export interface ValidationSummary {
  slug: string;
  ready: boolean;
  readinessPercent: number;
  presentFields: string[];
  missingFields: string[];
}

export const SKILL_SPEC: SkillSpecification = {
  "id": "037",
  "slug": "api-nodejs-fastify-express-clean",
  "title": "Clean Node.js Service Architecture with Fastify or Express",
  "description": "Structures maintainable, high-throughput Node.js/TypeScript backend services using Fastify or Express with layered boundaries, schema validation, async error handling, and dependency injection.",
  "category": "Backend & API Architecture",
  "language": "en",
  "nd30Compliant": false,
  "inputsRequired": [
    {
      "field": "Framework Choice",
      "detail": "Fastify (recommended for schema-first speed) or Express (v4/v5) with TypeScript."
    },
    {
      "field": "Validation Library",
      "detail": "TypeBox/AJV (native Fastify) or Zod with fastify-type-provider-zod."
    },
    {
      "field": "Data Access Layer",
      "detail": "Prisma, Drizzle ORM, Kysely, or raw pg pool with transaction management."
    },
    {
      "field": "Runtime & Tooling",
      "detail": "Node.js LTS (20/22+), ESM/CJS target, Vitest/Node test runner, and Pino logger."
    }
  ],
  "workflowSteps": [
    {
      "stepTitle": "Organize Modular Directory Structure",
      "actions": [
        "Structure by feature/domain module (modules/orders/orders.routes.ts, orders.service.ts, orders.repo.ts, orders.schema.ts) plus shared core/ infrastructure.",
        "Validate all process.env configuration at startup using a typed schema and fail fast on missing secrets."
      ]
    },
    {
      "stepTitle": "Configure Boundary Validation & Serialization",
      "actions": [
        "Attach request and response schemas to every route (in Fastify this also enables fast-json-stringify and automatic OpenAPI generation).",
        "Strip unknown properties by default to prevent mass-assignment vulnerabilities."
      ]
    },
    {
      "stepTitle": "Centralize Error Mapping and Async Handling",
      "actions": [
        "Define typed domain errors (NotFoundError, ConflictError, ValidationError) with zero HTTP coupling in the service layer.",
        "Map domain errors to RFC 9457 Problem Details in a single global error handler; ensure Express 4 async routes are wrapped cleanly."
      ]
    },
    {
      "stepTitle": "Wire Dependency Injection and Transactions",
      "actions": [
        "Create a buildApp(deps) factory that wires DB pools, Redis, and services without binding to a port, enabling supertest/fastify.inject() in tests.",
        "Pass a Unit-of-Work / transaction handle into repository methods when multi-table atomicity is required."
      ]
    },
    {
      "stepTitle": "Add Fastify/Express Security & Operational Middleware",
      "actions": [
        "Enable Helmet headers, strict CORS allowlists, request body size limits, and request timeouts.",
        "Keep event-loop lag low by offloading CPU-heavy tasks (crypto/image/PDF) to worker threads or background queues."
      ]
    }
  ],
  "rules": [
    "Never pass raw req.body directly to an ORM create/update call; always pass explicitly validated DTO fields.",
    "buildApp() must remain side-effect free (no app.listen() inside the app module) so tests run in-memory via fastify.inject().",
    "Always set explicit request body limits (for example, 1MB default) to prevent memory exhaustion."
  ],
  "pitfalls": [
    "Unhandled promise rejections in Express 4 routes hanging requests indefinitely until socket timeout.",
    "Using synchronous fs.* or heavy JSON/regex work on the main event loop, blocking all concurrent requests.",
    "Coupling domain services to HTTP status codes, making them unusable from CLI workers or queue consumers."
  ],
  "checklist": [
    "Feature-modular TypeScript project structure with strict tsconfig.",
    "Validated environment config and buildApp(deps) factory.",
    "Global error handler mapping domain errors to RFC 9457 JSON.",
    "Fast integration tests using fastify.inject() or supertest."
  ]
};

export function createInputTemplate(): Record<string, string> {
  const template: Record<string, string> = {};
  for (const item of SKILL_SPEC.inputsRequired) {
    template[item.field] = "";
  }
  return template;
}

export function validateSkillInput(payload: Record<string, unknown>): ValidationSummary {
  const presentFields: string[] = [];
  const missingFields: string[] = [];
  for (const item of SKILL_SPEC.inputsRequired) {
    const raw = payload[item.field];
    const hasValue = raw !== undefined && raw !== null && String(raw).trim().length > 0;
    if (hasValue) presentFields.push(item.field);
    else missingFields.push(item.field);
  }
  const total = SKILL_SPEC.inputsRequired.length;
  const readinessPercent = total > 0 ? Math.round((presentFields.length / total) * 1000) / 10 : 100;
  return { slug: SKILL_SPEC.slug, ready: missingFields.length === 0, readinessPercent, presentFields, missingFields };
}

export function buildDetailedAuditReport(payload: Record<string, unknown>): string {
  const summary = validateSkillInput(payload);
  const lines: string[] = [
    `# Audit Report: [${SKILL_SPEC.id}] ${SKILL_SPEC.title}`,
    `- Ready: ${summary.ready}`,
    `- Readiness: ${summary.readinessPercent}%`,
    `- Missing: ${summary.missingFields.join(", ") || "None"}`,
    "",
    "## Workflow Steps",
  ];
  SKILL_SPEC.workflowSteps.forEach((step, idx) => {
    lines.push(`${idx + 1}. **${step.stepTitle}**`);
    step.actions.forEach((a) => lines.push(`   - ${a}`));
  });
  lines.push("", "## Guardrails");
  SKILL_SPEC.rules.forEach((r) => lines.push(`- ${r}`));
  return lines.join("\n");
}

function runCli(): void {
  const args = process.argv.slice(2);
  if (args.includes("--checklist")) {
    console.log(SKILL_SPEC.checklist.map((item, idx) => `${idx + 1}. [ ] ${item}`).join("\n"));
    return;
  }
  const tplIdx = args.indexOf("--template");
  if (tplIdx !== -1 && args[tplIdx + 1]) {
    const outPath = path.resolve(args[tplIdx + 1]);
    fs.writeFileSync(outPath, JSON.stringify(createInputTemplate(), null, 2) + "\n", "utf8");
    console.log("Wrote template:", outPath);
    return;
  }
  const valIdx = args.indexOf("--validate");
  if (valIdx !== -1 && args[valIdx + 1]) {
    const parsed = JSON.parse(fs.readFileSync(path.resolve(args[valIdx + 1]), "utf8")) as Record<string, unknown>;
    const result = validateSkillInput(parsed);
    console.log(JSON.stringify(result, null, 2));
    if (!result.ready) process.exitCode = 2;
    return;
  }
  console.log(JSON.stringify({
    id: SKILL_SPEC.id,
    slug: SKILL_SPEC.slug,
    title: SKILL_SPEC.title,
    category: SKILL_SPEC.category,
    inputs: SKILL_SPEC.inputsRequired.map((x) => x.field),
  }, null, 2));
}

if (process.argv[1] && process.argv[1].endsWith("skill_runner.ts")) {
  runCli();
}
