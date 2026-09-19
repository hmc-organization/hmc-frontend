import {
  Component,
  EventEmitter,
  Input,
  OnChanges,
  OnInit,
  Output,
  SimpleChanges,
  inject,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { LucideAngularModule, X, DoorClosed, BedDouble, Check } from 'lucide-angular';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmInputImports } from '@spartan-ng/helm/input';
import { HlmSelectImports } from '@spartan-ng/helm/select';
import {
  RoomCreateRequest,
  RoomDTO,
  RoomType,
  RoomUpdateRequest,
} from '../../../../core/services/room/room.dto';
import { DepartmentDTO } from '../../../../core/services/department/department.dto';
import { UserDTO } from '../../../../core/services/user/user.dto';

@Component({
  selector: 'app-room-form-modal',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    LucideAngularModule,
    HlmSelectImports,
    HlmInputImports,
    HlmButtonImports,
  ],
  templateUrl: './room-form-modal.html',
})
export class RoomFormModalComponent implements OnInit, OnChanges {
  private fb = inject(FormBuilder);

  @Input() isOpen = false;
  @Input() mode: 'create' | 'edit' = 'create';
  @Input() roomData: RoomDTO | null = null;
  @Input() departments: DepartmentDTO[] = [];
  @Input() rooms: RoomDTO[] = [];
  @Input() doctors: UserDTO[] = [];
  @Input() urgencyRoomNames: string[] = [];

  @Output() close = new EventEmitter<void>();
  @Output() submitForm = new EventEmitter<RoomCreateRequest | RoomUpdateRequest>();

  CloseIcon = X;
  ConsultationIcon = DoorClosed;
  UrgencyIcon = BedDouble;
  CheckIcon = Check;

  roomForm!: FormGroup;
  suggestedName = '';

  ngOnInit() {
    this.initForm();
  }

  ngOnChanges(changes: SimpleChanges) {
    if ((changes['isOpen'] && this.isOpen) || changes['roomData']) {
      this.initForm();
    }
  }

  get isCreate(): boolean {
    return this.mode === 'create';
  }

  get isConsultation(): boolean {
    if (this.isCreate) {
      return this.roomForm?.get('roomType')?.value === 'CONSULTATION';
    }
    return this.roomData?.roomType === 'CONSULTATION';
  }

  get currentDepartmentId(): number | null {
    if (this.isCreate) {
      return this.roomForm?.get('departmentId')?.value ?? null;
    }
    return this.roomData?.departmentId ?? null;
  }

  get currentDepartmentName(): string {
    return (
      this.departments.find((dept) => String(dept.id) === String(this.currentDepartmentId))
        ?.name || ''
    );
  }

  readonly departmentItemToString = (value: number | null) => {
    if (value === null) return '';
    return this.departments.find((dept) => String(dept.id) === String(value))?.name || '';
  };

  get filteredDoctors(): UserDTO[] {
    const departmentId = this.currentDepartmentId;
    if (!departmentId) return this.doctors;
    return this.doctors.filter((doctor) => String(doctor.departmentId) === String(departmentId));
  }

  readonly doctorItemToString = (value: number | null) => {
    if (value === null) return '';
    const doctor = this.doctors.find((doc) => String(doc.id) === String(value));
    return doctor ? `Dr. ${doctor.firstName} ${doctor.lastName}` : '';
  };

  // Bloc Opératoire (operating theatre) doesn't track beds — its "capacity" is
  // operating tables, tracked separately, so the beds capacity field is disabled.
  get isBlocOperatoire(): boolean {
    const name = this.isCreate ? this.roomForm?.get('name')?.value : this.roomData?.name;
    return typeof name === 'string' && name.toLowerCase().includes('bloc');
  }

  initForm() {
    if (this.isCreate) {
      this.roomForm = this.fb.group({
        departmentId: [null, [Validators.required]],
        roomType: ['CONSULTATION', [Validators.required]],
        name: ['', [Validators.required]],
        headDoctorId: [null],
        capacite: [null],
        status: [true],
        notes: [''],
      });

      this.roomForm.get('roomType')?.valueChanges.subscribe(() => {
        this.applyConditionalValidators();
        this.recomputeSuggestedName();
      });
      this.roomForm.get('departmentId')?.valueChanges.subscribe(() =>
        this.recomputeSuggestedName(),
      );
      this.roomForm.get('name')?.valueChanges.subscribe(() => this.applyConditionalValidators());

      this.applyConditionalValidators();
      this.recomputeSuggestedName();
    } else {
      this.roomForm = this.fb.group({
        headDoctorId: [this.roomData?.headDoctorId ?? null],
        capacite: [this.roomData?.capacite ?? null],
        status: [this.roomData?.status === 'ACTIVE'],
        notes: [this.roomData?.notes || ''],
      });

      this.applyConditionalValidators();
    }
  }

  selectType(type: RoomType) {
    this.roomForm.get('roomType')?.setValue(type);
  }

  toggleStatus() {
    const control = this.roomForm.get('status');
    control?.setValue(!control.value);
  }

  private recomputeSuggestedName() {
    const type: RoomType = this.roomForm.get('roomType')?.value;
    const nameControl = this.roomForm.get('name');

    if (type !== 'CONSULTATION') {
      this.suggestedName = '';
      if (nameControl?.value && !this.urgencyRoomNames.includes(nameControl.value)) {
        nameControl.setValue('');
      }
      return;
    }

    const departmentId = this.roomForm.get('departmentId')?.value;
    // Compare via String() since the select's bound value type isn't guaranteed
    // to stay a strict `number` through change detection/portal re-renders.
    const department = this.departments.find(
      (dept) => String(dept.id) === String(departmentId),
    );

    if (!department) {
      // Don't blank out whatever the user already typed just because the
      // department lookup momentarily failed (e.g. departments still loading).
      return;
    }

    // Consultation rooms don't take a user-provided name — it's always
    // "Consultation Room {N}", where N is the next sequence number for
    // this department.
    const sequence =
      this.rooms.filter(
        (room) => String(room.departmentId) === String(department.id) && room.roomType === 'CONSULTATION',
      ).length + 1;
    this.suggestedName = `Consultation Room ${sequence}`;
    nameControl?.setValue(this.suggestedName);
  }

  private applyConditionalValidators() {
    const capacite = this.roomForm.get('capacite');
    const headDoctorId = this.roomForm.get('headDoctorId');

    if (this.isConsultation) {
      capacite?.clearValidators();
      capacite?.disable({ emitEvent: false });
      headDoctorId?.enable({ emitEvent: false });
      headDoctorId?.setValidators([Validators.required]);
    } else if (this.isBlocOperatoire) {
      capacite?.setValue(0, { emitEvent: false });
      capacite?.clearValidators();
      capacite?.disable({ emitEvent: false });
      headDoctorId?.clearValidators();
      headDoctorId?.disable({ emitEvent: false });
    } else {
      capacite?.enable({ emitEvent: false });
      capacite?.setValidators([Validators.required, Validators.min(1)]);
      headDoctorId?.clearValidators();
      headDoctorId?.disable({ emitEvent: false });
    }

    capacite?.updateValueAndValidity({ emitEvent: false });
    headDoctorId?.updateValueAndValidity({ emitEvent: false });
  }

  onSave() {
    this.applyConditionalValidators();

    if (!this.roomForm.valid) {
      this.roomForm.markAllAsTouched();
      return;
    }

    // getRawValue() (not .value) because capacite/headDoctorId are conditionally
    // disabled above, and disabled controls are excluded from .value.
    const formValue = this.roomForm.getRawValue();

    if (this.isCreate) {
      const name = (formValue.name || '').trim() || this.suggestedName || formValue.name;

      const payload: RoomCreateRequest = {
        departmentId: formValue.departmentId,
        roomType: formValue.roomType,
        name,
        headDoctorId: this.isConsultation ? formValue.headDoctorId : null,
        capacite: this.isConsultation ? null : formValue.capacite,
        status: formValue.status ? 'ACTIVE' : 'INACTIVE',
        notes: formValue.notes || undefined,
      };
      this.submitForm.emit(payload);
    } else {
      const payload: RoomUpdateRequest = {
        notes: formValue.notes || undefined,
        status: formValue.status ? 'ACTIVE' : 'INACTIVE',
        headDoctorId: this.isConsultation ? formValue.headDoctorId : null,
        capacite: this.isConsultation ? null : formValue.capacite,
      };
      this.submitForm.emit(payload);
    }
  }

  onBackdropClick(event: MouseEvent) {
    if (event.target === event.currentTarget) {
      this.onClose();
    }
  }

  onClose() {
    this.close.emit();
  }
}
