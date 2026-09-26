import { ChangeDetectorRef, Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { LucideAngularModule, Search } from 'lucide-angular';
import { HlmInputImports } from '@spartan-ng/helm/input';
import { HlmSkeletonImports } from '@spartan-ng/helm/skeleton';
import { Subject, debounceTime } from 'rxjs';
import { toast } from '@spartan-ng/brain/sonner';
import { HeaderService } from '../../../core/services/header/header';
import { MyPatientsService } from '../../../core/services/my-patients/my-patients';
import { MyPatientDTO } from '../../../core/services/my-patients/my-patients.dto';
import { PatientCardComponent } from './components/patient-card/patient-card';
import { PatientSummaryDialogComponent } from './components/patient-summary-dialog/patient-summary-dialog';

@Component({
  selector: 'app-my-patients',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    LucideAngularModule,
    HlmSkeletonImports,
    ...HlmInputImports,
    PatientCardComponent,
    PatientSummaryDialogComponent,
  ],
  templateUrl: './patients.component.html',
})
export class MyPatientsComponent implements OnInit {
  private patientsService = inject(MyPatientsService);
  private headerService = inject(HeaderService);
  private router = inject(Router);
  private cdr = inject(ChangeDetectorRef);

  private search$ = new Subject<string>();
  private requestId = 0;

  patients: MyPatientDTO[] = [];
  searchQuery = '';
  isLoading = true;

  selectedPatient: MyPatientDTO | null = null;
  isSummaryOpen = false;
  isSummaryLoading = false;

  SearchIcon = Search;

  ngOnInit() {
    this.headerService.setHeader('My Patients', 'Patients under your care');
    this.search$.pipe(debounceTime(300)).subscribe(() => this.loadPatients());
    this.loadPatients();
  }

  loadPatients() {
    const requestId = ++this.requestId;
    this.isLoading = true;
    this.cdr.detectChanges();

    this.patientsService.getMyPatients(this.searchQuery).subscribe({
      next: (patients) => {
        if (requestId !== this.requestId) return;
        this.patients = patients;
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Error loading patients:', err);
        toast.error(err?.error?.message || 'Failed to load patients.');
        this.isLoading = false;
        this.cdr.detectChanges();
      },
    });
  }

  onSearchChange() {
    this.search$.next(this.searchQuery);
  }

  openSummary(patient: MyPatientDTO) {
    this.selectedPatient = patient;
    this.isSummaryOpen = true;
    this.isSummaryLoading = true;
    this.cdr.detectChanges();

    this.patientsService.getSummary(patient).subscribe({
      next: (summary) => {
        if (this.selectedPatient?.id !== patient.id) return;
        this.selectedPatient = summary;
        this.isSummaryLoading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        toast.error(err?.error?.message || 'Failed to load the patient summary.');
        this.isSummaryLoading = false;
        this.isSummaryOpen = false;
        this.cdr.detectChanges();
      },
    });
  }

  closeSummary() {
    this.isSummaryOpen = false;
    this.cdr.detectChanges();
  }

  openRecords(patient: MyPatientDTO) {
    this.isSummaryOpen = false;
    this.cdr.detectChanges();
    this.router.navigate(['/patients', patient.id, 'records']);
  }
}
