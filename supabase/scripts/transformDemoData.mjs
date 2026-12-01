import { readFile, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'

const documentTypeMap = {
  saleDeed: 'sale_deed',
  landRecord: 'land_record',
  taxReceipt: 'tax_receipt',
  surveyMap: 'survey_map',
}

const statusMap = {
  Selected: 'Pending',
  'Selected locally': 'Pending',
  Reviewed: 'Reviewed',
  Missing: 'Missing',
  'Needs Correction': 'Needs Correction',
}

export function parseInrPrice(value) {
  if (typeof value === 'number' && Number.isFinite(value)) return Math.round(value)
  if (typeof value !== 'string') return null

  const normalized = value.toLowerCase().replace(/,/g, '').replace(/₹/g, '').replace(/inr/g, '').trim()
  const match = normalized.match(/([0-9]+(?:\.[0-9]+)?)\s*(crore|cr|lakh|lac|l)?/)
  if (!match) return null

  const amount = Number(match[1])
  const unit = match[2]
  if (!Number.isFinite(amount)) return null
  if (unit === 'crore' || unit === 'cr') return Math.round(amount * 10000000)
  if (unit === 'lakh' || unit === 'lac' || unit === 'l') return Math.round(amount * 100000)
  return Math.round(amount)
}

function stablePublicId(record, index) {
  return String(record.id || `LT-MIGRATED-${String(index + 1).padStart(4, '0')}`)
}

function normalizeCreatedAt(value) {
  if (!value || value === 'Demo record') return { created_at: null, demo_created_at_label: value || 'Demo record' }
  const date = new Date(value)
  return Number.isNaN(date.getTime())
    ? { created_at: null, demo_created_at_label: String(value) }
    : { created_at: date.toISOString(), demo_created_at_label: null }
}

function normalizeDocumentStatus(value) {
  return statusMap[value] || 'Pending'
}

function normalizePropertyType(value) {
  const normalized = String(value || '').toLowerCase()
  if (normalized.includes('agricultural')) return 'Agricultural'
  if (normalized.includes('commercial') || normalized.includes('mixed')) return normalized.includes('mixed') ? 'Mixed use' : 'Commercial'
  return 'Residential'
}

function normalizePropertyStatus(value) {
  const allowed = new Set(['Draft', 'Submitted', 'Under Review', 'Approved', 'Rejected'])
  return allowed.has(value) ? value : 'Under Review'
}

function normalizePrice(record) {
  if (record.askingPrice != null) return parseInrPrice(record.askingPrice)
  if (typeof record.demoPrice === 'number' && Number.isFinite(record.demoPrice)) return Math.round(record.demoPrice * 100000)
  return parseInrPrice(record.demoPrice)
}

export function transformDemoRecords(records) {
  if (!Array.isArray(records)) throw new TypeError('Expected an array of demo property records.')

  const properties = []
  const property_documents = []
  const duplicates = []
  const seenIds = new Set()

  records.forEach((record, index) => {
    const publicId = stablePublicId(record, index)
    if (seenIds.has(publicId)) {
      duplicates.push({ public_id: publicId, reason: 'Duplicate stable public ID; first record retained.' })
      return
    }
    seenIds.add(publicId)

    const created = normalizeCreatedAt(record.createdAt)
    properties.push({
      public_id: publicId,
      seller_demo_id: record.sellerDemoId || null,
      title: record.title || `${record.district || record.city || 'Unspecified'} demo property`,
      state: record.state || 'Unspecified',
      district: record.district || record.city || 'Unspecified',
      city: record.city || record.district || null,
      plot_number: record.plot || record.plotNumber || null,
      property_type: normalizePropertyType(record.propertyType || record.type),
      plot_area: record.plotArea ?? null,
      area_unit: record.areaUnit || 'sq. ft.',
      frontage: record.frontage ?? null,
      depth: record.depth ?? null,
      dimension_unit: record.dimensionUnit || 'ft.',
      plot_shape: record.plotShape || null,
      location_description: record.locationDescription || null,
      asking_price: normalizePrice(record),
      currency_code: 'INR',
      description: record.description || null,
      status: normalizePropertyStatus(record.status),
      demo_status_label: record.status || null,
      is_demo: true,
      ...created,
    })

    for (const [sourceType, document] of Object.entries(record.documents || {})) {
      if (!document) continue
      const documentType = documentTypeMap[sourceType] || 'other'
      const sourceStatus = document.status || 'Selected locally'
      property_documents.push({
        property_public_id: publicId,
        document_type: documentType,
        original_filename: document.fileName || null,
        status: normalizeDocumentStatus(sourceStatus),
        demo_status_label: sourceStatus,
        storage_path: null,
        is_demo: true,
      })
    }
  })

  return { properties, property_documents, duplicates }
}

// Optional CLI usage: node transformDemoData.mjs input.json output.json
// This file is not run by the application and performs no Supabase writes.
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [, , inputPath, outputPath] = process.argv
  if (!inputPath || !outputPath) {
    throw new Error('Usage: node transformDemoData.mjs <input.json> <output.json>')
  }
  const source = JSON.parse(await readFile(inputPath, 'utf8'))
  const transformed = transformDemoRecords(source)
  await writeFile(outputPath, `${JSON.stringify(transformed, null, 2)}\n`, 'utf8')
}
