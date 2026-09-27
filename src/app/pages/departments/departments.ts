import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { LucideAngularModule, Building2, DoorClosed, Search, Plus } from 'lucide-angular';
import { HeaderService } from '../../core/services/header/header';
import { DepartmentService } from '../../core/services/department/department';
import { DepartmentDTO, DepartmentStatsDTO } from '../../core/services/department/department.dto';
import { DepartmentTableComponent } from './components/department-table/department-table';
import { DepartmentFormModalComponent } from './components/department-form-modal/department-form-modal';
import { DepartmentPageSkeletonComponent } from './components/department-page-skeleton/department-page-skeleton';
import { toast } from '@spartan-ng/brain/sonner';
import { forkJoin } from 'rxjs';

@Component({
  selector: 'app-departments',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    LucideAngularModule,
    DepartmentTableComponent,
    DepartmentFormModalComponent,
    DepartmentPageSkeletonComponent,
  ],
  templateUrl: './departments.html',
})
export class DepartmentsComponent implements OnInit {
  private departmentService = inject(DepartmentService);
  private headerService = inject(HeaderService);
  private cdr = inject(ChangeDetectorRef);

  BuildingIcon = Building2;
  ManagedRoomIcon = DoorClosed;
  SearchIcon = Search;
  PlusIcon = Plus;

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

  stats: DepartmentStatsDTO | null = null;

  ngOnInit() {
    this.headerService.setHeader(
      'Hospital Departments',
      'Manage services, availability and status',
    );
    this.loadPageData();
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
  }

  loadDepartments() {
    this.loadPageData();
  }

  loadPageData() {
    this.isLoading = true;
    this.cdr.detectChanges();

    forkJoin({
      departments: this.departmentService.getDepartments(
        this.currentPage,
        this.pageSize,
        this.searchQuery,
      ),
      stats: this.departmentService.getDepartmentStats(),
    }).subscribe({
      next: ({ departments, stats }) => {
        this.departments = departments.data.items;
        this.totalElements = departments.data.totalElements;
        this.totalPages = departments.data.totalPages;
        this.stats = stats.data;
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Error loading departments page:', err);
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
          this.loadPageData();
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
          this.loadPageData();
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
        this.loadPageData();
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
