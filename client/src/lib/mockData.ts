/*
 * mockData.ts — MyCureHope
 * Live data from multiple free medical APIs:
 *   - FDA OpenFDA (drugs, OTC medications, supplements)
 *   - NIH MedlinePlus wsearch (conditions, symptoms, procedures) ← FIXED
 *   - NIH Health.gov (wellness topics, vitamins, procedures)      ← FIXED
 *   - NLM RxNav (drug name verification)
 */

export interface SearchResult {
  id: string
  type: 'drug' | 'condition' | 'symptom' | 'supplement' | 'procedure'
  name: string
  genericName: string
  manufacturer: string
  summary: string
  purpose: string
  warnings: string
  dosage: string
  sideEffects: string
  interactions: string
  contraindications: string
  description: string
  howItWorks: string
  storage: string
  source: string
  sourceUrl: string
}

// ── Helpers ──────────────────────────────────────────────────────────────────

function clean(str: string | undefined): string {
  if (!str) return ''
  return str.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim()
}

function truncate(str: string, n: number): string {
  const c = clean(str)
  return c.length > n ? c.slice(0, n) + '…' : c
}

function safeFetch(url: string): Promise<Response> {
  return fetch(url, { signal: AbortSignal.timeout(8000) })
}

function classifyTitle(title: string, summary: string): SearchResult['type'] {
  const t = title.toLowerCase()
  const s = summary.toLowerCase()

  if (
    t.includes('vitamin') || t.includes('supplement') ||
    t.includes('mineral') || t.includes('omega') ||
    t.includes('probiotic') || t.includes('herbal')
  ) return 'supplement'

  if (
    t.includes('surgery') || t.includes('procedure') ||
    t.includes('therapy') || t.includes('transplant') ||
    t.includes('scan') || t.includes('test') ||
    t.includes('screening') || t.includes('biopsy') ||
    t.includes('endoscopy') || t.includes('mri') ||
    t.includes('x-ray') || t.includes('ultrasound') ||
    t.includes('vaccine') || t.includes('checkup') ||
    t.includes('injection') || t.includes('immunization')
  ) return 'procedure'

  if (
    t.includes('pain') || t.includes('fever') || t.includes('nausea') ||
    t.includes('fatigue') || t.includes('cough') || t.includes('rash') ||
    t.includes('headache') || t.includes('dizziness') || t.includes('swelling') ||
    t.includes('bleeding') || t.includes('itch') || t.includes('vomit') ||
    t.includes('shortness') || t.includes('chest') ||
    s.includes('symptom')
  ) return 'symptom'

  return 'condition'
}

// ── 1. FDA Drug Search (prescription + OTC + supplements) ────────────────────

async function searchFDADrugs(query: string): Promise<SearchResult[]> {
  try {
    const encoded = encodeURIComponent(query)
    const urls = [
      `https://api.fda.gov/drug/label.json?search=openfda.brand_name:${encoded}&limit=5`,
      `https://api.fda.gov/drug/label.json?search=openfda.generic_name:${encoded}&limit=5`,
      `https://api.fda.gov/drug/label.json?search=${encoded}&limit=4`,
    ]

    const settled = await Promise.allSettled(urls.map(u => safeFetch(u)))
    const raw: any[] = []

    for (const r of settled) {
      if (r.status === 'fulfilled' && r.value.ok) {
        const json = await r.value.json()
        raw.push(...(json.results ?? []))
      }
    }

    const seen = new Set<string>()
    return raw
      .map((r: any): SearchResult | null => {
        const brand: string[] = r.openfda?.brand_name ?? []
        const generic: string[] = r.openfda?.generic_name ?? []
        const substanceName: string[] = r.openfda?.substance_name ?? []
        const fallbackName =
          clean(r.purpose?.[0])?.split(/[.,]/)[0]?.slice(0, 60) ||
          clean(r.indications_and_usage?.[0])?.split(/[.,]/)[0]?.slice(0, 60) ||
          ''
        const name = brand[0] ?? generic[0] ?? substanceName[0] ?? (fallbackName || null)
        if (!name) return null

        const purposeText = clean(r.purpose?.[0] ?? '')
        const nameLower = name.toLowerCase()

        let type: SearchResult['type'] = 'drug'
        if (
          purposeText.toLowerCase().includes('supplement') ||
          purposeText.toLowerCase().includes('vitamin') ||
          purposeText.toLowerCase().includes('mineral') ||
          nameLower.includes('vitamin') ||
          nameLower.includes('supplement') ||
          nameLower.includes('omega') ||
          nameLower.includes('probiotic') ||
          nameLower.includes('melatonin') ||
          nameLower.includes('zinc') ||
          nameLower.includes('magnesium') ||
          nameLower.includes('calcium')
        ) {
          type = 'supplement'
        }

        return {
          id: `fda-${nameLower.replace(/\s+/g, '-')}-${Math.random().toString(36).slice(2, 6)}`,
          type,
          name,
          genericName: generic[0] ?? '',
          manufacturer: r.openfda?.manufacturer_name?.[0] ?? '',
          summary: truncate(r.purpose?.[0] ?? r.indications_and_usage?.[0] ?? r.description?.[0] ?? '', 220),
          purpose: clean(r.purpose?.[0] ?? r.indications_and_usage?.[0]),
          warnings: clean(r.warnings?.[0] ?? r.boxed_warning?.[0]),
          dosage: clean(r.dosage_and_administration?.[0]),
          sideEffects: clean(r.adverse_reactions?.[0]),
          interactions: clean(r.drug_interactions?.[0]),
          contraindications: clean(r.contraindications?.[0]),
          description: clean(r.description?.[0]),
          howItWorks: clean(r.clinical_pharmacology?.[0]),
          storage: clean(r.storage_and_handling?.[0]),
          source: 'FDA',
          sourceUrl: 'https://www.accessdata.fda.gov/scripts/cder/daf/',
        }
      })
      .filter((r): r is SearchResult => {
        if (!r) return false
        const key = r.name.toLowerCase()
        if (seen.has(key)) return false
        seen.add(key)
        return true
      })
  } catch (err) {
    console.error('FDA search error:', err)
    return []
  }
}

// ── 2. NIH MedlinePlus wsearch — free-text, returns XML ──────────────────────
//
//  FIX: The old code called the MedlinePlus *Connect* API which requires an
//  ICD-10 code (mainSearchCriteria.v.c). Without one it always returns an
//  empty feed. We now use the NLM Web Service search endpoint instead, which
//  accepts plain keywords and returns real health-topic documents.

async function searchNIHMedlinePlus(query: string): Promise<SearchResult[]> {
  try {
    const url = `https://wsearch.nlm.nih.gov/ws/query?db=healthTopics&term=${encodeURIComponent(query)}&retmax=6`
    const res = await safeFetch(url)
    if (!res.ok) return []

    const text = await res.text()
    const parser = new DOMParser()
    const xml = parser.parseFromString(text, 'application/xml')
    const docs = Array.from(xml.querySelectorAll('document'))

    return docs.slice(0, 6).map((doc): SearchResult => {
      // Each <content name="..."> element holds a specific field
      const get = (name: string): string =>
        doc.querySelector(`content[name="${name}"]`)?.textContent ?? ''

      const title = clean(get('title')) || query
      const fullSummary = clean(get('FullSummary'))
      const snippet = clean(get('snippet'))
      const summary = fullSummary || snippet
      const sourceUrl = doc.getAttribute('url') ?? 'https://medlineplus.gov'

      return {
        id: `nih-${Math.random().toString(36).slice(2, 8)}`,
        type: classifyTitle(title, summary),
        name: title,
        genericName: '',
        manufacturer: '',
        summary: truncate(summary, 220),
        purpose: summary,
        warnings: clean(get('also_called')),
        dosage: '',
        sideEffects: '',
        interactions: '',
        contraindications: '',
        description: fullSummary || snippet,
        howItWorks: '',
        storage: '',
        source: 'NIH MedlinePlus',
        sourceUrl,
      }
    })
  } catch (err) {
    console.error('NIH MedlinePlus error:', err)
    return []
  }
}

// ── 3. NIH Health.gov Topics (procedures, wellness, vitamins) ─────────────────
//
//  FIX: r.Sections.section is sometimes a single object (not an array) when
//  there is only one section. Wrapping with Array.isArray guard prevents the
//  silent failure that left firstContent / allContent empty.

async function searchHealthGov(query: string): Promise<SearchResult[]> {
  try {
    const url = `https://health.gov/myhealthfinder/api/v3/topicsearch.json?lang=en&keyword=${encodeURIComponent(query)}`
    const res = await safeFetch(url)
    if (!res.ok) return []
    const data = await res.json()
    const resources: any[] = data.Result?.Resources?.Resource ?? []

    // API also returns a single object instead of an array when there is only
    // one result — normalise that too.
    const normalised = Array.isArray(resources) ? resources : [resources]

    return normalised.slice(0, 4).map((r: any): SearchResult => {
      const title: string = r.Title ?? query

      // FIX: section can be a plain object when there is only one section
      const rawSections = r.Sections?.section ?? []
      const sections: any[] = Array.isArray(rawSections) ? rawSections : [rawSections]

      const firstContent = clean(sections[0]?.Content ?? '')
      const allContent = clean(sections.map((s: any) => s.Content ?? '').join(' '))

      return {
        id: `healthgov-${Math.random().toString(36).slice(2, 8)}`,
        type: classifyTitle(title, firstContent),
        name: title,
        genericName: '',
        manufacturer: '',
        summary: truncate(firstContent, 220),
        purpose: firstContent,
        warnings: '',
        dosage: '',
        sideEffects: '',
        interactions: '',
        contraindications: '',
        description: allContent,
        howItWorks: '',
        storage: '',
        source: 'HHS Health.gov',
        sourceUrl: r.AccessibleVersion ?? r.Url ?? 'https://health.gov',
      }
    })
  } catch (err) {
    console.error('Health.gov error:', err)
    return []
  }
}

// ── 4. RxNav NLM — Drug name lookup ──────────────────────────────────────────

async function searchRxNav(query: string): Promise<SearchResult[]> {
  try {
    const url = `https://rxnav.nlm.nih.gov/REST/drugs.json?name=${encodeURIComponent(query)}`
    const res = await safeFetch(url)
    if (!res.ok) return []
    const data = await res.json()
    const groups: any[] = data.drugGroup?.conceptGroup ?? []

    const results: SearchResult[] = []
    const seen = new Set<string>()

    for (const group of groups) {
      for (const prop of group.conceptProperties ?? []) {
        const name: string = prop.name ?? ''
        if (!name || seen.has(name.toLowerCase())) continue
        seen.add(name.toLowerCase())

        results.push({
          id: `rxnav-${prop.rxcui ?? Math.random().toString(36).slice(2, 6)}`,
          type: 'drug',
          name,
          genericName: prop.synonym ?? '',
          manufacturer: '',
          summary: `${name} — verified medication from the NLM RxNorm database.`,
          purpose: '',
          warnings: '',
          dosage: '',
          sideEffects: '',
          interactions: '',
          contraindications: '',
          description: `${name} is a medication listed in the National Library of Medicine RxNorm database (RxCUI: ${prop.rxcui ?? 'N/A'}). Click "View official source" for full prescribing information.`,
          howItWorks: '',
          storage: '',
          source: 'NLM RxNav',
          sourceUrl: `https://mor.nlm.nih.gov/RxNav/search?searchBy=String&searchTerm=${encodeURIComponent(name)}`,
        })

        if (results.length >= 3) break
      }
      if (results.length >= 3) break
    }

    return results
  } catch (err) {
    console.error('RxNav error:', err)
    return []
  }
}

// ── Detail Lookup ─────────────────────────────────────────────────────────────

async function getFDADetail(name: string): Promise<SearchResult | null> {
  try {
    const encoded = encodeURIComponent(name)
    const urls = [
      `https://api.fda.gov/drug/label.json?search=openfda.brand_name:${encoded}&limit=1`,
      `https://api.fda.gov/drug/label.json?search=openfda.generic_name:${encoded}&limit=1`,
    ]

    for (const url of urls) {
      const res = await safeFetch(url)
      if (!res.ok) continue
      const data = await res.json()
      const r = data.results?.[0]
      if (!r) continue

      const brand: string[] = r.openfda?.brand_name ?? []
      const generic: string[] = r.openfda?.generic_name ?? []
      const resultName = brand[0] ?? generic[0] ?? name

      return {
        id: `fda-detail-${resultName.toLowerCase().replace(/\s+/g, '-')}`,
        type: 'drug',
        name: resultName,
        genericName: generic[0] ?? '',
        manufacturer: r.openfda?.manufacturer_name?.[0] ?? '',
        summary: truncate(r.purpose?.[0] ?? r.indications_and_usage?.[0] ?? '', 220),
        purpose: clean(r.purpose?.[0] ?? r.indications_and_usage?.[0]),
        warnings: clean(r.warnings?.[0] ?? r.boxed_warning?.[0]),
        dosage: clean(r.dosage_and_administration?.[0]),
        sideEffects: clean(r.adverse_reactions?.[0]),
        interactions: clean(r.drug_interactions?.[0]),
        contraindications: clean(r.contraindications?.[0]),
        description: clean(r.description?.[0]),
        howItWorks: clean(r.clinical_pharmacology?.[0]),
        storage: clean(r.storage_and_handling?.[0]),
        source: 'FDA',
        sourceUrl: 'https://www.accessdata.fda.gov/scripts/cder/daf/',
      }
    }
    return null
  } catch {
    return null
  }
}

// ── Public API ────────────────────────────────────────────────────────────────

export async function searchMockData(
  query: string,
  filter: 'all' | 'drug' | 'condition' = 'all',
  limit = 20
): Promise<SearchResult[]> {
  if (!query || query.trim().length < 2) return []

  const [fdaDrugs, nihTopics, healthGov, rxNav] = await Promise.all([
    searchFDADrugs(query),
    searchNIHMedlinePlus(query),
    searchHealthGov(query),
    searchRxNav(query),
  ])

  let combined = [...fdaDrugs, ...nihTopics, ...healthGov, ...rxNav]

  // Dedupe by name
  const seen = new Set<string>()
  combined = combined.filter(r => {
    const key = r.name.toLowerCase().trim()
    if (seen.has(key)) return false
    seen.add(key)
    return true
  })

  // Apply filter
  if (filter === 'drug') {
    combined = combined.filter(r => r.type === 'drug' || r.type === 'supplement')
  } else if (filter === 'condition') {
    combined = combined.filter(r =>
      r.type === 'condition' || r.type === 'symptom' || r.type === 'procedure'
    )
  }

  return combined.slice(0, limit)
}

export async function getMockDetail(
  name: string,
  type: 'drug' | 'condition'
): Promise<{ found: boolean; data: SearchResult | null }> {
  const decoded = decodeURIComponent(name)

  if (type === 'drug') {
    const data = await getFDADetail(decoded)
    if (data) return { found: true, data }
  }

  const results = await searchMockData(decoded, 'all', 1)
  if (results.length > 0) return { found: true, data: results[0] }

  return { found: false, data: null }
}

export const MOCK_DATA: SearchResult[] = []
