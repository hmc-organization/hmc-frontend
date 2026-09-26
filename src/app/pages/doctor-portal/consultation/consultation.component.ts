import { ChangeDetectorRef, Component, OnDestroy, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { toast } from '@spartan-ng/brain/sonner';
import { HeaderService } from '../../../core/services/header/header';
import { AuthService } from '../../../core/services/auth/auth';
import { ConsultationService } from '../../../core/services/consultation/consultation';
import { AgendaService } from '../../../core/services/agenda/agenda';
import {
  AllergyDTO,
  ConsultationDocumentDTO,
  ConsultationSessionDTO,
  PrescriptionFormValue,
  VitalsDTO,
} from '../../../core/services/consultation/consultation.dto';
import { AgendaAlertsComponent } from '../agenda/components/agenda-alerts/agenda-alerts';
import { ConsultationHeaderComponent } from './components/consultation-header/consultation-header';
import { PatientPanelComponent } from './components/patient-panel/patient-panel';
import { ClinicalNotesComponent } from './components/clinical-notes/clinical-notes';
import { EndConsultationDialogComponent } from './components/end-consultation-dialog/end-consultation-dialog';
import { FollowUpDialogComponent } from './components/follow-up-dialog/follow-up-dialog';
import { AddAllergyDialogComponent } from './components/add-allergy-dialog/add-allergy-dialog';
import { PrescriptionDialogComponent } from './components/prescription-dialog/prescription-dialog';

@Component({
  selector: 'app-consultation',
  standalone: true,
  imports: [
    CommonModule,
    AgendaAlertsComponent,
    ConsultationHeaderComponent,
    PatientPanelComponent,
    ClinicalNotesComponent,
    EndConsultationDialogComponent,
    FollowUpDialogComponent,
    AddAllergyDialogComponent,
    PrescriptionDialogComponent,
  ],
  templateUrl: './consultation.component.html',
})
export class ConsultationComponent implements OnInit, OnDestroy {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private consultationService = inject(ConsultationService);
  private agendaService = inject(AgendaService);
  private authService = inject(AuthService);
  private headerService = inject(HeaderService);
  private cdr = inject(ChangeDetectorRef);

  appointmentId = 0;
  private timerId: ReturnType<typeof setInterval> | null = null;

  session: ConsultationSessionDTO | null = null;
  doctorId: number | null = null;

  notes = '';
  notesSavedAt: string | null = null;
  notesDirty = false;
  vitalsDirty = false;

  isLoading = true;
  isSavingNotes = false;
  isSavingVitals = false;
  isSavingAllergy = false;
  isSavingPrescription = false;
  isUploading = false;
  isEnding = false;

  isEndDialogOpen = false;
  isFollowUpOpen = false;
  isAllergyOpen = false;
  isPrescriptionOpen = false;

  elapsed = '00:00';

  get hasUnsavedChanges(): boolean {
    return this.notesDirty || this.vitalsDirty;
  }

  ngOnInit() {
    this.appointmentId = Number(this.route.snapshot.paramMap.get('id'));
    this.doctorId = this.authService.getCurrentUser()?.id ?? null;
    this.headerService.setHeader('Workspace', 'Loading consultation...');

    this.loadSession();
  }

  ngOnDestroy() {
    this.stopTimer();
  }

  loadSession() {
    this.isLoading = true;
    this.cdr.detectChanges();

    this.consultationService.getSession(this.appointmentId).subscribe({
      next: (session) => {
        this.session = session;
        this.notes = session.notes;
        this.notesSavedAt = this.currentTime();
        this.isLoading = false;
        this.headerService.setHeader('Workspace', `Consultation with ${session.patient.name}`);
        this.startTimer(session.startedAt);
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Error loading consultation:', err);
        toast.error(err?.error?.message || 'Failed to load the consultation.');
        this.isLoading = false;
        this.cdr.detectChanges();
      },
    });
  }

  // Derived from the server's startedAt so a reload or resume keeps the real elapsed time.
  private startTimer(startedAt: string | null) {
    this.stopTimer();
    const parsed = startedAt ? new Date(startedAt).getTime() : NaN;
    const start = isNaN(parsed) ? Date.now() : parsed;

    const tick = () => {
      const elapsedSeconds = Math.max(0, Math.floor((Date.now() - start) / 1000));
      const minutes = String(Math.floor(elapsedSeconds / 60)).padStart(2, '0');
      const seconds = String(elapsedSeconds % 60).padStart(2, '0');
      this.elapsed = `${minutes}:${seconds}`;
      this.cdr.detectChanges();
    };

    tick();
    this.timerId = setInterval(tick, 1000);
  }

  private stopTimer() {
    if (this.timerId) {
      clearInterval(this.timerId);
      this.timerId = null;
    }
  }

  private currentTime(): string {
    const now = new Date();
    return `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
  }

  onNotesChange(value: string) {
    this.notes = value;
    this.notesDirty = true;
  }

  saveNotes() {
    this.isSavingNotes = true;
    this.consultationService.saveNotes(this.appointmentId, this.notes).subscribe({
      next: () => {
        this.notesDirty = false;
        this.notesSavedAt = this.currentTime();
        this.isSavingNotes = false;
        toast.success('Notes saved.');
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.isSavingNotes = false;
        toast.error(err?.error?.message || 'Failed to save notes.');
        this.cdr.detectChanges();
      },
    });
  }

  saveVitals(vitals: VitalsDTO) {
    this.isSavingVitals = true;
    this.consultationService.saveVitals(this.appointmentId, vitals).subscribe({
      next: () => {
        this.vitalsDirty = false;
        this.isSavingVitals = false;
        toast.success('Vitals saved.');
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.isSavingVitals = false;
        toast.error(err?.error?.message || 'Failed to save vitals.');
        this.cdr.detectChanges();
      },
    });
  }

  addAllergy(allergy: AllergyDTO) {
    this.isSavingAllergy = true;
    this.consultationService.addAllergy(this.appointmentId, allergy).subscribe({
      next: (saved) => {
        if (this.session) {
          this.session = { ...this.session, allergies: [...this.session.allergies, saved] };
        }
        this.isSavingAllergy = false;
        this.isAllergyOpen = false;
        toast.success(`Allergy "${saved.name}" added.`);
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.isSavingAllergy = false;
        toast.error(err?.error?.message || 'Failed to add allergy.');
        this.cdr.detectChanges();
      },
    });
  }

  confirmEnd() {
    this.isEnding = true;
    this.agendaService.completeConsultation(this.appointmentId).subscribe({
      next: () => {
        this.stopTimer();
        toast.success('Consultation ended and marked as Done.');
        this.router.navigate(['/appointments']);
      },
      error: (err) => {
        this.isEnding = false;
        toast.error(err?.error?.message || 'Failed to end the consultation.');
        this.cdr.detectChanges();
      },
    });
  }

  issuePrescription(prescription: PrescriptionFormValue) {
    if (!this.session) return;

    this.isSavingPrescription = true;
    this.consultationService
      .issuePrescription({ ...prescription, patientId: this.session.patient.id })
      .subscribe({
      next: () => {
        this.isSavingPrescription = false;
        this.isPrescriptionOpen = false;
        toast.success(`Prescription for ${prescription.medication} issued.`);
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.isSavingPrescription = false;
        toast.error(err?.error?.message || 'Failed to issue the prescription.');
        this.cdr.detectChanges();
      },
    });
  }

  insertDocument(file: File) {
    if (!this.session) return;

    this.isUploading = true;
    this.cdr.detectChanges();

    this.consultationService.uploadDocument(this.session.patient.id, file).subscribe({
      next: (document) => {
        if (this.session) {
          this.session = { ...this.session, documents: [document, ...this.session.documents] };
        }
        this.isUploading = false;
        toast.success(`"${document.name}" inserted.`);
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.isUploading = false;
        toast.error(err?.error?.message || 'Failed to insert the document.');
        this.cdr.detectChanges();
      },
    });
  }

  downloadDocument(document: ConsultationDocumentDTO) {
    if (!document.url) {
      toast.info(`"${document.name}" isn't available for download yet.`);
      return;
    }

    this.consultationService
      .downloadFile(document.url, document.name)
      .catch(() => toast.error(`Failed to download "${document.name}".`));
  }

  openDocument(document: ConsultationDocumentDTO) {
    if (!document.url) {
      toast.info(`"${document.name}" isn't available to open yet.`);
      return;
    }

    window.open(document.url, '_blank', 'noopener');
  }
}
