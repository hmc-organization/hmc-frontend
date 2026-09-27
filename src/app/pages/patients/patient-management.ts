import { ChangeDetectorRef, Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { toast } from '@spartan-ng/brain/sonner';
import { HeaderService } from '../../core/services/header/header';
import { PatientRegistrationRequest, PatientService } from '../../core/services/patient/patient';
import { UserDTO } from '../../core/services/user/user.dto';
import { PatientTableComponent } from './components/patient-table/patient-table';
import { PatientFormModalComponent } from './components/patient-form-modal/patient-form-modal';
import { LucideAngularModule, Search, Plus, Users } from 'lucide-angular';

@Component({
  selector: 'app-patient-management',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    PatientTableComponent,
    PatientFormModalComponent,
    LucideAngularModule,
  ],
  templateUrl: './patient-management.html',
})
export class PatientManagementComponent implements OnInit {
  private patientService = inject(PatientService);
  private headerService = inject(HeaderService);
  private cdr = inject(ChangeDetectorRef);

  SearchIcon = Search;
  PlusIcon = Plus;
  UsersIcon = Users;

  patients: UserDTO[] = [];
  searchQuery = '';
  currentPage = 0;
  pageSize = 8;
  totalPages = 0;
  totalElements = 0;
  isLoading = false;
  isSaving = false;
  isModalOpen = false;
  modalMode: 'create' | 'show' | 'edit' = 'create';
  selectedPatient: UserDTO | null = null;

  ngOnInit() {
    this.headerService.setHeader(
      'Patient Management',
      'Register and manage patients arriving at the hospital',
    );
    this.loadPatients();
  }

  loadPatients() {
    this.isLoading = true;
    this.patientService
      .getPatients(this.currentPage, this.pageSize, this.searchQuery.trim())
      .subscribe({
        next: (response) => {
          const data = response.data;
          this.patients = data.items;
          this.totalElements = data.totalElements;
          this.totalPages = data.totalPages;
          this.isLoading = false;
          this.cdr.markForCheck();
        },
        error: () => {
          this.isLoading = false;
          toast.error('Failed to load patients.');
          this.cdr.markForCheck();
        },
      });
  }

  onSearch() {
    this.currentPage = 0;
    this.loadPatients();
  }

  changePage(page: number) {
    if (page >= 0 && page < this.totalPages) {
      this.currentPage = page;
      this.loadPatients();
    }
  }

  openCreateModal() {
    this.modalMode = 'create';
    this.selectedPatient = null;
    this.isModalOpen = true;
  }
  openShowModal(patient: UserDTO) {
    this.modalMode = 'show';
    this.selectedPatient = patient;
    this.isModalOpen = true;
  }
  openEditModal(patient: UserDTO) {
    this.modalMode = 'edit';
    this.selectedPatient = patient;
    this.isModalOpen = true;
  }
  closeModal() {
    if (!this.isSaving) {
      this.isModalOpen = false;
      this.selectedPatient = null;
    }
  }

  submitPatient(patient: PatientRegistrationRequest) {
    this.isSaving = true;
    const request =
      this.modalMode === 'edit' && this.selectedPatient
        ? this.patientService.updatePatient(this.selectedPatient.id, patient)
        : this.patientService.createPatient(patient);

    request.subscribe({
      next: () => {
        this.isSaving = false;
        this.isModalOpen = false;
        toast.success(
          this.modalMode === 'edit'
            ? 'Patient updated successfully.'
            : 'Patient registered successfully.',
        );
        this.selectedPatient = null;
        this.loadPatients();
      },
      error: (error) => {
        this.isSaving = false;
        toast.error(error.error?.message || 'Could not register patient.');
        this.cdr.markForCheck();
      },
    });
  }
}
