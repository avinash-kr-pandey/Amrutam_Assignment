export interface Doctor {
  id: string;
  name: string;
  specialization: string;
  experience: number; // in years
  rating: number;
  consultationFee: number;
  avatar: string;
  languages: string[];
  availability: string[]; // ['Monday', 'Tuesday', ...]
  mode: 'Online' | 'In-Clinic' | 'Both';
  location: string;
  bio: string;
}

const SPECIALIZATIONS = [
  'Kayachikitsa (General Medicine)',
  'Panchakarma (Detoxification)',
  'Shalya Tantra (Ayurvedic Surgery)',
  'Prasuti Tantra (Gynaecology & Obstetrics)',
  'Kaumarbhritya (Pediatrics)',
  'Shalakya Tantra (Ophthalmology & ENT)',
  'Rasayana & Vajikarana (Rejuvenation)',
  'Nadi Pariksha (Pulse Diagnosis)',
];

const DOCTOR_NAMES = [
  'Sharma', 'Patel', 'Iyer', 'Nair', 'Joshi', 'Mehta', 'Singh', 'Rao',
  'Gupta', 'Verma', 'Mishra', 'Choudhury', 'Reddy', 'Pillai', 'Bhat', 'Deshmukh',
];

const FIRST_NAMES = [
  'Aarav', 'Ananya', 'Aditya', 'Devika', 'Vikram', 'Priyanka', 'Rajesh', 'Sangeeta',
  'Amit', 'Sunita', 'Sanjay', 'Meenakshi', 'Rohan', 'Kavita', 'Hari', 'Lakshmi',
];

const LANGUAGES = [
  ['Hindi', 'English'],
  ['English', 'Malayalam'],
  ['Hindi', 'Sanskrit', 'English'],
  ['Tamil', 'English'],
  ['Telugu', 'English'],
  ['Marathi', 'Hindi', 'English'],
  ['Kannada', 'English'],
];

const LOCATIONS = ['Haridwar', 'Kerala', 'Rishikesh', 'Mumbai', 'Delhi', 'Bangalore', 'Pune'];

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

export function generateDoctor(idNum: number): Doctor {
  const specIndex = idNum % SPECIALIZATIONS.length;
  const firstNameIndex = (idNum * 3) % FIRST_NAMES.length;
  const lastNameIndex = (idNum * 7) % DOCTOR_NAMES.length;
  const exp = 3 + (idNum % 32); // 3 to 34 years
  const rating = parseFloat((4.0 + ((idNum * 13) % 11) / 10).toFixed(1)); // 4.0 to 5.0
  const fee = 300 + (idNum % 25) * 50; // 300 to 1500 INR
  const langIndex = idNum % LANGUAGES.length;
  const locationIndex = idNum % LOCATIONS.length;
  
  // availability
  const avCount = 3 + (idNum % 4); // 3 to 6 days
  const availability: string[] = [];
  for (let i = 0; i < avCount; i++) {
    const day = DAYS[(idNum + i * 2) % DAYS.length];
    if (!availability.includes(day)) {
      availability.push(day);
    }
  }
  
  const modeVal: 'Online' | 'In-Clinic' | 'Both' = 
    idNum % 3 === 0 ? 'Online' : idNum % 3 === 1 ? 'In-Clinic' : 'Both';

  const name = `Dr. ${FIRST_NAMES[firstNameIndex]} ${DOCTOR_NAMES[lastNameIndex]}`;

  return {
    id: `doc-${idNum}`,
    name,
    specialization: SPECIALIZATIONS[specIndex],
    experience: exp,
    rating,
    consultationFee: fee,
    avatar: '', // Fallback to placeholder/initials in Avatar component
    languages: LANGUAGES[langIndex],
    availability,
    mode: modeVal,
    location: LOCATIONS[locationIndex],
    bio: `A dedicated expert in ${SPECIALIZATIONS[specIndex]} with over ${exp} years of clinical experience, helping patients achieve holistic health through traditional Ayurvedic principles and personalized care.`,
  };
}

export function getDoctorsList(
  page: number,
  limit: number,
  search: string,
  filters: {
    specialization?: string;
    minExperience?: number;
    minRating?: number;
    maxFee?: number;
    mode?: 'Online' | 'In-Clinic' | 'Both';
  }
): { doctors: Doctor[]; total: number } {
  // To simulate 5000 doctors efficiently without loading all into memory:
  // We can scan or stream. However, scanning 5000 items is extremely fast in JS (under 1ms).
  // So we generate them in memory on demand to filter them.
  const all: Doctor[] = [];
  for (let i = 1; i <= 5000; i++) {
    all.push(generateDoctor(i));
  }

  let filtered = all;

  if (search) {
    const s = search.toLowerCase();
    filtered = filtered.filter(
      (d) => d.name.toLowerCase().includes(s) || d.specialization.toLowerCase().includes(s)
    );
  }

  if (filters.specialization) {
    filtered = filtered.filter((d) => d.specialization === filters.specialization);
  }

  if (filters.minExperience) {
    filtered = filtered.filter((d) => d.experience >= (filters.minExperience || 0));
  }

  if (filters.minRating) {
    filtered = filtered.filter((d) => d.rating >= (filters.minRating || 0));
  }

  if (filters.maxFee) {
    filtered = filtered.filter((d) => d.consultationFee <= (filters.maxFee || 99999));
  }

  if (filters.mode) {
    filtered = filtered.filter((d) => d.mode === filters.mode || d.mode === 'Both');
  }

  const start = (page - 1) * limit;
  const paginated = filtered.slice(start, start + limit);

  return {
    doctors: paginated,
    total: filtered.length,
  };
}
