import type { AddressBook } from './addressBook'
import type { SavedAddress } from '../types'

/** Three realistic addresses around the default kitchen (Madrid). One is outside the zone on purpose. */
export function demoBook(now = new Date()): AddressBook {
  const ts = (minutesAgo: number) => new Date(now.getTime() - minutesAgo * 60_000).toISOString()
  const madrid = { city: 'Madrid', state: 'Comunidad de Madrid', country: 'España', countryCode: 'ES' }

  const addresses: SavedAddress[] = [
    {
      id: 'demo-home',
      label: 'home',
      customLabel: '',
      postal: { street: 'Calle Mayor', houseNumber: '10', postcode: '28013', district: 'Centro', ...madrid },
      pin: { lat: 40.41655, lng: -3.70588 },
      geocodedPoint: { lat: 40.4164965, lng: -3.7059265 },
      source: 'search',
      buildingType: 'apartment',
      floor: '3',
      door: 'B',
      buildingName: '',
      dropoff: 'leave_at_door',
      instructions: 'Ring 3B on the intercom, then leave it on the doormat. The lift is on the left.',
      createdAt: ts(300),
      updatedAt: ts(300),
      lastUsedAt: ts(30),
    },
    {
      id: 'demo-work',
      label: 'work',
      customLabel: '',
      postal: { street: 'Gran Vía', houseNumber: '28', postcode: '28013', district: 'Centro', ...madrid },
      pin: { lat: 40.42025, lng: -3.70185 },
      geocodedPoint: { lat: 40.4201932, lng: -3.7019575 },
      source: 'search',
      buildingType: 'office',
      floor: '4',
      door: '',
      buildingName: 'Coworking Central',
      dropoff: 'leave_at_reception',
      instructions: 'Leave it with security at the main entrance on Gran Vía. They will call me.',
      createdAt: ts(200),
      updatedAt: ts(200),
      lastUsedAt: ts(120),
    },
    {
      id: 'demo-mom',
      label: 'other',
      customLabel: "Mom's place",
      postal: {
        street: 'Calle de Alcalá',
        houseNumber: '508',
        postcode: '28037',
        district: 'San Blas - Canillejas',
        ...madrid,
      },
      pin: { lat: 40.4409592, lng: -3.6262063 },
      geocodedPoint: { lat: 40.4409592, lng: -3.6262063 },
      source: 'search',
      buildingType: 'house',
      floor: '',
      door: '',
      buildingName: '',
      dropoff: 'meet_at_door',
      instructions: 'Green gate next to the pharmacy. Call when you arrive.',
      createdAt: ts(100),
      updatedAt: ts(100),
      lastUsedAt: null,
    },
  ]
  return { version: 1, selectedId: 'demo-home', addresses }
}
