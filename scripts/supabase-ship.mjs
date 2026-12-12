#!/usr/bin/env node
/**
 * Apply migrations 001→003 and deploy battle-push-move.
 * Requires: logged-in supabase CLI (`npx supabase projects list` works)
 * and a linked project (or --project-ref).
 *
 * Usage:
 *   node scripts/supabase-ship.mjs
 *   node scripts/supabase-ship.mjs --project-ref aepbywgzftihtnnyybeh
 *
 * Dedicated chess project: apply with `db push --remote` (clean migration history).
 * For legacy ahapop, pass that ref explicitly; it may need `db query --remote` instead.
 */
import { spawnSync } from 'node:child_process'
import { readdirSync } from 'node:fs'
import { join } from 'node:path'

const root = new URL('..', import.meta.url).pathname
const args = process.argv.slice(2)
const refIdx = args.indexOf('--project-ref')
const projectRef =
  refIdx >= 0 ? args[refIdx + 1] : process.env.SUPABASE_PROJECT_REF || 'aepbywgzftihtnnyybeh'

function run(cmd, cmdArgs) {
  console.log(`\n> ${cmd} ${cmdArgs.join(' ')}`)
  const res = spawnSync(cmd, cmdArgs, {
    cwd: root,
    encoding: 'utf8',
    stdio: 'inherit',
    env: { ...process.env, SUPABASE_YES: '1' },
  })
  if (res.status !== 0) process.exit(res.status ?? 1)
}

function npxSupabase(cmdArgs) {
  run('npx', ['supabase', ...cmdArgs, '--agent=no', '--yes'])
}

console.log('Checking Supabase CLI login…')
{
  const res = spawnSync('npx', ['supabase', 'projects', 'list', '--agent=no'], {
    cwd: root,
    encoding: 'utf8',
    env: process.env,
  })
  if (res.status !== 0) {
    console.error(res.stderr || res.stdout)
    console.error('\nNot logged in. Run: npx supabase login')
    process.exit(1)
  }
}

npxSupabase(['link', '--project-ref', projectRef])

const migDir = join(root, 'supabase/migrations')
const files = readdirSync(migDir)
  .filter((f) => f.endsWith('.sql'))
  .sort()
for (const file of files) {
  npxSupabase(['db', 'query', '--remote', '-f', join('supabase/migrations', file)])
}

npxSupabase([
  'functions',
  'deploy',
  'battle-push-move',
  '--remote',
  projectRef,
  '--no-verify-jwt',
])

console.log('\nDone. App needs SUPABASE_URL + SUPABASE_ANON_KEY in env.')
