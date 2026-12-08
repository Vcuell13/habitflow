// One-time setup: creates the D1 database (if needed), writes its id into wrangler.jsonc,
// creates the tables + test account, and deploys. Run with: npm run setup
import { execSync } from 'node:child_process'
import { readFileSync, writeFileSync } from 'node:fs'

const DB = 'habitflow-db'
const run = (cmd) => execSync(cmd, { stdio: 'inherit', shell: true })
const read = (cmd) => execSync(cmd, { encoding: 'utf8', shell: true, stdio: ['inherit', 'pipe', 'inherit'] })

console.log('\n1) Checking your Cloudflare login...')
run('npx wrangler whoami')

const findId = () => {
  const list = JSON.parse(read('npx wrangler d1 list --json'))
  return list.find((d) => d.name === DB)?.uuid
}

let id = findId()
if (id) {
  console.log(`\n2) Database "${DB}" already exists.`)
} else {
  console.log(`\n2) Creating database "${DB}"...`)
  run(`npx wrangler d1 create ${DB}`)
  id = findId()
}
if (!id) throw new Error('Could not find the database id. Run "npx wrangler d1 list" and paste the id into wrangler.jsonc.')

const config = readFileSync('wrangler.jsonc', 'utf8')
writeFileSync('wrangler.jsonc', config.replace(/"database_id":\s*"[^"]*"/, `"database_id": "${id}"`))
console.log(`   Saved database_id ${id} in wrangler.jsonc`)

console.log('\n3) Creating tables and the test account...')
run('npm run db:setup')

console.log('\n4) Deploying...')
run('npm run deploy')

console.log('\nDone! Test account: test@habitflow.app / HabitFlow2026!')
