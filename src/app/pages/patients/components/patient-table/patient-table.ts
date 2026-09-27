import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LucideAngularModule, Eye, Pen, ChevronLeft, ChevronRight, Inbox } from 'lucide-angular';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmTableImports } from '@spartan-ng/helm/table';
import { UserDTO } from '../../../../core/services/user/user.dto';

@Component({
  selector: 'app-patient-table',
  standalone: true,
  imports: [CommonModule, LucideAngularModule, HlmTableImports, HlmButtonImports],
  templateUrl: './patient-table.html'
})
export class PatientTableComponent {
  @Input() patients: UserDTO[] = [];
  @Input() totalPages = 0;
  @Input() currentPage = 0;
  @Input() isLoading = false;

  @Output() pageChange = new EventEmitter<number>();
  @Output() view = new EventEmitter<UserDTO>();
  @Output() edit = new EventEmitter<UserDTO>();

  readonly viewIcon = Eye;
  readonly editIcon = Pen;
  readonly previousIcon = ChevronLeft;
  readonly nextIcon = ChevronRight;
  readonly emptyIcon = Inbox;

  initials(patient: UserDTO) {
    return `${patient.firstName?.[0] || ''}${patient.lastName?.[0] || ''}`.toUpperCase();
  }

  statusClasses(status: string) {
    return status === 'ACTIVE'
      ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-500/30'
      : 'bg-red-100 text-red-700 dark:bg-red-500/20 dark:text-red-400 border border-red-200 dark:border-red-500/30';
  }
}