import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
  LucideAngularModule,
  Search,
  Plus,
  Eye,
  Pen,
  KeyRound,
  Trash2,
  ChevronLeft,
  ChevronRight,
} from 'lucide-angular';
import { HlmInputImports } from '@spartan-ng/helm/input';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmSkeletonImports } from '@spartan-ng/helm/skeleton';
import { HlmTableImports } from '@spartan-ng/helm/table';
import { HlmSelectImports } from '@spartan-ng/helm/select';
import { HlmAlertDialogImports } from '@spartan-ng/helm/alert-dialog';
import { UserDTO } from '../../../../../core/services/user/user.dto';

@Component({
  selector: 'app-user-table',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    LucideAngularModule,
    HlmSkeletonImports,
    HlmTableImports,
    HlmSelectImports,
    HlmAlertDialogImports,
    ...HlmInputImports,
    ...HlmButtonImports,
  ],
  templateUrl: './user-table.html',
})
export class UserTableComponent {
  @Input() users: UserDTO[] = [];
  @Input() totalElements = 0;
  @Input() totalPages = 0;
  @Input() currentPage = 0;
  @Input() pageSize = 5;
  @Input() searchQuery = '';
  @Input() selectedRole = 'ALL';
  @Input() isLoading = true;

  @Output() search = new EventEmitter<void>();
  @Output() pageChange = new EventEmitter<number>();
  @Output() view = new EventEmitter<UserDTO>();
  @Output() edit = new EventEmitter<UserDTO>();
  @Output() delete = new EventEmitter<UserDTO>();
  @Output() resetPassword = new EventEmitter<UserDTO>();
  @Output() add = new EventEmitter<void>();

  @Output() searchQueryChange = new EventEmitter<string>();
  @Output() selectedRoleChange = new EventEmitter<string>();
  @Output() pageSizeChange = new EventEmitter<number>();

  SearchIcon = Search;
  PlusIcon = Plus;
  EyeIcon = Eye;
  EditIcon = Pen;
  KeyIcon = KeyRound;
  TrashIcon = Trash2;
  PrevIcon = ChevronLeft;
  NextIcon = ChevronRight;

  public readonly roleItems = [
    { label: 'All roles', value: 'ALL' },
    { label: 'Doctor', value: 'DOCTOR' },
    { label: 'Receptionist', value: 'RECEPTIONIST' },
    { label: 'Patient', value: 'PATIENT' },
    { label: 'Director', value: 'DIRECTOR' },
    { label: 'IT Manager', value: 'IT_MANAGER' },
    { label: 'Dev Team', value: 'IT_DEV' },
  ];

  public readonly roleItemToString = (value: string) =>
    this.roleItems.find((item) => item.value === value)?.label || 'All roles';

  onSearch() {
    this.search.emit();
  }

  onPageChange(page: number) {
    this.pageChange.emit(page);
  }

  onAdd() {
    this.add.emit();
  }

  getInitials(firstName: string, lastName: string) {
    if (!firstName || !lastName) return 'U';
    return (firstName.charAt(0) + lastName.charAt(0)).toUpperCase();
  }

  getRoleBadgeClasses(role: string) {
    switch (role) {
      case 'DOCTOR':
        return 'bg-sky-100 text-sky-600 dark:bg-sky-500/10 dark:text-sky-400';
      case 'RECEPTIONIST':
        return 'bg-emerald-100 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400';
      case 'PATIENT':
        return 'bg-red-100 text-red-600 dark:bg-red-500/10 dark:text-red-400';
      case 'DIRECTOR':
        return 'bg-blue-100 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400';
      case 'IT_MANAGER':
        return 'bg-orange-100 text-orange-600 dark:bg-orange-500/10 dark:text-orange-400';
      case 'IT_DEV':
        return 'bg-cyan-100 text-cyan-600 dark:bg-cyan-500/10 dark:text-cyan-400';
      default:
        return 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300';
    }
  }

  formatRoleName(role: string) {
    if (!role) return '';
    return role
      .split('_')
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
      .join(' ');
  }
}
