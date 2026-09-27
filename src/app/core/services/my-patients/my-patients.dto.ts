import { AllergyDTO, VitalsDTO } from '../consultation/consultation.dto';

export interface MyPatientDTO {
  id: number;
  name: string;
  cin: string;
  gender: string;
  age: number;
  dateOfBirth: string;
  lastVisitDate: string | null;
  lastReason: string | null;
  vitals: VitalsDTO | null;
  allergies: AllergyDTO[];
  clinicalNote: string | null;
}

export function getPatientInitials(name: string): string {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join('');
}

export function formatLastSeen(isoDate: string | null): string | null {
  if (!isoDate) return null;

  const start = new Date(new Date().toDateString()).getTime();
  const visit = new Date(`${isoDate}T00:00:00`).getTime();
  const days = Math.max(0, Math.round((start - visit) / 86400000));

  if (days === 0) return 'Today';
  if (days === 1) return 'Yesterday';
  if (days < 7) return `${days} days ago`;
  if (days < 30) {
    const weeks = Math.floor(days / 7);
    return `${weeks} week${weeks > 1 ? 's' : ''} ago`;
  }
  return `${days} days ago`;
}

export function calculateBmi(weight: number | null, height: number | null): string {
  if (!weight || !height) return '—';
  return (weight / Math.pow(height / 100, 2)).toFixed(1);
}
