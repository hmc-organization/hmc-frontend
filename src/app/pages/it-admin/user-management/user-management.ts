import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LucideAngularModule } from 'lucide-angular';
import { UserDTO, UserService } from '../../../core/services/user/user';
import { HeaderService } from '../../../core/services/header/header';
import { UserFormModalComponent } from './components/user-form-modal/user-form-modal';
import { UserTableComponent } from './components/user-table/user-table';

@Component({
  selector: 'app-user-management',
  standalone: true,
  imports: [CommonModule, LucideAngularModule, UserFormModalComponent, UserTableComponent],
  templateUrl: './user-management.html',
})
export class UserManagementComponent implements OnInit {
  private userService = inject(UserService);
  private headerService = inject(HeaderService);
  private cdr = inject(ChangeDetectorRef);

  users: UserDTO[] = [];
  totalElements = 0;
  totalPages = 0;
  currentPage = 0;
  pageSize = 5;
  searchQuery = '';
  selectedRole = 'ALL';
  isLoading = true;

  // Modal States
  isModalOpen = false;
  modalMode: 'create' | 'edit' | 'show' = 'create';
  selectedUser: UserDTO | null = null;

  ngOnInit() {
    this.headerService.setHeader('User Management', 'Manage staff accounts and roles');
    this.loadUsers();
  }

  loadUsers() {
    this.isLoading = true;
    this.cdr.detectChanges();

    setTimeout(() => {
      this.userService
        .getUsers(this.currentPage, this.pageSize, this.searchQuery, this.selectedRole)
        .subscribe({
          next: (res) => {
            this.users = res.data.items;
            this.totalElements = res.data.totalElements;
            this.totalPages = res.data.totalPages;
            this.isLoading = false;
            this.cdr.detectChanges();
          },
          error: (err) => {
            console.error('Error fetching users:', err);
            this.isLoading = false;
            this.cdr.detectChanges();
          },
        });
    }, 1000);
  }

  onSearch() {
    this.currentPage = 0;
    this.loadUsers();
  }

  changePage(page: number) {
    if (page >= 0 && page < this.totalPages) {
      this.currentPage = page;
      this.loadUsers();
    }
  }

  openAddModal() {
    this.modalMode = 'create';
    this.selectedUser = null;
    this.isModalOpen = true;
    this.cdr.detectChanges();
  }

  openShowModal(user: UserDTO) {
    this.modalMode = 'show';
    this.selectedUser = user;
    this.isModalOpen = true;
    this.cdr.detectChanges();
  }

  openEditModal(user: UserDTO) {
    this.modalMode = 'edit';
    this.selectedUser = user;
    this.isModalOpen = true;
    this.cdr.detectChanges();
  }

  closeModal() {
    this.isModalOpen = false;
    this.selectedUser = null;
    this.cdr.detectChanges();
  }

  handleSaveUser(formData: any) {
    console.log('Form Submitted Data:', formData);
    this.closeModal();
    this.loadUsers();
  }
}
