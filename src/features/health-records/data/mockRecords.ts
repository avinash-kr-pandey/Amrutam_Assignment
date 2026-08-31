export type HealthRecordType = 'Lab Report' | 'Prescription' | 'Consultation' | 'Vaccination' | 'Allergy';

export interface HealthRecord {
  id: string;
  type: HealthRecordType;
  title: string;
  date: string; // ISO string or simple YYYY-MM-DD
  provider: string;
  notes: string;
  tags: string[];
  attachmentUrl?: string;
  attachmentType?: 'image' | 'pdf';
}

const PROVIDERS = [
  'Amrutam Wellness Clinic',
  'Dr. Nair\'s Ayurvedic Center',
  'PathLabs India',
  'Apex Hospital',
  'National Health Mission',
  'Patanjali Chikitsalaya',
  'Apollo Ayurveda',
];

const RECORD_TITLES: Record<HealthRecordType, string[]> = {
  'Lab Report': ['Complete Blood Count (CBC)', 'Thyroid Profile Test', 'Lipid Panel Screen', 'Liver Function Test (LFT)', 'Urinalysis Report', 'Blood Glucose Monitoring'],
  'Prescription': ['Arthritis Herbal Management', 'Gastric Relief Medicine Plan', 'Chronic Insomnia Therapy', 'Panchakarma Post-Care Herbs', 'Hair Rejuvenation Kit Prescription'],
  'Consultation': ['Initial Ayurvedic Body Type (Prakriti) Analysis', 'General Wellness Consultation', 'Seasonal Detox Follow-up', 'Skin Allergy Diagnostic Review'],
  'Vaccination': ['Hepatitis B Shot', 'Tetanus Booster Vaccine', 'Influenza Seasonal Shot', 'Covid-19 Booster Dose'],
  'Allergy': ['Dust & Pollen Hypersensitivity Profile', 'Gluten Intolerance Assessment', 'Lactose Allergy Diagnosis'],
};

const TAG_MAP: Record<HealthRecordType, string[][]> = {
  'Lab Report': [['Blood', 'Routine Checkup'], ['Thyroid', 'Hormones'], ['Lipids', 'Cholesterol'], ['Liver', 'Metabolic']],
  'Prescription': [['Herbal', 'Joints'], ['Acidity', 'Digestion'], ['Sleep', 'Nervous System'], ['Hair Care', 'Nourishment']],
  'Consultation': [['Prakriti', 'Vata-Pitta-Kapha'], ['General', 'Wellness'], ['Detox', 'Seasonal'], ['Skin', 'Allergy']],
  'Vaccination': [['Vaccine', 'Immunity'], ['Tetanus', 'Booster'], ['Flu', 'Seasonal'], ['Covid', 'Immunization']],
  'Allergy': [['Allergen', 'Dust'], ['Gluten-Free', 'Diet'], ['Lactose', 'Dairy']],
};

// We generate 10,000 health records.
// Grouping must work efficiently.
export function generateRecord(idNum: number): HealthRecord {
  const types: HealthRecordType[] = ['Lab Report', 'Prescription', 'Consultation', 'Vaccination', 'Allergy'];
  const type = types[idNum % types.length];
  
  const titleList = RECORD_TITLES[type];
  const title = `${titleList[idNum % titleList.length]} (Ref #${idNum})`;
  
  const provider = PROVIDERS[(idNum * 3) % PROVIDERS.length];
  
  // Date: generate dates spanning from Jan 2020 to Aug 2026
  // August 2026 is timestamp 2026-08-28.
  // 10000 records, distributed evenly across 80 months
  const monthsAgo = Math.floor((idNum / 10000) * 80);
  const dateObj = new Date(2026, 7 - monthsAgo, (idNum % 28) + 1);
  const dateStr = dateObj.toISOString().split('T')[0];

  const tagList = TAG_MAP[type][idNum % TAG_MAP[type].length];

  // attachment
  const hasAttachment = idNum % 3 !== 0; // 66% have attachments
  const attachmentType = idNum % 2 === 0 ? 'pdf' : 'image';
  // Use a reliable placeholder or mock URL
  const attachmentUrl = hasAttachment
    ? (attachmentType === 'pdf' ? 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf' : 'https://picsum.photos/400/300')
    : undefined;

  return {
    id: `rec-${idNum}`,
    type,
    title,
    date: dateStr,
    provider,
    notes: `Patient was assessed for ${type.toLowerCase()} concerns. Prescribed appropriate herbal formulations and dietary adjustments according to Dosha balance. Recommended regular physical activity and meditation.`,
    tags: tagList,
    attachmentUrl,
    attachmentType: hasAttachment ? attachmentType : undefined,
  };
}

export function getHealthRecordsList(
  page: number,
  limit: number,
  search: string,
  filterType: string // 'All' or specific type
): { records: HealthRecord[]; total: number } {
  // Let's generate and filter dynamically. Scanning 10,000 items in memory takes about 1-2ms in JS.
  const all: HealthRecord[] = [];
  for (let i = 1; i <= 10000; i++) {
    all.push(generateRecord(i));
  }

  let filtered = all;

  if (search) {
    const s = search.toLowerCase();
    filtered = filtered.filter(
      (r) =>
        r.title.toLowerCase().includes(s) ||
        r.provider.toLowerCase().includes(s) ||
        r.tags.some((t) => t.toLowerCase().includes(s))
    );
  }

  if (filterType && filterType !== 'All') {
    filtered = filtered.filter((r) => r.type === filterType);
  }

  const start = (page - 1) * limit;
  const paginated = filtered.slice(start, start + limit);

  return {
    records: paginated,
    total: filtered.length,
  };
}

export function getGroupedRecords(
  search: string,
  filterType: string
): { [key: string]: HealthRecord[] } {
  // Generate all matching items
  const all: HealthRecord[] = [];
  for (let i = 1; i <= 10000; i++) {
    all.push(generateRecord(i));
  }

  let filtered = all;

  if (search) {
    const s = search.toLowerCase();
    filtered = filtered.filter(
      (r) =>
        r.title.toLowerCase().includes(s) ||
        r.provider.toLowerCase().includes(s) ||
        r.tags.some((t) => t.toLowerCase().includes(s))
    );
  }

  if (filterType && filterType !== 'All') {
    filtered = filtered.filter((r) => r.type === filterType);
  }

  // Group by Month/Year: e.g. "August 2026", "July 2026"
  const grouped: { [key: string]: HealthRecord[] } = {};

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  // We sort filtered descending by date first to ensure timeline is chronological
  filtered.sort((a, b) => b.date.localeCompare(a.date));

  // Limit to first 200 items in grouping if no search is active to keep UI buttery smooth,
  // since rendering 10,000 items in a nested UI is not recommended.
  // When searched or filtered, we show the full results.
  const displayLimit = search || (filterType && filterType !== 'All') ? filtered.length : 200;
  const activeSet = filtered.slice(0, displayLimit);

  activeSet.forEach((rec) => {
    const [yearStr, monthStr] = rec.date.split('-');
    const monthIndex = parseInt(monthStr, 10) - 1;
    const key = `${monthNames[monthIndex]} ${yearStr}`;

    if (!grouped[key]) {
      grouped[key] = [];
    }
    grouped[key].push(rec);
  });

  return grouped;
}
