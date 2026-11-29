import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { normalizeOutscraper, type OutscraperRow } from '../lib/outscraper-normalize'

const fixturePath = fileURLToPath(new URL('../fixtures/outscraper-sample.jsonl', import.meta.url))
const lines = readFileSync(fixturePath, 'utf8').trim().split(/\r?\n/)

type NormalizedOutscraperOutput = ReturnType<typeof normalizeOutscraper> & {
  restaurantName: string
  talabat_source_url: string
  match_status: string
}

for (const [rowIndex, line] of lines.entries()) {
  const raw = JSON.parse(line) as OutscraperRow
  const place = normalizeOutscraper(raw, rowIndex) as NormalizedOutscraperOutput
  console.log(
    `${place.id}\t${place.restaurantName}\t${place.talabat_source_url}\t${place.match_status}`,
  )
}
