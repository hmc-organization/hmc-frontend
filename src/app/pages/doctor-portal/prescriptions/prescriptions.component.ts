import { ChangeDetectorRef, Component, OnDestroy, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { toast } from '@spartan-ng/brain/sonner';
import { HeaderService } from '../../../core/services/header/header';
import { PrescriptionsService } from '../../../core/services/prescriptions/prescriptions';
import { PrescriptionHistoryDTO } from '../../../core/services/prescriptions/prescriptions.dto';
import { AgendaAlertsComponent } from '../agenda/components/agenda-alerts/agenda-alerts';
import { PrescriptionTableComponent } from './components/prescription-table/prescription-table';

@Component({
  selector: 'app-prescriptions',
  standalone: true,
  imports: [CommonModule, AgendaAlertsComponent, PrescriptionTableComponent],
  templateUrl: './prescriptions.component.html',
})
export class PrescriptionsComponent implements OnInit, OnDestroy {
  private prescriptionsService = inject(PrescriptionsService);
  private headerService = inject(HeaderService);
  private cdr = inject(ChangeDetectorRef);

  private searchTimer: ReturnType<typeof setTimeout> | null = null;
  private requestId = 0;

  private allPrescriptions: PrescriptionHistoryDTO[] = [];

  prescriptions: PrescriptionHistoryDTO[] = [];

  totalElements = 0;
  totalPages = 1;
  currentPage = 0;
  readonly pageSize = 5;
  searchQuery = '';

  isLoading = true;

  ngOnInit() {
    this.headerService.setHeader('Prescriptions', 'Issued prescriptions history');
    this.loadPrescriptions();
  }

  ngOnDestroy() {
    if (this.searchTimer) clearTimeout(this.searchTimer);
  }

  loadPrescriptions() {
    const requestId = ++this.requestId;
    this.isLoading = true;
    this.cdr.detectChanges();

    this.prescriptionsService.getPrescriptions(this.searchQuery).subscribe({
      next: (items) => {
        if (requestId !== this.requestId) return;

        this.allPrescriptions = items;
        this.totalElements = items.length;
        this.totalPages = Math.max(1, Math.ceil(items.length / this.pageSize));
        this.currentPage = Math.min(this.currentPage, this.totalPages - 1);
        this.applyPage();
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Error loading prescriptions:', err);
        toast.error(err?.error?.message || 'Failed to load prescriptions.');
        this.isLoading = false;
        this.cdr.detectChanges();
      },
    });
  }

  private applyPage() {
    const start = this.currentPage * this.pageSize;
    this.prescriptions = this.allPrescriptions.slice(start, start + this.pageSize);
  }

  onSearchChange(query: string) {
    this.searchQuery = query;
    this.currentPage = 0;

    if (this.searchTimer) clearTimeout(this.searchTimer);
    this.searchTimer = setTimeout(() => this.loadPrescriptions(), 300);
  }

  changePage(page: number) {
    this.currentPage = page;
    this.applyPage();
    this.cdr.detectChanges();
  }

  downloadPrescription(prescription: PrescriptionHistoryDTO) {
    this.prescriptionsService.getPrescriptionPdf(prescription.id).subscribe({
      next: (blob) => {
        const url = URL.createObjectURL(blob);
        const link = window.document.createElement('a');
        link.href = url;
        link.download = `prescription-${prescription.medication}-${prescription.patientName}.pdf`
          .replace(/\s+/g, '-')
          .toLowerCase();
        link.click();
        URL.revokeObjectURL(url);
      },
      error: (err) => {
        console.error('Error downloading prescription:', err);
        toast.error('Failed to download the prescription PDF.');
      },
    });
  }
}
