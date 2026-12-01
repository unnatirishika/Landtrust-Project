export const locationGroups = [
  { state: 'Bihar', shortState: 'BR', locations: [{ name: 'Banka', coordinates: [24.89, 86.92] }, { name: 'Bhagalpur', coordinates: [25.24, 86.98] }, { name: 'Nawada', coordinates: [24.88, 85.54] }, { name: 'Samastipur', coordinates: [25.86, 85.78] }, { name: 'Patna', coordinates: [25.59, 85.14] }, { name: 'Gaya', coordinates: [24.79, 85.00] }, { name: 'Nalanda', coordinates: [25.14, 85.44] }] },
  { state: 'West Bengal', shortState: 'WB', locations: [{ name: 'Kolkata', coordinates: [22.57, 88.36] }, { name: 'Howrah', coordinates: [22.59, 88.26] }] },
  { state: 'Uttarakhand', shortState: 'UK', locations: [{ name: 'Dehradun', coordinates: [30.32, 78.03] }, { name: 'Haridwar', coordinates: [29.95, 78.16] }] },
  { state: 'Karnataka', shortState: 'KA', locations: [{ name: 'Bengaluru', coordinates: [12.97, 77.59] }, { name: 'Mysuru', coordinates: [12.30, 76.65] }] },
  { state: 'Maharashtra', shortState: 'MH', locations: [{ name: 'Pune', coordinates: [18.52, 73.86] }] },
]

export const locationTiles = ['Banka', 'Bhagalpur', 'Nawada', 'Samastipur', 'Kolkata', 'Dehradun', 'Bengaluru', 'Pune']

export function getLocation(name) {
  for (const group of locationGroups) {
    const location = group.locations.find((item) => item.name === name)
    if (location) return { ...location, state: group.state, shortState: group.shortState }
  }
  return null
}

export const states = locationGroups.map((group) => group.state)
export const districtsForState = (state) => locationGroups.find((group) => group.state === state)?.locations.map((location) => location.name) || []
