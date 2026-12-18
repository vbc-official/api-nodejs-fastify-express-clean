#!/usr/bin/env bash
set -euo pipefail

SKILL_ID="037"
SKILL_SLUG="api-nodejs-fastify-express-clean"
REPO_URL="https://github.com/vbc-official/api-nodejs-fastify-express-clean.git"
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

show_help() {
  cat <<EOF
Usage: bash scripts/quickstart.sh [--info | --inputs | --checklist | --template FILE | --validate FILE | --install DIR]
Skill: [${SKILL_ID}] ${SKILL_SLUG}
EOF
}

show_info() {
  printf 'Skill ID: %s\n' "${SKILL_ID}"
  printf 'Slug:     %s\n' "${SKILL_SLUG}"
  printf 'Repo:     %s\n' "${REPO_URL}"
}

show_inputs() {
  printf 'Required inputs for %s:\n' "${SKILL_SLUG}"
  printf '  - %s: %s\n' "Framework Choice" "Fastify (recommended for schema-first speed) or Express (v4/v5) with TypeScript."
  printf '  - %s: %s\n' "Validation Library" "TypeBox/AJV (native Fastify) or Zod with fastify-type-provider-zod."
  printf '  - %s: %s\n' "Data Access Layer" "Prisma, Drizzle ORM, Kysely, or raw pg pool with transaction management."
  printf '  - %s: %s\n' "Runtime & Tooling" "Node.js LTS (20/22+), ESM/CJS target, Vitest/Node test runner, and Pino logger."
}

show_checklist() {
  printf 'Verification checklist for %s:\n' "${SKILL_SLUG}"
  printf '%s\n' "1. [ ] Feature-modular TypeScript project structure with strict tsconfig."
  printf '%s\n' "2. [ ] Validated environment config and buildApp(deps) factory."
  printf '%s\n' "3. [ ] Global error handler mapping domain errors to RFC 9457 JSON."
  printf '%s\n' "4. [ ] Fast integration tests using fastify.inject() or supertest."
}

MODE="${1:---info}"
case "${MODE}" in
  --help|-h) show_help ;;
  --info) show_info ;;
  --inputs) show_inputs ;;
  --checklist) show_checklist ;;
  --template)
    OUT_FILE="${2:-input-template.json}"
    if command -v python >/dev/null 2>&1; then python "${SCRIPT_DIR}/run_skill.py" --template "${OUT_FILE}"; else node "${SCRIPT_DIR}/validate_skill.js" --template "${OUT_FILE}"; fi
    ;;
  --validate)
    IN_FILE="${2:?Missing input JSON file path}"
    if command -v python >/dev/null 2>&1; then python "${SCRIPT_DIR}/run_skill.py" --validate "${IN_FILE}"; else node "${SCRIPT_DIR}/validate_skill.js" --validate "${IN_FILE}"; fi
    ;;
  --install)
    TARGET_DIR="${2:-.agents/skills/${SKILL_SLUG}}"
    git clone "${REPO_URL}" "${TARGET_DIR}"
    ;;
  *)
    show_help
    exit 1
    ;;
esac
