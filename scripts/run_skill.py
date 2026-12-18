#!/usr/bin/env python3
"""Python runner and input validator for api-nodejs-fastify-express-clean."""

import argparse
import json
import sys
from pathlib import Path
from typing import Any, Dict, List

SKILL_SPEC: Dict[str, Any] = json.loads(r"""{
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
}""")


def build_template() -> Dict[str, str]:
    """Create starter JSON keyed by every required field."""
    return {item["field"]: "" for item in SKILL_SPEC["inputsRequired"]}


def validate_payload(payload: Dict[str, Any]) -> Dict[str, Any]:
    """Validate input JSON against required fields."""
    missing: List[str] = []
    present: List[str] = []
    for item in SKILL_SPEC["inputsRequired"]:
        field = item["field"]
        val = payload.get(field)
        if val is None or (isinstance(val, str) and not val.strip()):
            missing.append(field)
        else:
            present.append(field)
    total = len(SKILL_SPEC["inputsRequired"])
    score = round((len(present) / total) * 100, 1) if total else 100.0
    return {
        "skill": SKILL_SPEC["slug"],
        "ready": len(missing) == 0,
        "readinessPercent": score,
        "presentFields": present,
        "missingFields": missing,
    }


def render_runbook(payload: Dict[str, Any]) -> str:
    """Render structured Markdown runbook from supplied inputs."""
    lines = [
        f"# Runbook: [{SKILL_SPEC['id']}] {SKILL_SPEC['title']}",
        f"- Category: {SKILL_SPEC['category']}",
        "",
        "## Provided Inputs",
    ]
    for item in SKILL_SPEC["inputsRequired"]:
        field = item["field"]
        lines.append(f"- **{field}**: {payload.get(field, '<missing>')}")
    lines.append("")
    lines.append("## Workflow Steps")
    for idx, step in enumerate(SKILL_SPEC["workflowSteps"], start=1):
        lines.append(f"{idx}. **{step['stepTitle']}**")
        for act in step["actions"]:
            lines.append(f"   - {act}")
    lines.append("")
    lines.append("## Checklist")
    for chk in SKILL_SPEC["checklist"]:
        lines.append(f"- [ ] {chk}")
    return "\n".join(lines)


def main() -> int:
    parser = argparse.ArgumentParser(description=f"Runner for {SKILL_SPEC['slug']}")
    parser.add_argument("--info", action="store_true")
    parser.add_argument("--checklist", action="store_true")
    parser.add_argument("--template", metavar="FILE")
    parser.add_argument("--validate", metavar="FILE")
    parser.add_argument("--runbook", metavar="FILE")
    args = parser.parse_args()

    if args.template:
        out_path = Path(args.template)
        out_path.write_text(json.dumps(build_template(), indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
        print(f"Wrote starter input template to {out_path}")
        return 0
    if args.validate:
        data = json.loads(Path(args.validate).read_text(encoding="utf-8"))
        report = validate_payload(data)
        print(json.dumps(report, indent=2, ensure_ascii=False))
        return 0 if report["ready"] else 2
    if args.runbook:
        data = json.loads(Path(args.runbook).read_text(encoding="utf-8"))
        print(render_runbook(data))
        return 0
    if args.checklist:
        for idx, chk in enumerate(SKILL_SPEC["checklist"], start=1):
            print(f"{idx}. [ ] {chk}")
        return 0

    print(json.dumps({
        "id": SKILL_SPEC["id"],
        "slug": SKILL_SPEC["slug"],
        "title": SKILL_SPEC["title"],
        "category": SKILL_SPEC["category"],
        "requiredInputCount": len(SKILL_SPEC["inputsRequired"]),
        "workflowStepCount": len(SKILL_SPEC["workflowSteps"]),
    }, indent=2, ensure_ascii=False))
    return 0


if __name__ == "__main__":
    sys.exit(main())
