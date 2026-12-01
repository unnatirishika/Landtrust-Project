import { properties as seedProperties } from './sampleProperties.js'

export const listingsKey = 'landtrust-seller-demo-listings'
export const propertiesKey = 'landtrust-demo-properties'
export const activityKey = 'landtrust-admin-demo-activity'
export const migrationKey = 'landtrust-demo-data-migration'

export const defaultListings = [{
  id: 'LT-DEMO-0001', title: 'Corner residential plot near Banka', state: 'Bihar', district: 'Banka', city: 'Banka',
  propertyType: 'Residential', type: 'Residential plot', plotArea: 2400, areaUnit: 'sq. ft.', frontage: 40, depth: 60,
  dimensionUnit: 'ft.', locationDescription: 'Fictional demo location near a district centre.', askingPrice: 'INR 24L',
  description: 'A sample seller-submitted record for interface demonstration.',
  documents: { saleDeed: { fileName: 'sample-sale-deed.pdf', status: 'Selected' }, landRecord: null, taxReceipt: { fileName: 'demo-tax-receipt.pdf', status: 'Selected' }, surveyMap: null },
  status: 'Under Review', createdAt: 'Demo record', sellerDemoId: 'SELLER-DEMO-001',
}]

function readArray(key) {
  try {
    const stored = JSON.parse(localStorage.getItem(key) || 'null')
    return Array.isArray(stored) ? stored : null
  } catch {
    return null
  }
}

function normalizeProperty(property, sourceHint = null) {
  const source = sourceHint || property.source || (property.sellerDemoId || property.documents || property.title || property.city ? 'seller-demo' : 'public-demo')
  const propertyType = property.propertyType || property.type || 'Residential'
  const type = property.type || propertyType
  const district = property.district || property.city || 'Unspecified'
  return {
    ...property,
    id: property.id,
    title: property.title || `${district} ${type} demo property`, state: property.state || 'Unspecified', district, city: property.city || district,
    plot: property.plot || property.plotNumber || '', plotArea: property.plotArea ?? null, areaUnit: property.areaUnit || 'sq. ft.',
    frontage: property.frontage ?? null, depth: property.depth ?? null, dimensionUnit: property.dimensionUnit || 'ft.', plotShape: property.plotShape || 'Not provided',
    propertyType, type, status: property.status || (source === 'seller-demo' ? 'Draft' : 'Demo record'), records: property.records || 'Demo metadata only',
    demoPrice: property.demoPrice ?? null, askingPrice: property.askingPrice || (property.demoPrice != null ? `INR ${property.demoPrice}L` : 'Not provided'),
    description: property.description || 'Fictional demonstration property record.', locationDescription: property.locationDescription || 'Approximate district-centre context for demonstration.',
    documents: property.documents || {}, sellerDemoId: source === 'seller-demo' ? (property.sellerDemoId || 'SELLER-DEMO-001') : null, source, createdAt: property.createdAt || 'Demo record',
  }
}

function dedupeProperties(records) {
  const seen = new Map()
  return records.map((record, index) => {
    const baseId = String(record.id || `LT-MIGRATED-${String(index + 1).padStart(4, '0')}`)
    const count = (seen.get(baseId) || 0) + 1
    seen.set(baseId, count)
    return { ...record, id: count === 1 ? baseId : `${baseId}-MIGRATED-${count}` }
  })
}

export function loadProperties() {
  const stored = readArray(propertiesKey)
  if (stored) return dedupeProperties(stored.map((property) => normalizeProperty(property)))
  const legacyListings = readArray(listingsKey) || defaultListings
  const migrated = dedupeProperties([
    ...seedProperties.map((property) => normalizeProperty(property, 'public-demo')),
    ...legacyListings.map((property) => normalizeProperty(property, 'seller-demo')),
  ])
  localStorage.setItem(propertiesKey, JSON.stringify(migrated))
  localStorage.setItem(migrationKey, '1')
  return migrated
}

export function saveProperties(nextProperties) {
  const normalized = dedupeProperties(nextProperties.map((property) => normalizeProperty(property)))
  localStorage.setItem(propertiesKey, JSON.stringify(normalized))
  properties = normalized
}

export function getSellerProperties(properties) { return properties.filter((property) => property.source === 'seller-demo' || property.sellerDemoId) }
export function loadSellerListings() { return getSellerProperties(loadProperties()) }
export function saveSellerListings(listings) {
  const current = loadProperties()
  const sellerIds = new Set(listings.map((listing) => listing.id))
  saveProperties([...current.filter((property) => !sellerIds.has(property.id) && property.source !== 'seller-demo'), ...listings.map((listing) => normalizeProperty(listing, 'seller-demo'))])
}
export function loadAdminActivity() { return readArray(activityKey) || [] }
export function saveAdminActivity(activity) { localStorage.setItem(activityKey, JSON.stringify(activity)) }
export let properties = loadProperties()
