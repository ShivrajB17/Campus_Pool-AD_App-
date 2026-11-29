export interface CampusPreset {
  id: string;
  label: string;
  shortLabel: string;
  icon: string;
  keywords: string[];
}

export const CAMPUS_PRESETS: CampusPreset[] = [
  {
    id: 'main-gate',
    label: 'Main Gate',
    shortLabel: 'Main Gate',
    icon: 'enter-outline',
    keywords: ['main gate', 'campus gate', 'university gate', 'entrance'],
  },
  {
    id: 'hostel-a',
    label: 'Hostel Block A',
    shortLabel: 'Hostel A',
    icon: 'bed-outline',
    keywords: ['hostel a', 'block a', 'dorm a', 'residence a'],
  },
  {
    id: 'hostel-b',
    label: 'Hostel Block B',
    shortLabel: 'Hostel B',
    icon: 'bed-outline',
    keywords: ['hostel b', 'block b', 'dorm b', 'residence b'],
  },
  {
    id: 'library',
    label: 'Library',
    shortLabel: 'Library',
    icon: 'library-outline',
    keywords: ['library', 'central library', 'reading room'],
  },
  {
    id: 'railway-station',
    label: 'Railway Station',
    shortLabel: 'Railway Stn',
    icon: 'train-outline',
    keywords: ['railway', 'train station', 'junction', 'station'],
  },
  {
    id: 'airport',
    label: 'Airport',
    shortLabel: 'Airport',
    icon: 'airplane-outline',
    keywords: ['airport', 'terminal', 'aerodrome'],
  },
  {
    id: 'city-mall',
    label: 'City Mall',
    shortLabel: 'City Mall',
    icon: 'bag-handle-outline',
    keywords: ['mall', 'shopping', 'plaza', 'center'],
  },
  {
    id: 'pg-area',
    label: 'Off-campus PG Area',
    shortLabel: 'PG Area',
    icon: 'home-outline',
    keywords: ['pg', 'off-campus', 'apartments', 'colony', 'enclave'],
  },
];

export const NOTES_MAX_LENGTH = 200;
export const MIN_SEATS = 1;
export const MAX_SEATS = 8;
