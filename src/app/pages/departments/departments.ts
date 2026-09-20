import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LucideAngularModule } from 'lucide-angular';
import { HeaderService } from '../../core/services/header/header';
import { DepartmentService } from '../../core/services/department/department';
<<<<<<< HEAD
import { DepartmentDTO } from '../../core/services/department/department.dto';
=======
import { DepartmentDTO, DepartmentStatsDTO } from '../../core/services/department/department.dto';
>>>>>>> 35085ccf459ed12f1c4bc8f8ece04afed6db66fa
import { DepartmentTableComponent } from './components/department-table/department-table';
import { DepartmentFormModalComponent } from './components/department-form-modal/department-form-modal';
import { toast } from '@spartan-ng/brain/sonner';

@Component({
  selector: 'app-departments',
  standalone: true,
  imports: [
    CommonModule,
    LucideAngularModule,
    DepartmentTableComponent,
    DepartmentFormModalComponent,
  ],
  templateUrl: './departments.html',
})
export class DepartmentsComponent implements OnInit {
  private departmentService = inject(DepartmentService);
  private headerService = inject(HeaderService);
  private cdr = inject(ChangeDetectorRef);

  departments: DepartmentDTO[] = [];
  totalElements = 0;
  totalPages = 0;
  currentPage = 0;
  pageSize = 5;
  searchQuery = '';
  isLoading = true;

  isModalOpen = false;
  modalMode: 'create' | 'edit' = 'create';
  selectedDepartment: DepartmentDTO | null = null;

<<<<<<< HEAD
=======
  stats: DepartmentStatsDTO | null = null;

>>>>>>> 35085ccf459ed12f1c4bc8f8ece04afed6db66fa
  ngOnInit() {
    this.headerService.setHeader(
      'Hospital Departments',
      'Manage services, availability and status',
    );
    this.loadDepartments();
<<<<<<< HEAD
=======
    this.loadStats();
  }

  loadStats() {
    this.departmentService.getDepartmentStats().subscribe({
      next: (res) => {
        this.stats = res.data;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Error loading department statistics:', err);
      },
    });
>>>>>>> 35085ccf459ed12f1c4bc8f8ece04afed6db66fa
  }

  loadDepartments() {
    this.isLoading = true;
    this.cdr.detectChanges();

    this.departmentService
      .getDepartments(this.currentPage, this.pageSize, this.searchQuery)
      .subscribe({
        next: (res) => {
          this.departments = res.data.items;
          this.totalElements = res.data.totalElements;
          this.totalPages = res.data.totalPages;
          this.isLoading = false;
          this.cdr.detectChanges();
        },
        error: (err) => {
          console.error('Error loading departments:', err);
          toast.error('Failed to load departments.');
          this.isLoading = false;
          this.cdr.detectChanges();
        },
      });
  }

  onSearch() {
    this.currentPage = 0;
    this.loadDepartments();
  }

  changePage(page: number) {
    if (page >= 0 && page < this.totalPages) {
      this.currentPage = page;
      this.loadDepartments();
    }
  }

  openAddModal() {
    this.modalMode = 'create';
    this.selectedDepartment = null;
    this.isModalOpen = true;
    this.cdr.detectChanges();
  }

  openEditModal(dept: DepartmentDTO) {
    this.modalMode = 'edit';
    this.selectedDepartment = dept;
    this.isModalOpen = true;
    this.cdr.detectChanges();
  }

  closeModal() {
    this.isModalOpen = false;
    this.selectedDepartment = null;
    this.cdr.detectChanges();
  }

  handleSaveDepartment(formData: Partial<DepartmentDTO>) {
    this.isLoading = true;
    this.cdr.detectChanges();

    if (this.modalMode === 'create') {
      this.departmentService.createDepartment(formData).subscribe({
        next: () => {
          this.closeModal();
          toast.success('Department created successfully!');
          this.loadDepartments();
<<<<<<< HEAD
=======
          this.loadStats();
>>>>>>> 35085ccf459ed12f1c4bc8f8ece04afed6db66fa
        },
        error: (err) => {
          console.error(err);
          this.isLoading = false;
          toast.error('Failed to create department.');
          this.cdr.detectChanges();
        },
      });
    } else if (this.modalMode === 'edit' && this.selectedDepartment) {
      this.departmentService.updateDepartment(this.selectedDepartment.id, formData).subscribe({
        next: () => {
          this.closeModal();
          toast.success('Department updated successfully!');
          this.loadDepartments();
<<<<<<< HEAD
=======
          this.loadStats();
>>>>>>> 35085ccf459ed12f1c4bc8f8ece04afed6db66fa
        },
        error: (err) => {
          console.error(err);
          this.isLoading = false;
          toast.error('Failed to update department.');
          this.cdr.detectChanges();
        },
      });
    }
  }

  onDeleteDepartment(dept: DepartmentDTO) {
    this.isLoading = true;
    this.cdr.detectChanges();

    this.departmentService.deleteDepartment(dept.id).subscribe({
      next: () => {
        toast.success(`Department "${dept.name}" deleted successfully.`);
        this.loadDepartments();
<<<<<<< HEAD
=======
        this.loadStats();
>>>>>>> 35085ccf459ed12f1c4bc8f8ece04afed6db66fa
      },
      error: (err) => {
        console.error(err);
        this.isLoading = false;
        toast.error('Failed to delete department. Check assigned doctors or services.');
        this.cdr.detectChanges();
      },
    });
  }
}
