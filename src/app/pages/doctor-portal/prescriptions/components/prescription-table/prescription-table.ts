import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { LucideAngularModule, Search, Pill, Download } from 'lucide-angular';
import { HlmInputImports } from '@spartan-ng/helm/input';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmSkeletonImports } from '@spartan-ng/helm/skeleton';
import { HlmTableImports } from '@spartan-ng/helm/table';
import { PrescriptionHistoryDTO } from '../../../../../core/services/prescriptions/prescriptions.dto';

@Component({
  selector: 'app-prescription-table',
  standalone: true,
  imports: [
    CommonModule,
    DatePipe,
    FormsModule,
    LucideAngularModule,
    HlmSkeletonImports,
    HlmTableImports,
    ...HlmInputImports,
    ...HlmButtonImports,
  ],
  templateUrl: './prescription-table.html',
})
export class PrescriptionTableComponent {
  @Input() prescriptions: PrescriptionHistoryDTO[] = [];
  @Input() totalElements = 0;
  @Input() totalPages = 0;
  @Input() currentPage = 0;
  @Input() pageSize = 5;
  @Input() searchQuery = '';
  @Input() isLoading = true;

  @Output() searchQueryChange = new EventEmitter<string>();
  @Output() pageChange = new EventEmitter<number>();
  @Output() download = new EventEmitter<PrescriptionHistoryDTO>();

  SearchIcon = Search;
  MedicationIcon = Pill;
  DownloadIcon = Download;

  get pages(): number[] {
    const total = Math.max(1, this.totalPages);
    const start = Math.max(0, Math.min(this.currentPage - 2, total - 5));
    const end = Math.min(total, start + 5);
    return Array.from({ length: end - start }, (_, index) => start + index);
  }

  get rangeStart(): number {
    return this.totalElements === 0 ? 0 : this.currentPage * this.pageSize + 1;
  }

  get rangeEnd(): number {
    return Math.min((this.currentPage + 1) * this.pageSize, this.totalElements);
  }

  onPageChange(page: number) {
    if (page >= 0 && page < this.totalPages && page !== this.currentPage) {
      this.pageChange.emit(page);
    }
  }
}
