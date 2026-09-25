import { Component, inject, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { finalize } from 'rxjs/operators';
import { toast } from '@spartan-ng/brain/sonner';

import {
  LucideAngularModule,
  Pill,
  FileText,
  Calendar,
  User,
  Download,
  Eye,
  LoaderCircle,
  Search,
  Funnel,
  CircleCheck,
  Clock,
  CircleAlert,
} from 'lucide-angular';

import { PrescriptionsSkeletonComponent } from './components/prescriptions-skeleton/prescriptions-skeleton';

import { HeaderService } from '../../../core/services/header/header';
import { AuthService } from '../../../core/services/auth/auth';
import { PrescriptionService } from '../../../core/services/prescription/prescription.service';
import {
  PrescriptionDTO,
  SuccessResponse,
} from '../../../core/services/prescription/prescription.dto';

interface Prescription {
  id: number;
  reference: string;
  medication: string;
  dosage: string;
  frequency: string;
  duration: string;
  doctor: string;
  doctorSpecialty: string;
  date: string;
  status: 'active' | 'completed' | 'expired';
  notes?: string;
}

@Component({
  selector: 'app-prescriptions',
  standalone: true,
  imports: [CommonModule, FormsModule, LucideAngularModule, PrescriptionsSkeletonComponent],
  templateUrl: './prescriptions.component.html',
})
export class PrescriptionsComponent implements OnInit {
  public authService = inject(AuthService);
  private headerService = inject(HeaderService);
  private cdr = inject(ChangeDetectorRef);
  private prescriptionService = inject(PrescriptionService);

  readonly pillIcon = Pill;
  readonly fileIcon = FileText;
  readonly calendarIcon = Calendar;
  readonly userIcon = User;
  readonly downloadIcon = Download;
  readonly eyeIcon = Eye;
  readonly loaderIcon = LoaderCircle;
  readonly searchIcon = Search;
  readonly filterIcon = Funnel;
  readonly checkIcon = CircleCheck;
  readonly clockIcon = Clock;
  readonly alertIcon = CircleAlert;

  prescriptions: Prescription[] = [];
  filteredPrescriptions: Prescription[] = [];
  isLoading = false;
  error: string | null = null;

  searchTerm = '';
  activeFilter: 'all' | 'active' | 'completed' | 'expired' = 'all';

  selectedPrescription: Prescription | null = null;
  showDetailsModal = false;

  downloadingIds = new Set<number>();

  ngOnInit(): void {
    this.headerService.setHeader('Prescriptions', 'View and manage your medical prescriptions');
    this.loadPrescriptions();
  }

  loadPrescriptions(): void {
    this.isLoading = true;
    this.error = null;
    this.cdr.detectChanges();

    this.prescriptionService
      .getMyPrescriptions()
      .pipe(
        finalize(() => {
          this.isLoading = false;
          this.cdr.detectChanges();
        }),
      )
      .subscribe({
        next: (response: SuccessResponse<PrescriptionDTO[]>) => {
          const data = response.data || [];

          this.prescriptions = data.map((dto) => {
            let mappedStatus: 'active' | 'completed' | 'expired' = 'active';
            if (dto.status === 'EXPIRED' || dto.status === 'CANCELLED') {
              mappedStatus = 'expired';
            } else if (dto.status === 'COMPLETED') {
              mappedStatus = 'completed';
            }

            return {
              id: dto.id,
              reference: `RX-${dto.id.toString().padStart(4, '0')}`,
              medication: dto.medication || 'Unknown Medication',
              dosage: dto.dosage || 'N/A',
              frequency: 'As prescribed', // ✅ TRANSLATED TO ENGLISH
              duration: dto.duration || 'N/A',
              doctor: dto.prescribedBy || 'Unknown Doctor',
              doctorSpecialty: dto.prescribedByGrade || 'General Practitioner', // ✅ TRANSLATED TO ENGLISH
              date: dto.createdAt
                ? new Date(dto.createdAt).toLocaleDateString('en-US', {
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric',
                  })
                : 'N/A',
              status: mappedStatus,
              notes: dto.instructions,
            };
          });

          this.applyFilters();
        },
        error: (err) => {
          if (err.status === 0) {
            this.error = 'Cannot connect to the server. Please verify the backend is running.';
          } else if (err.status === 404) {
            this.error = 'Error 404: API endpoint not found. Please check your proxy settings.';
          } else if (err.status === 401 || err.status === 403) {
            this.error = 'Authentication error. Please log in again.';
          } else {
            this.error = `Error ${err.status}: ${err.message || 'An unknown server error occurred.'}`;
          }

          toast.error(this.error);
        },
      });
  }

  setFilter(filter: 'all' | 'active' | 'completed' | 'expired'): void {
    this.activeFilter = filter;
    this.applyFilters();
    this.cdr.detectChanges();
  }

  onSearchChange(): void {
    this.applyFilters();
    this.cdr.detectChanges();
  }

  private applyFilters(): void {
    let result = [...this.prescriptions];
    if (this.activeFilter !== 'all') {
      result = result.filter((rx) => rx.status === this.activeFilter);
    }
    const term = this.searchTerm.trim().toLowerCase();
    if (term) {
      result = result.filter(
        (rx) =>
          rx.medication.toLowerCase().includes(term) ||
          rx.reference.toLowerCase().includes(term) ||
          rx.doctor.toLowerCase().includes(term) ||
          rx.doctorSpecialty.toLowerCase().includes(term),
      );
    }
    this.filteredPrescriptions = result;
  }

  clearSearch(): void {
    this.searchTerm = '';
    this.applyFilters();
    this.cdr.detectChanges();
  }

  viewDetails(prescription: Prescription): void {
    this.selectedPrescription = prescription;
    this.showDetailsModal = true;
    this.cdr.detectChanges();
  }

  closeDetailsModal(): void {
    this.showDetailsModal = false;
    this.selectedPrescription = null;
    this.cdr.detectChanges();
  }

  downloadPDF(prescription: Prescription): void {
    if (this.downloadingIds.has(prescription.id)) return;

    this.downloadingIds.add(prescription.id);
    this.cdr.detectChanges();

    this.prescriptionService
      .downloadPrescriptionPdf(prescription.id)
      .pipe(
        finalize(() => {
          this.downloadingIds.delete(prescription.id);
          this.cdr.detectChanges();
        }),
      )
      .subscribe({
        next: (blob: Blob) => {
          const url = window.URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = `Prescription_${prescription.reference}.pdf`;
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
          window.URL.revokeObjectURL(url);

          toast.success('PDF downloaded successfully');
        },
        error: (err) => {
          console.error('❌ Download error:', err);
          toast.error('Unable to download the PDF. Please try again later.');
        },
      });
  }

  getStatusClasses(status: string): string {
    switch (status) {
      case 'active':
        return `bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800`;
      case 'completed':
        return `bg-sky-50 dark:bg-sky-500/10 text-sky-600 dark:text-sky-400 border-sky-200 dark:border-sky-800`;
      case 'expired':
        return `bg-red-50 dark:bg-red-500/10 text-red-600 dark:text-red-400 border-red-200 dark:border-red-800`;
      default:
        return `bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-700`;
    }
  }

  getStatusLabel(status: string): string {
    switch (status) {
      case 'active':
        return 'Active';
      case 'completed':
        return 'Completed';
      case 'expired':
        return 'Expired';
      default:
        return status;
    }
  }

  getStatusIcon(status: string) {
    switch (status) {
      case 'active':
        return this.checkIcon;
      case 'completed':
        return this.clockIcon;
      case 'expired':
        return this.alertIcon;
      default:
        return this.pillIcon;
    }
  }
}
