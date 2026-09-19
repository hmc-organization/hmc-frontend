import {
  ChangeDetectorRef,
  Component,
  EventEmitter,
  Input,
  OnChanges,
  Output,
  SimpleChanges,
  inject,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { LucideAngularModule, BedSingle, Plus, Trash2 } from 'lucide-angular';
import { HlmSkeletonImports } from '@spartan-ng/helm/skeleton';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmAlertDialogImports } from '@spartan-ng/helm/alert-dialog';
import { HlmSheetImports } from '../../../../shared/components/sheet/src';
import { toast } from '@spartan-ng/brain/sonner';
import { RoomService } from '../../../../core/services/room/room';
import { BedDTO, BedStatus, RoomDTO } from '../../../../core/services/room/room.dto';

const STATUS_CYCLE: BedStatus[] = ['AVAILABLE', 'OCCUPIED', 'RESERVED'];

@Component({
  selector: 'app-bed-management-modal',
  standalone: true,
  imports: [
    CommonModule,
    LucideAngularModule,
    HlmSkeletonImports,
    HlmAlertDialogImports,
    ...HlmButtonImports,
    ...HlmSheetImports,
  ],
  templateUrl: './bed-management-modal.html',
})
export class BedManagementModalComponent implements OnChanges {
  private roomService = inject(RoomService);
  private cdr = inject(ChangeDetectorRef);

  @Input() isOpen = false;
  @Input() room: RoomDTO | null = null;

  @Output() close = new EventEmitter<void>();

  BedIcon = BedSingle;
  AddIcon = Plus;
  TrashIcon = Trash2;

  beds: BedDTO[] = [];
  isLoading = false;
  isAdding = false;
  updatingBedId: number | null = null;
  deletingBedId: number | null = null;

  private readonly cardClasses: Record<BedStatus, string> = {
    AVAILABLE: 'bg-emerald-50 border-emerald-200 dark:bg-emerald-500/10 dark:border-emerald-500/30',
    OCCUPIED: 'bg-rose-50 border-rose-200 dark:bg-rose-500/10 dark:border-rose-500/30',
    RESERVED: 'bg-amber-50 border-amber-200 dark:bg-amber-500/10 dark:border-amber-500/30',
  };

  private readonly textClasses: Record<BedStatus, string> = {
    AVAILABLE: 'text-emerald-700 dark:text-emerald-400',
    OCCUPIED: 'text-rose-700 dark:text-rose-400',
    RESERVED: 'text-amber-700 dark:text-amber-400',
  };

  private readonly pillClasses: Record<BedStatus, string> = {
    AVAILABLE: 'bg-emerald-500 text-white',
    OCCUPIED: 'bg-rose-500 text-white',
    RESERVED: 'bg-amber-500 text-white',
  };

  ngOnChanges(changes: SimpleChanges) {
    if (changes['isOpen'] && this.isOpen && this.room) {
      this.loadBeds();
    }
  }

  get canAddBed(): boolean {
    return !!this.room?.capacite && this.beds.length < this.room.capacite;
  }

  loadBeds() {
    if (!this.room) return;

    this.isLoading = true;
    this.cdr.detectChanges();

    this.roomService.getRoomBeds(this.room.id).subscribe({
      next: (res) => {
        this.beds = res.data;
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: () => {
        this.isLoading = false;
        toast.error('Failed to load beds.');
        this.cdr.detectChanges();
      },
    });
  }

  addBed() {
    if (!this.room || this.isAdding) return;

    this.isAdding = true;
    this.cdr.detectChanges();

    this.roomService.addBed(this.room.id).subscribe({
      next: (res) => {
        this.beds = [...this.beds, res.data];
        this.isAdding = false;
        toast.success(`${res.data.bedCode} added.`);
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.isAdding = false;
        toast.error(err?.error?.message || 'Failed to add bed.');
        this.cdr.detectChanges();
      },
    });
  }

  deleteBed(bed: BedDTO) {
    this.deletingBedId = bed.id;
    this.cdr.detectChanges();

    this.roomService.deleteBed(bed.id).subscribe({
      next: () => {
        this.beds = this.beds.filter((b) => b.id !== bed.id);
        this.deletingBedId = null;
        toast.success(`${bed.bedCode} deleted.`);
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.deletingBedId = null;
        toast.error(err?.error?.message || 'Failed to delete bed.');
        this.cdr.detectChanges();
      },
    });
  }

  countByStatus(status: BedStatus): number {
    return this.beds.filter((bed) => bed.status === status).length;
  }

  cycleStatus(bed: BedDTO) {
    if (this.updatingBedId === bed.id) return;

    const nextStatus = STATUS_CYCLE[(STATUS_CYCLE.indexOf(bed.status) + 1) % STATUS_CYCLE.length];

    this.updatingBedId = bed.id;
    this.cdr.detectChanges();

    this.roomService.updateBedStatus(bed.id, nextStatus).subscribe({
      next: (res) => {
        this.beds = this.beds.map((b) => (b.id === res.data.id ? res.data : b));
        this.updatingBedId = null;
        toast.success(`${res.data.bedCode} marked as ${this.getStatusLabel(res.data.status)}.`);
        this.cdr.detectChanges();
      },
      error: () => {
        this.updatingBedId = null;
        toast.error('Failed to update bed status.');
        this.cdr.detectChanges();
      },
    });
  }

  getStatusLabel(status: BedStatus): string {
    return status.charAt(0) + status.slice(1).toLowerCase();
  }

  getCardClass(status: BedStatus): string {
    return this.cardClasses[status];
  }

  getTextClass(status: BedStatus): string {
    return this.textClasses[status];
  }

  getPillClass(status: BedStatus): string {
    return this.pillClasses[status];
  }

  onStateChanged(state: string) {
    if (state === 'closed') {
      this.close.emit();
    }
  }
}
