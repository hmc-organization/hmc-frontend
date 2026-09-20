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
  DoorClosed,
  DoorOpen,
  BedDouble,
  BedSingle,
  CheckCircle2,
} from 'lucide-angular';
import { HlmInputImports } from '@spartan-ng/helm/input';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmSkeletonImports } from '@spartan-ng/helm/skeleton';
import { HlmTableImports } from '@spartan-ng/helm/table';
import { HlmSelectImports } from '@spartan-ng/helm/select';
import { HlmAlertDialogImports } from '@spartan-ng/helm/alert-dialog';
import { RoomDTO, RoomStatsDTO, getRoomDisplayName } from '../../../../core/services/room/room.dto';
import { DepartmentDTO } from '../../../../core/services/department/department.dto';
import { UserDTO } from '../../../../core/services/user/user.dto';

@Component({
  selector: 'app-room-table',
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
  templateUrl: './room-table.html',
})
export class RoomTableComponent {
  @Input() rooms: RoomDTO[] = [];
  @Input() departments: DepartmentDTO[] = [];
  @Input() doctors: UserDTO[] = [];
  @Input() stats: RoomStatsDTO | null = null;
  @Input() totalElements = 0;
  @Input() totalPages = 0;
  @Input() currentPage = 0;
  @Input() pageSize = 10;
  @Input() searchQuery = '';
  @Input() selectedDepartmentId: number | null = null;
  @Input() selectedType: string | null = null;
  @Input() isLoading = true;

  @Output() search = new EventEmitter<void>();
  @Output() filterChange = new EventEmitter<void>();
  @Output() pageChange = new EventEmitter<number>();
  @Output() edit = new EventEmitter<RoomDTO>();
  @Output() delete = new EventEmitter<RoomDTO>();
  @Output() add = new EventEmitter<void>();
  @Output() viewBeds = new EventEmitter<RoomDTO>();

  @Output() searchQueryChange = new EventEmitter<string>();
  @Output() selectedDepartmentIdChange = new EventEmitter<number | null>();
  @Output() selectedTypeChange = new EventEmitter<string | null>();
  @Output() pageSizeChange = new EventEmitter<number>();

  SearchIcon = Search;
  PlusIcon = Plus;
  EditIcon = Pen;
  TrashIcon = Trash2;
  PrevIcon = ChevronLeft;
  NextIcon = ChevronRight;
  ConsultationIcon = DoorClosed;
  TotalRoomsIcon = DoorOpen;
  UrgencyIcon = BedDouble;
  TotalBedsIcon = BedSingle;
  AvailableBedsIcon = CheckCircle2;

  readonly typeItems = [
    { label: 'All Types', value: null as string | null },
    { label: 'Consultation', value: 'CONSULTATION' },
    { label: 'Urgency', value: 'URGENCY' },
  ];

  readonly typeItemToString = (value: string | null) =>
    this.typeItems.find((item) => item.value === value)?.label || 'All Types';

  readonly departmentItemToString = (value: number | null) => {
    if (value === null) return 'All Departments';
    return (
      this.departments.find((dept) => String(dept.id) === String(value))?.name || 'All Departments'
    );
  };

  private readonly gradeBadgeClasses: Record<string, string> = {
    INTERNE: 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300',
    RESIDENT: 'bg-emerald-100 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400',
    'PROF ASSISTANT': 'bg-sky-100 text-sky-600 dark:bg-sky-500/10 dark:text-sky-400',
    'PROF AGREGE': 'bg-violet-100 text-violet-600 dark:bg-violet-500/10 dark:text-violet-400',
    'CHEF DE SERVICE': 'bg-amber-100 text-amber-600 dark:bg-amber-500/10 dark:text-amber-400',
  };

  onSearch() {
    this.search.emit();
  }

  onFilterChange() {
    this.filterChange.emit();
  }

  onPageChange(page: number) {
    this.pageChange.emit(page);
  }

  onAdd() {
    this.add.emit();
  }

  onBedsClick(room: RoomDTO) {
    this.viewBeds.emit(room);
  }

  getBedsCount(room: RoomDTO): number {
    return room.bedsSummary?.total ?? 0;
  }

  getDisplayName(room: RoomDTO): string {
    return getRoomDisplayName(room);
  }

  getInitial(name: string | null): string {
    return (name || 'D').replace(/^Dr\.?\s*/i, '').charAt(0).toUpperCase() || 'D';
  }

  getDoctorGrade(headDoctorId: number | null): string | null {
    if (!headDoctorId) return null;
    return this.doctors.find((doctor) => doctor.id === headDoctorId)?.grade || null;
  }

  getGradeLabel(grade: string): string {
    return grade
      .replace(/_/g, ' ')
      .toLowerCase()
      .split(' ')
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  }

  getGradeBadgeClass(grade: string): string {
    const normalized = grade.replace(/_/g, ' ').toUpperCase();
    return (
      this.gradeBadgeClasses[normalized] ??
      'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
    );
  }
}
