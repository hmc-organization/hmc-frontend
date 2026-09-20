import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
  LucideAngularModule,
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

const GRADE_ORDER = [
  'INTERNE',
  'RESIDENT',
  'PROF ASSISTANT',
  'PROF AGREGE',
  'CHEF DE SERVICE',
] as const;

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
  @Input() isLoading = true;

  @Output() search = new EventEmitter<void>();
  @Output() pageChange = new EventEmitter<number>();
  @Output() edit = new EventEmitter<DepartmentDTO>();
  @Output() delete = new EventEmitter<DepartmentDTO>();
  @Output() pageSizeChange = new EventEmitter<number>();

  EditIcon = Pen;
  TrashIcon = Trash2;
  PrevIcon = ChevronLeft;
  NextIcon = ChevronRight;
  AlertIcon = CircleAlert;

  inactiveDepartmentMessage =
    '⚠️ This department is currently inactive. Assign doctors to make it active.';

  getGradeProgress(department: DepartmentDTO): number {
    return department.grades?.length ?? 0;
  }

  gradeAtSegment(segment: number): string {
    return GRADE_ORDER[segment - 1];
  }

  isGradeFilled(department: DepartmentDTO, segment: number): boolean {
    return (department.grades ?? []).includes(this.gradeAtSegment(segment));
  }

  getGradePillClass(department: DepartmentDTO, segment: number): string {
    if (this.isGradeFilled(department, segment)) {
      return this.getGradeProgress(department) >= 5
        ? 'bg-emerald-500 border-emerald-500'
        : 'bg-orange-400 border-orange-400';
    }
    return 'bg-slate-200 border-slate-200 dark:bg-slate-700 dark:border-slate-700';
  }

  getGradeTooltip(department: DepartmentDTO, segment: number): string {
    const grade = this.formatGradeLabel(this.gradeAtSegment(segment));
    return this.isGradeFilled(department, segment)
      ? `${grade} — assigned`
      : `${grade} — not assigned`;
  }

  private formatGradeLabel(grade: string): string {
    return grade
      .toLowerCase()
      .split(' ')
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  }

  onSearch() {
    this.search.emit();
  }

  onPageChange(page: number) {
    this.pageChange.emit(page);
  }
}
