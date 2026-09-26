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
import { CommonModule, DatePipe } from '@angular/common';
import {
  LucideAngularModule,
  X,
  CalendarCheck,
  ChevronLeft,
  ChevronRight,
  Lock,
  Check,
  TriangleAlert,
} from 'lucide-angular';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmSkeletonImports } from '@spartan-ng/helm/skeleton';
import { toast } from '@spartan-ng/brain/sonner';
import { DepartmentService } from '../../../../../core/services/department/department';
import { ConsultationService } from '../../../../../core/services/consultation/consultation';
import { toIsoDate } from '../../../../../core/services/agenda/agenda';
import {
  AppointmentService,
  AvailableSlotDTO,
} from '../../../../../core/services/appointment/appointment';

@Component({
  selector: 'app-follow-up-dialog',
  standalone: true,
  imports: [CommonModule, DatePipe, LucideAngularModule, HlmSkeletonImports, ...HlmButtonImports],
  templateUrl: './follow-up-dialog.html',
})
export class FollowUpDialogComponent implements OnChanges {
  private departmentService = inject(DepartmentService);
  private appointmentService = inject(AppointmentService);
  private consultationService = inject(ConsultationService);
  private cdr = inject(ChangeDetectorRef);

  @Input() isOpen = false;
  @Input() appointmentId = 0;
  @Input() patientName = '';
  @Input() doctorId: number | null = null;

  @Output() close = new EventEmitter<void>();

  CloseIcon = X;
  FollowUpIcon = CalendarCheck;
  PrevIcon = ChevronLeft;
  NextIcon = ChevronRight;
  LockIcon = Lock;
  CheckIcon = Check;
  WarningIcon = TriangleAlert;

  readonly weekdays = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'];
  readonly durations: (15 | 30)[] = [15, 30];

  step: 'select' | 'success' = 'select';
  duration: 15 | 30 = 30;
  viewMonth = new Date();
  selectedDate: Date | null = null;
  selectedTime: string | null = null;
  slots: AvailableSlotDTO[] = [];
  isLoadingSlots = false;
  isBooking = false;

  private today = new Date();

  ngOnChanges(changes: SimpleChanges) {
    if (changes['isOpen'] && this.isOpen) {
      this.today = new Date();
      this.step = 'select';
      this.duration = 30;
      this.viewMonth = new Date(this.today.getFullYear(), this.today.getMonth(), 1);
      this.selectedDate = null;
      this.selectedTime = null;
      this.slots = [];
    }
  }

  // Leading nulls pad the first week so the grid starts on Monday.
  get calendarCells(): (Date | null)[] {
    const year = this.viewMonth.getFullYear();
    const month = this.viewMonth.getMonth();
    const offset = (new Date(year, month, 1).getDay() + 6) % 7;
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    return [
      ...Array<null>(offset).fill(null),
      ...Array.from({ length: daysInMonth }, (_, index) => new Date(year, month, index + 1)),
    ];
  }

  isSelectable(day: Date): boolean {
    const startOfToday = new Date(
      this.today.getFullYear(),
      this.today.getMonth(),
      this.today.getDate(),
    );
    return day >= startOfToday;
  }

  isSelected(day: Date): boolean {
    return !!this.selectedDate && toIsoDate(day) === toIsoDate(this.selectedDate);
  }

  get isCurrentMonth(): boolean {
    return (
      this.viewMonth.getFullYear() === this.today.getFullYear() &&
      this.viewMonth.getMonth() === this.today.getMonth()
    );
  }

  changeMonth(offset: number) {
    this.viewMonth = new Date(this.viewMonth.getFullYear(), this.viewMonth.getMonth() + offset, 1);
  }

  selectDate(day: Date) {
    if (!this.isSelectable(day)) return;

    this.selectedDate = day;
    this.selectedTime = null;
    this.loadSlots();
  }

  loadSlots() {
    if (!this.selectedDate) return;

    if (!this.doctorId) {
      toast.error('Unable to identify the current doctor.');
      return;
    }

    this.isLoadingSlots = true;
    this.slots = [];
    this.cdr.detectChanges();

    this.appointmentService
      .getAvailableSlots(this.doctorId, toIsoDate(this.selectedDate))
      .subscribe({
        next: (slots) => {
          this.slots = slots;
          this.isLoadingSlots = false;
          this.cdr.detectChanges();
        },
        error: (err) => {
          console.error('Error loading slots:', err);
          toast.error(err?.error?.message || 'Failed to load available slots.');
          this.isLoadingSlots = false;
          this.cdr.detectChanges();
        },
      });
  }

  selectSlot(slot: AvailableSlotDTO) {
    if (slot.available) {
      this.selectedTime = slot.time;
    }
  }

  formatTime(time: string): string {
    return time.slice(0, 5);
  }

  reserve() {
    if (!this.selectedDate || !this.selectedTime || this.isBooking) return;

    this.isBooking = true;
    this.cdr.detectChanges();

    this.consultationService
      .bookFollowUp(this.appointmentId, {
        date: toIsoDate(this.selectedDate),
        time: this.selectedTime,
        durationMinutes: this.duration,
      })
      .subscribe({
        next: () => {
          this.step = 'success';
          this.isBooking = false;
          this.cdr.detectChanges();
        },
        error: (err) => {
          toast.error(err?.error?.message || 'Failed to reserve the slot.');
          this.isBooking = false;
          this.cdr.detectChanges();
        },
      });
  }

  onBackdropClick(event: MouseEvent) {
    if (event.target === event.currentTarget) {
      this.close.emit();
    }
  }
}
