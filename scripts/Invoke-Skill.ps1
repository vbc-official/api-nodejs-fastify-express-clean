<#
.SYNOPSIS
PowerShell runner for standalone skill repository api-nodejs-fastify-express-clean.
#>
[CmdletBinding()]
param(
    [ValidateSet('Info', 'Checklist', 'Template', 'Validate', 'InstallLocal')]
    [string]$Mode = 'Info',
    [string]$Path = '',
    [string]$TargetDir = '.agents/skills/api-nodejs-fastify-express-clean'
)

$ErrorActionPreference = 'Stop'
$SkillId = '037'
$SkillSlug = 'api-nodejs-fastify-express-clean'
$RepoUrl = 'https://github.com/vbc-official/api-nodejs-fastify-express-clean.git'

$RequiredInputs = @(
    @{ Field = 'Framework Choice'; Detail = 'Fastify (recommended for schema-first speed) or Express (v4/v5) with TypeScript.' },
    @{ Field = 'Validation Library'; Detail = 'TypeBox/AJV (native Fastify) or Zod with fastify-type-provider-zod.' },
    @{ Field = 'Data Access Layer'; Detail = 'Prisma, Drizzle ORM, Kysely, or raw pg pool with transaction management.' },
    @{ Field = 'Runtime & Tooling'; Detail = 'Node.js LTS (20/22+), ESM/CJS target, Vitest/Node test runner, and Pino logger.' }
)
$Checklist = @(
    'Feature-modular TypeScript project structure with strict tsconfig.',
    'Validated environment config and buildApp(deps) factory.',
    'Global error handler mapping domain errors to RFC 9457 JSON.',
    'Fast integration tests using fastify.inject() or supertest.'
)

switch ($Mode) {
    'Info' {
        [PSCustomObject]@{
            Id = $SkillId
            Slug = $SkillSlug
            Title = 'Clean Node.js Service Architecture with Fastify or Express'
            Category = 'Backend & API Architecture'
            RequiredInputs = $RequiredInputs.Count
            ChecklistItems = $Checklist.Count
            CloneCommand = "git clone $RepoUrl $TargetDir"
        } | Format-List
    }
    'Checklist' {
        for ($i = 0; $i -lt $Checklist.Count; $i++) {
            Write-Output ("{0}. [ ] {1}" -f ($i + 1), $Checklist[$i])
        }
    }
    'Template' {
        $outPath = if ($Path) { $Path } else { "$SkillSlug-input.json" }
        $tpl = [ordered]@{}
        foreach ($item in $RequiredInputs) { $tpl[$item.Field] = '' }
        $tpl | ConvertTo-Json -Depth 4 | Set-Content -Path $outPath -Encoding UTF8
        Write-Output "Created template at $outPath"
    }
    'Validate' {
        if (-not $Path -or -not (Test-Path $Path)) { throw "Provide an existing JSON file via -Path." }
        $payload = Get-Content -Path $Path -Raw -Encoding UTF8 | ConvertFrom-Json
        $missing = @()
        $present = @()
        foreach ($item in $RequiredInputs) {
            $f = $item.Field
            $val = $payload.$f
            if ($null -eq $val -or [string]::IsNullOrWhiteSpace([string]$val)) { $missing += $f } else { $present += $f }
        }
        [PSCustomObject]@{ Skill = $SkillSlug; Ready = ($missing.Count -eq 0); Present = $present; Missing = $missing } | ConvertTo-Json -Depth 4
        if ($missing.Count -gt 0) { exit 2 }
    }
    'InstallLocal' {
        git clone $RepoUrl $TargetDir
    }
}
