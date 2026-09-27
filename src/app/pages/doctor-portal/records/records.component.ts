import { ChangeDetectorRef, Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { LucideAngularModule, ArrowLeft } from 'lucide-angular';
import { HlmSkeletonImports } from '@spartan-ng/helm/skeleton';
import { toast } from '@spartan-ng/brain/sonner';
import { HeaderService } from '../../../core/services/header/header';
import { AgendaAlertsComponent } from '../agenda/components/agenda-alerts/agenda-alerts';
import { ConsultationService } from '../../../core/services/consultation/consultation';
import { RecordsService } from '../../../core/services/records/records';
import { PatientRecordsDTO, RecordDocumentDTO } from '../../../core/services/records/records.dto';
import { getPatientInitials } from '../../../core/services/my-patients/my-patients.dto';
import { VitalsCardComponent } from './components/vitals-card/vitals-card';
import { AllergiesCardComponent } from './components/allergies-card/allergies-card';
import { ConsultationsCardComponent } from './components/consultations-card/consultations-card';
import { DocumentsCardComponent } from './components/documents-card/documents-card';

@Component({
  selector: 'app-patient-records',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    LucideAngularModule,
    HlmSkeletonImports,
    AgendaAlertsComponent,
    VitalsCardComponent,
    AllergiesCardComponent,
    ConsultationsCardComponent,
    DocumentsCardComponent,
  ],
  templateUrl: './records.component.html',
})
export class PatientRecordsComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private recordsService = inject(RecordsService);
  private consultationService = inject(ConsultationService);
  private headerService = inject(HeaderService);
  private cdr = inject(ChangeDetectorRef);

  private patientId = 0;

  records: PatientRecordsDTO | null = null;
  isLoading = true;
  isUploading = false;

  BackIcon = ArrowLeft;

  get initials(): string {
    return this.records ? getPatientInitials(this.records.patient.name) : '';
  }

  ngOnInit() {
    this.patientId = Number(this.route.snapshot.paramMap.get('id'));
    this.headerService.setHeader('Medical Records', 'Vitals, allergies, consultations & documents');
    this.loadRecords();
  }

  loadRecords() {
    this.isLoading = true;
    this.cdr.detectChanges();

    this.recordsService.getRecords(this.patientId).subscribe({
      next: (records) => {
        this.records = records;
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Error loading records:', err);
        toast.error(err?.error?.message || 'Failed to load the medical records.');
        this.router.navigate(['/patients']);
      },
    });
  }

  uploadDocument(file: File) {
    this.isUploading = true;
    this.cdr.detectChanges();

    this.recordsService.uploadDocument(this.patientId, file).subscribe({
      next: (document) => {
        if (this.records) {
          this.records = { ...this.records, documents: [document, ...this.records.documents] };
        }
        this.isUploading = false;
        toast.success(`"${document.name}" uploaded.`);
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.isUploading = false;
        toast.error(err?.error?.message || 'Failed to upload the document.');
        this.cdr.detectChanges();
      },
    });
  }

  openDocument(document: RecordDocumentDTO) {
    if (!document.url) {
      toast.info(`"${document.name}" isn't available to open yet.`);
      return;
    }

    window.open(document.url, '_blank', 'noopener');
  }

  downloadDocument(document: RecordDocumentDTO) {
    if (!document.url) {
      toast.info(`"${document.name}" isn't available for download yet.`);
      return;
    }

    this.consultationService
      .downloadFile(document.url, document.name)
      .catch(() => toast.error(`Failed to download "${document.name}".`));
  }
}
