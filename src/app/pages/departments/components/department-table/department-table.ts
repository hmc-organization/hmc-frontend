import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
  LucideAngularModule,
  Search,
  Plus,
  Pen,
  Trash2,
  ChevronLeft,
  ChevronRight,
  CircleAlert,
} from 'lucide-angular';
import { HlmInputImports } from '@spartan-ng/helm/input';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmSkeletonImports } from '@spartan-ng/helm/skeleton';
import { HlmTableImports } from '@spartan-ng/helm/table';
import { HlmAlertDialogImports } from '@spartan-ng/helm/alert-dialog';
import { HlmTooltipImports } from '../../../../shared/components/tooltip/src';
import { DepartmentDTO } from '../../../../core/services/department/department.dto';

@Component({
  selector: 'app-department-table',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    LucideAngularModule,
    HlmSkeletonImports,
    HlmTableImports,
    HlmAlertDialogImports,
    ...HlmTooltipImports,
    ...HlmInputImports,
    ...HlmButtonImports,
  ],
  templateUrl: './department-table.html',
})
export class DepartmentTableComponent {
  @Input() departments: DepartmentDTO[] = [];
  @Input() totalElements = 0;
  @Input() totalPages = 0;
  @Input() currentPage = 0;
  @Input() pageSize = 5;
  @Input() searchQuery = '';
  @Input() isLoading = true;

  @Output() search = new EventEmitter<void>();
  @Output() pageChange = new EventEmitter<number>();
  @Output() edit = new EventEmitter<DepartmentDTO>();
  @Output() delete = new EventEmitter<DepartmentDTO>();
  @Output() add = new EventEmitter<void>();

  @Output() searchQueryChange = new EventEmitter<string>();
  @Output() pageSizeChange = new EventEmitter<number>();

  SearchIcon = Search;
  PlusIcon = Plus;
  EditIcon = Pen;
  TrashIcon = Trash2;
  PrevIcon = ChevronLeft;
  NextIcon = ChevronRight;
  AlertIcon = CircleAlert;
  inactiveDepartmentMessage =
    '⚠️ This department is currently inactive. Assign doctors to make it active.';

  onSearch() {
    this.search.emit();
  }

  onPageChange(page: number) {
    this.pageChange.emit(page);
  }

  onAdd() {
    this.add.emit();
  }
}
