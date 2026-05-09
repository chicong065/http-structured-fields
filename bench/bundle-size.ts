import { readFileSync, statSync, writeFileSync, rmSync } from 'node:fs'
import { join } from 'node:path'
import { gzipSync } from 'node:zlib'

import { build } from 'tsdown'

async function main(): Promise<void> {
  const root = join(import.meta.dirname, '..')
  await build({
    entry: [join(root, 'src', 'index.ts')],
    format: ['esm'],
    outDir: join(root, 'dist'),
    clean: true,
    treeshake: true,
    target: 'es2022',
    platform: 'neutral',
    tsconfig: join(root, 'tsconfig.build.json'),
  })

  const fullPath = join(root, 'dist', 'index.js')
  const fullBytes = readFileSync(fullPath)
  const fullGzipped = gzipSync(fullBytes).length

  console.log(`full ESM:             ${statSync(fullPath).size} bytes (${fullGzipped} bytes gzipped)`)

  // Tree-shaken example: only parseDictionary.
  const shakenSource = 'import { parseDictionary } from "../src/index.ts"\nparseDictionary("a=1")\n'
  const shakenEntry = join(root, 'bench', '.shaken-entry.ts')
  writeFileSync(shakenEntry, shakenSource)

  const shakenOutDir = join(root, 'dist-shaken')
  await build({
    entry: [shakenEntry],
    format: ['esm'],
    outDir: shakenOutDir,
    clean: true,
    treeshake: true,
    target: 'es2022',
    platform: 'neutral',
    tsconfig: join(root, 'tsconfig.build.json'),
  })

  const shakenPath = join(shakenOutDir, '.shaken-entry.js')
  const shakenBytes = readFileSync(shakenPath)
  console.log(
    `parseDictionary only: ${statSync(shakenPath).size} bytes (${gzipSync(shakenBytes).length} bytes gzipped)`
  )

  // Cleanup temp files so they are not committed.
  try {
    rmSync(shakenEntry)
    rmSync(shakenOutDir, { recursive: true, force: true })
  } catch {
    // best-effort cleanup
  }
}

main().catch((error: unknown) => {
  console.error(error)
  process.exit(1)
})
