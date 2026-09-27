import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LucideAngularModule } from 'lucide-angular';
import { HeaderService } from '../../../core/services/header/header';
import { UserFormModalComponent } from './components/user-form-modal/user-form-modal';
import { UserTableComponent } from './components/user-table/user-table';
import { UserDTO } from '../../../core/services/user/user.dto';
import { UserService } from '../../../core/services/user/user';
import { toast } from '@spartan-ng/brain/sonner';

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

  isModalOpen = false;
  modalMode: 'create' | 'edit' | 'show' | 'reset-password' = 'create';
  selectedUser: UserDTO | null = null;

  ngOnInit() {
    this.headerService.setHeader('User Management', 'Manage staff accounts and roles');
    this.loadUsers();
  }

  loadUsers() {
    this.isLoading = true;
    this.cdr.detectChanges();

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
          toast.error('Failed to load users data.');
          this.isLoading = false;
          this.cdr.detectChanges();
        },
      });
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

  openResetPasswordModal(user: UserDTO) {
    this.modalMode = 'reset-password';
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
    this.isLoading = true;
    this.cdr.detectChanges();

    const dataToSend = { ...formData };
    if (this.modalMode === 'edit') {
      delete dataToSend.password;
      delete dataToSend.newPassword;
      delete dataToSend.confirmPassword;
    }

    if (this.modalMode === 'create') {
      this.userService.createUser(dataToSend).subscribe({
        next: () => {
          this.closeModal();
          toast.success('User account created successfully!');
          this.loadUsers();
        },
        error: (err) => {
          console.error('Create user payload:', dataToSend);
          console.error('Create user backend response:', err.error ?? err);
          this.isLoading = false;
          toast.error(err.error?.message || 'Error creating user.');
          this.cdr.detectChanges();
        },
      });
    } else if (this.modalMode === 'edit' && this.selectedUser) {
      this.userService.updateUser(this.selectedUser.id, dataToSend).subscribe({
        next: () => {
          this.closeModal();
          toast.success('User information updated successfully!');
          this.loadUsers();
        },
        error: (err) => {
          console.error(err);
          this.isLoading = false;
          toast.error('Failed to update user details.');
          this.cdr.detectChanges();
        },
      });
    } else if (this.modalMode === 'reset-password' && this.selectedUser) {
      this.userService.resetPassword(this.selectedUser.id, formData.newPassword).subscribe({
        next: () => {
          this.closeModal();
          toast.success('Password has been reset successfully!');
          this.loadUsers();
        },
        error: (err) => {
          console.error(err);
          this.isLoading = false;
          toast.error('Failed to reset password.');
          this.cdr.detectChanges();
        },
      });
    }
  }

  onDeleteUser(user: UserDTO) {
    this.isLoading = true;
    this.cdr.detectChanges();

    this.userService.deleteUser(user.id).subscribe({
      next: () => {
        toast.success('User account deleted permanently.');
        this.loadUsers();
      },
      error: (err) => {
        console.error(err);
        this.isLoading = false;
        toast.error('Error deleting user account.');
        this.cdr.detectChanges();
      },
    });
  }
}
