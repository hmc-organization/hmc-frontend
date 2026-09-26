import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import {
  LucideAngularModule,
  User,
  Search,
  AlertTriangle,
  Activity,
  Brain,
  Building2,
  X,
  Stethoscope,
  Siren,
  CheckCircle2,
} from 'lucide-angular';
import { HeaderService } from '../../../core/services/header/header';
import { environment } from '../../../../environments/environment.development';

type ConsultationType = 'NORMAL' | 'URGENT' | null;
type PriorityLevel = 'AI_AUTO' | 'MEDIUM' | 'HIGH' | 'CRITICAL';

interface PatientForm {
  cin: string;
  fullName: string;
  dateOfBirth: string;
  phone: string;
  department: string;
  symptoms: string;
  priority: PriorityLevel;
  block: string;
}

@Component({
  selector: 'app-walk-in-registration',
  standalone: true,
  imports: [CommonModule, FormsModule, LucideAngularModule],
  templateUrl: './walk-in-registration.component.html',
})
export class WalkInRegistrationComponent implements OnInit {
  private readonly headerService = inject(HeaderService);

  // Icons
  readonly userIcon = User;
  readonly searchIcon = Search;
  readonly alertIcon = AlertTriangle;
  readonly activityIcon = Activity;
  readonly brainIcon = Brain;
  readonly buildingIcon = Building2;
  readonly closeIcon = X;
  readonly stethoscopeIcon = Stethoscope;
  readonly sirenIcon = Siren;
  readonly checkIcon = CheckCircle2;

  // ==========================================
  // ÉTAT DE LA PAGE
  // ==========================================
  currentConsultationType: ConsultationType = null;

  patient: PatientForm = {
    cin: '',
    fullName: '',
    dateOfBirth: '',
    phone: '',
    department: 'Emergency & Trauma',
    symptoms: '',
    priority: 'AI_AUTO',
    block: '',
  };

  // ==========================================
  // OPTIONS
  // ==========================================
  departments = [
    'Emergency & Trauma',
    'Cardiology',
    'Pediatrics',
    'General Medicine',
    'Orthopedics',
  ];
  blocks = ['Block A - Room 101', 'Block A - Room 102', 'Block B - Room 201', 'Block B - Room 202'];

  priorities: { value: PriorityLevel; label: string; sub: string }[] = [
    { value: 'AI_AUTO', label: 'AI Auto', sub: 'Let AI decide' },
    { value: 'MEDIUM', label: 'Medium', sub: 'Needs attention' },
    { value: 'HIGH', label: 'High', sub: 'Visibly urgent' },
    { value: 'CRITICAL', label: 'Critical', sub: 'Immediate danger' },
  ];

  // ==========================================
  // ÉTAT UI
  // ==========================================
  isLookingUp = false;
  isSubmitting = false;
  loadError = '';
  successMessage = '';
  aiEngineReady = true;

  // Live queue
  queueStats = { waiting: 4, critical: 1, avgWait: '12m' };

  private apiUrl = `${environment.apiUrl}/api`;

  constructor(private http: HttpClient) {}

  // ==========================================
  // ÉTAPE 1 : RECHERCHE PAR CIN
  // ==========================================
  lookupByCin(): void {
    if (!this.patient.cin.trim()) {
      this.loadError = 'Veuillez saisir un CIN.';
      return;
    }

    this.isLookingUp = true;
    this.loadError = '';
    this.successMessage = '';

    this.http.get<any>(`${this.apiUrl}/patients/cin/${this.patient.cin}`).subscribe({
      next: (data) => {
        this.patient.fullName = data.fullName || '';
        this.patient.dateOfBirth = data.dateOfBirth || '';
        this.patient.phone = data.phone || '';
        this.isLookingUp = false;
        this.successMessage = 'Patient existant trouvé et pré-rempli.';
      },
      error: () => {
        this.isLookingUp = false;
        this.successMessage = 'Nouveau patient — veuillez remplir les informations ci-dessous.';
      },
    });
  }

  // ==========================================
  // ÉTAPE 2 : CHOIX TYPE DE CONSULTATION
  // ==========================================
  selectConsultation(type: 'NORMAL' | 'URGENT'): void {
    this.currentConsultationType = type;
    if (type === 'NORMAL') {
      this.patient.priority = 'AI_AUTO'; // reset
    }
    this.loadError = '';
  }

  resetConsultationType(): void {
    this.currentConsultationType = null;
    this.loadError = '';
    this.successMessage = '';
  }

  // ==========================================
  // ÉTAPE 3 : PRIORITÉ (uniquement pour URGENT)
  // ==========================================
  setPriority(value: PriorityLevel): void {
    this.patient.priority = value;
  }

  getPriorityClass(value: PriorityLevel): string {
    switch (value) {
      case 'AI_AUTO':
        return 'border-sky-400 bg-sky-50 text-sky-700 dark:bg-sky-500/10 dark:text-sky-400';
      case 'MEDIUM':
        return 'border-amber-400 bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400';
      case 'HIGH':
        return 'border-orange-400 bg-orange-50 text-orange-700 dark:bg-orange-500/10 dark:text-orange-400';
      case 'CRITICAL':
        return 'border-red-400 bg-red-50 text-red-700 dark:bg-red-500/10 dark:text-red-400';
      default:
        return 'border-slate-300 bg-white text-slate-600';
    }
  }

  // ==========================================
  // ÉTAPE 4 : SOUMISSION
  // ==========================================
  submitRegistration(): void {
    // Validation de base
    if (!this.patient.fullName || !this.patient.phone || !this.patient.symptoms) {
      this.loadError = 'Veuillez remplir le nom, le téléphone et les symptômes.';
      return;
    }

    if (this.currentConsultationType === 'URGENT' && !this.patient.priority) {
      this.loadError = "Veuillez choisir un niveau de priorité pour l'urgence.";
      return;
    }

    this.isSubmitting = true;
    this.loadError = '';

    const payload = {
      ...this.patient,
      consultationType: this.currentConsultationType,
      isUrgent: this.currentConsultationType === 'URGENT',
    };

    this.http.post<any>(`${this.apiUrl}/triage/register`, payload).subscribe({
      next: () => {
        this.isSubmitting = false;
        this.successMessage = `Patient "${this.patient.fullName}" enregistré avec succès !`;
        setTimeout(() => this.resetForm(), 2000);
        this.loadQueueStats();
      },
      error: (err) => {
        this.isSubmitting = false;
        this.loadError = "Échec de l'enregistrement. Veuillez réessayer.";
        console.error(err);
      },
    });
  }

  // ==========================================
  // RESET
  // ==========================================
  resetForm(): void {
    this.patient = {
      cin: '',
      fullName: '',
      dateOfBirth: '',
      phone: '',
      department: 'Emergency & Trauma',
      symptoms: '',
      priority: 'AI_AUTO',
      block: '',
    };
    this.currentConsultationType = null;
    this.successMessage = '';
    this.loadError = '';
  }

  // ==========================================
  // STATS
  // ==========================================
  loadQueueStats(): void {
    this.http.get<any>(`${this.apiUrl}/triage/queue/stats`).subscribe({
      next: (data) => (this.queueStats = data),
      error: () => console.warn('Stats unavailable'),
    });
  }
  ngOnInit(): void {
    this.headerService.setHeader('Walk-in Registration', 'Register arriving patients & run triage');
  }
}
