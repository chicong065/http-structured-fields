import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const REPO = 'httpwg/structured-field-tests'
const TARGET_DIR = join(dirname(fileURLToPath(import.meta.url)), '..', 'test', 'fixtures', 'httpwg')

const isCheck = process.argv.includes('--check')

type CommitResponse = { sha: string }
type TreeEntry = { path: string; type: string; sha: string }
type TreeResponse = { tree: TreeEntry[] }
type BlobResponse = { content: string; encoding: 'base64' }

async function fetchJson<T>(url: string): Promise<T> {
  const headers: Record<string, string> = {
    Accept: 'application/vnd.github+json',
    'User-Agent': 'http-structured-fields-sync-script',
  }
  if (process.env.GITHUB_TOKEN) {
    headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`
  }
  const response = await fetch(url, { headers })
  if (!response.ok) {
    const body = await response.text().catch(() => '')
    throw new Error(`GET ${url} returned ${response.status}: ${body.slice(0, 200)}`)
  }
  return (await response.json()) as T
}

async function fetchTree(sha: string): Promise<TreeResponse> {
  return fetchJson<TreeResponse>(`https://api.github.com/repos/${REPO}/git/trees/${sha}?recursive=1`)
}

async function fetchBlob(sha: string): Promise<Uint8Array> {
  const blob = await fetchJson<BlobResponse>(`https://api.github.com/repos/${REPO}/git/blobs/${sha}`)
  return Uint8Array.from(Buffer.from(blob.content, 'base64'))
}

function isWantedFixture(path: string): boolean {
  if (!path.endsWith('.json')) return false
  if (!path.includes('/')) return true
  return path.startsWith('serialisation-tests/')
}

/**
 * Main entry point. Syncs (or checks) httpwg/structured-field-tests fixtures
 * into test/fixtures/httpwg/. Pass --check to verify without writing.
 */
async function main(): Promise<void> {
  const head = await fetchJson<CommitResponse>(`https://api.github.com/repos/${REPO}/commits/main`)
  const sha = head.sha

  const versionPath = join(TARGET_DIR, 'VERSION')
  const existingVersion = existsSync(versionPath) ? readFileSync(versionPath, 'utf8').trim() : ''

  if (isCheck) {
    if (existingVersion !== sha) {
      console.error(`local fixtures at ${existingVersion || '(none)'}, upstream at ${sha}, run pnpm fixtures:sync`)
      process.exit(1)
    }
    console.log(`fixtures up to date at ${sha}`)
    return
  }

  const tree = await fetchTree(sha)
  const wantedFiles = tree.tree.filter((entry) => entry.type === 'blob' && isWantedFixture(entry.path))

  if (existsSync(TARGET_DIR)) {
    for (const entry of readdirSync(TARGET_DIR)) {
      if (entry === '.gitkeep') continue
      rmSync(join(TARGET_DIR, entry), { recursive: true, force: true })
    }
  }
  mkdirSync(TARGET_DIR, { recursive: true })

  for (const file of wantedFiles) {
    const bytes = await fetchBlob(file.sha)
    const targetPath = join(TARGET_DIR, file.path)
    mkdirSync(dirname(targetPath), { recursive: true })
    writeFileSync(targetPath, bytes)
  }

  const licenseEntry = tree.tree.find((entry) => entry.path === 'LICENSE' || entry.path === 'LICENSE.md')
  if (licenseEntry) {
    const licenseBytes = await fetchBlob(licenseEntry.sha)
    writeFileSync(join(TARGET_DIR, 'LICENSE'), licenseBytes)
  }

  writeFileSync(versionPath, `${sha}\n`)
  console.log(`synced ${wantedFiles.length} fixture files at ${sha}`)
}

main().catch((error: unknown) => {
  console.error(error)
  process.exit(1)
})
