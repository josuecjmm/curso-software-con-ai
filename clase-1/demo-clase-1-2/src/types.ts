export interface LatLng {
  lat: number
  lng: number
}

/** Where the address came from. Useful later to measure data quality per entry method. */
export type AddressSource = 'search' | 'gps' | 'map'

export type AddressLabel = 'home' | 'work' | 'other'

/** Glovo-style building type: drives which extra fields we ask for. */
export type BuildingType = 'house' | 'apartment' | 'office' | 'other'

/** Uber Eats-style drop-off preference, shown to the courier. */
export type DropoffOption =
  | 'meet_at_door'
  | 'meet_outside'
  | 'meet_in_lobby'
  | 'leave_at_door'
  | 'leave_at_reception'

/** The postal, human-readable part of an address. Comes from the geocoder, user can correct it. */
export interface PostalAddress {
  street: string
  houseNumber: string
  postcode: string
  district: string
  city: string
  state: string
  country: string
  /** ISO 3166-1 alpha-2, upper case. Drives address formatting. */
  countryCode: string
}

export interface AddressFields {
  label: AddressLabel
  /** Free text name for `other` addresses ("Mom's place", "Gym"). */
  customLabel: string
  postal: PostalAddress
  /**
   * The point the user confirmed on the map (ideally the entrance).
   * This is the source of truth for the courier, NOT the geocoded point.
   */
  pin: LatLng
  /** Where the geocoder placed the postal address. Kept to measure pin drift. */
  geocodedPoint: LatLng | null
  source: AddressSource
  buildingType: BuildingType | null
  floor: string
  /** Door / apartment / unit. Stored separately from the street line (Uber Direct best practice). */
  door: string
  /** Building, block, company or place name. */
  buildingName: string
  dropoff: DropoffOption
  /** Free-text notes for the courier: gate codes, landmarks, "call me". */
  instructions: string
}

/** An address being created or edited. `id` is set when editing an existing one. */
export interface AddressDraft extends AddressFields {
  id?: string
}

export interface SavedAddress extends AddressFields {
  id: string
  buildingType: BuildingType
  createdAt: string
  updatedAt: string
  lastUsedAt: string | null
}

/** One geocoder suggestion, already normalised from the provider's format. */
export interface GeoResult {
  id: string
  /** Main line: POI name or "Street Number". */
  title: string
  /** Secondary line: street (if title is a POI), postcode, city. */
  subtitle: string
  point: LatLng
  postal: PostalAddress
  /** Provider's granularity: house, street, district, city... */
  kind: string
}
