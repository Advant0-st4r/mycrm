import type { PlaceUpdate } from './types'

export interface OutscraperRow {
  query?: string | null
  name?: string | null
  place_id: string
  full_address?: string | null
  phone?: string | null
  order_links?: string | string[] | null
  menu_link?: string | null
  site?: string | null
  business_status?: string | null
}

const OUTSCRAPER_CANONICAL_KEYS = [
  'restaurantName',
  'name_en',
  'formatted_address',
  'phone',
  'website',
  'business_status',
  'talabat_source_url',
] as const

const EMPTY_STRING = '-'

function stringValue(value: string | null | undefined): string {
  return value ?? EMPTY_STRING
}

function talabatUrl(orderLinks: OutscraperRow['order_links']): string | undefined {
  const links = Array.isArray(orderLinks) ? orderLinks : [orderLinks]
  return links.find((link): link is string => typeof link === 'string' && link.includes('talabat.com'))
}

export function normalizeOutscraper(raw: OutscraperRow, rowIndex: number): PlaceUpdate {
  if (typeof raw.place_id !== 'string' || raw.place_id.length === 0) {
    throw new Error(`Outscraper row ${rowIndex} is missing place_id`)
  }

  const orderUrl = talabatUrl(raw.order_links)
  const matchStatus = orderUrl ? 'matched' : 'no_match'
  const place = {
    id: raw.place_id,
    rowIndex,
    restaurantName: stringValue(raw.name),
    name_en: stringValue(raw.name),
    name_ar: EMPTY_STRING,
    editorial_summary: EMPTY_STRING,
    generative_summary: EMPTY_STRING,
    primary_type: EMPTY_STRING,
    primary_type_display: EMPTY_STRING,
    types: null,
    lat: null,
    lng: null,
    formatted_address: stringValue(raw.full_address),
    adr_format: EMPTY_STRING,
    addr_building: EMPTY_STRING,
    addr_street: EMPTY_STRING,
    addr_zone: EMPTY_STRING,
    addr_area: EMPTY_STRING,
    phone: stringValue(raw.phone),
    phone_intl: EMPTY_STRING,
    website: stringValue(raw.site),
    google_maps_url: `https://www.google.com/maps/place/?q=place_id:${raw.place_id}`,
    price_level: EMPTY_STRING,
    price_band: EMPTY_STRING,
    price_range: EMPTY_STRING,
    rating: null,
    user_rating_count: null,
    delivery_platforms: null,
    discount_platforms: null,
    talabat_listed: null,
    talabat_rating: null,
    talabat_offers: null,
    talabat_delivery_fee: null,
    talabat_min_order: null,
    talabat_source_url: orderUrl ?? EMPTY_STRING,
    source: EMPTY_STRING,
    source_url: EMPTY_STRING,
    hours: null,
    hours_json: EMPTY_STRING,
    outdoor_seating: null,
    takeout: null,
    delivery: null,
    dine_in: null,
    curbside_pickup: null,
    allows_dogs: null,
    good_for_children: null,
    good_for_groups: null,
    good_for_watching_sports: null,
    menu_for_children: null,
    restroom: null,
    serves_beer: null,
    serves_cocktails: null,
    serves_coffee: null,
    serves_dessert: null,
    serves_vegetarian: null,
    serves_wine: null,
    parking: EMPTY_STRING,
    payment: EMPTY_STRING,
    accessibility: EMPTY_STRING,
    business_status: stringValue(raw.business_status),
    photos: null,
    language: EMPTY_STRING,
    _mask_version: null,
    _details_done: null,
    _collection_id: EMPTY_STRING,
    _completeness: null,
    _incomplete: null,
    _geo_building: EMPTY_STRING,
    _geo_street: EMPTY_STRING,
    _geo_zone: EMPTY_STRING,
    _geo_area: EMPTY_STRING,
    _geo_district: EMPTY_STRING,
    _geo_formatted: EMPTY_STRING,
    _geo_place_id: EMPTY_STRING,
    _geo_source: EMPTY_STRING,
    _geo_enriched_at: EMPTY_STRING,
    _failed: null,
    updated_at: EMPTY_STRING,
    match_status: matchStatus,
  } as Record<string, unknown>

  const missingCount = OUTSCRAPER_CANONICAL_KEYS.filter((key) => {
    const value = place[key]
    return value === null || value === EMPTY_STRING
  }).length
  const missingFraction = missingCount / OUTSCRAPER_CANONICAL_KEYS.length

  if (missingFraction >= 0.8) {
    place.scrape_status = 'failed'
    place._sparse = true
  } else if (missingFraction > 0) {
    place.scrape_status = orderUrl ? 'partial' : 'no_match'
  } else {
    place.scrape_status = 'ok'
  }

  return place as unknown as PlaceUpdate
}
