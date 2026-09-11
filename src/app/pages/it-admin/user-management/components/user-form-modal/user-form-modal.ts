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
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators,
  AbstractControl,
  ValidationErrors,
} from '@angular/forms';
import { LucideAngularModule, X } from 'lucide-angular';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmFieldImports } from '@spartan-ng/helm/field';
import { HlmInputImports } from '@spartan-ng/helm/input';
import { HlmSelectImports } from '@spartan-ng/helm/select';
import { UserDTO } from '../../../../../core/services/user/user.dto';
import { DepartmentDTO } from '../../../../../core/services/department/department.dto';
import { DepartmentService } from '../../../../../core/services/department/department';
import { DoctorService } from '../../../../../core/services/doctor/doctor';
import { DoctorTypeDTO } from '../../../../../core/services/doctor/doctor.dto';

@Component({
  selector: 'app-user-form-modal',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    LucideAngularModule,
    HlmFieldImports,
    HlmInputImports,
    HlmSelectImports,
    HlmButtonImports,
  ],
  templateUrl: './user-form-modal.html',
})
export class UserFormModalComponent implements OnInit, OnChanges {
  private fb = inject(FormBuilder);
  private departmentService = inject(DepartmentService);
  private doctorService = inject(DoctorService);

  @Input() isOpen = false;
  @Input() mode: 'create' | 'edit' | 'show' | 'reset-password' = 'create';
  @Input() userData: UserDTO | null = null;

  @Output() close = new EventEmitter<void>();
  @Output() submitForm = new EventEmitter<any>();

  CloseIcon = X;
  userForm!: FormGroup;
  todayDate = new Date().toISOString().split('T')[0];
  departments: DepartmentDTO[] = [];
  doctorTypes: DoctorTypeDTO[] = [];
  isLoadingDepartments = false;
  isLoadingDoctorTypes = false;

  ngOnInit() {
    this.initForm();
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes['isOpen'] && this.isOpen) {
      this.initForm();
    }
    if (changes['userData'] && !changes['userData'].firstChange) {
      this.initForm();
    }
  }

  initForm() {
    if (this.mode === 'reset-password') {
      this.userForm = this.fb.group(
        {
          newPassword: ['', [Validators.required, Validators.minLength(6)]],
          confirmPassword: ['', Validators.required],
        },
        { validators: this.passwordMatchValidator },
      );
    } else {
      const isRoleDisabled = this.mode === 'edit' || this.mode === 'show';

      this.userForm = this.fb.group({
        // Core User Fields
        firstName: [this.userData?.firstName || '', [Validators.required, Validators.minLength(2)]],
        lastName: [this.userData?.lastName || '', [Validators.required, Validators.minLength(2)]],
        email: [this.userData?.email || '', [Validators.required, Validators.email]],
        role: [
          { value: this.userData?.role || 'PATIENT', disabled: isRoleDisabled },
          [Validators.required],
        ],
        phone: [
          this.userData?.phone || '',
          [Validators.required, Validators.pattern(/^\+?[0-9\s-]{10,15}$/)],
        ],
        password: [
          '',
          this.mode === 'create' ? [Validators.required, Validators.minLength(6)] : [],
        ],

        // Doctor Specific Fields
        specialty: [this.userData?.specialty || ''],
        departmentId: [{ value: '', disabled: true }, Validators.required],
        grade: [this.userData?.grade || ''],
        licenseNumber: [this.userData?.licenseNumber || ''],

        // Patient Specific Fields
        cin: [this.userData?.cin || ''],
        dateOfBirth: [this.userData?.dateOfBirth || ''],
        gender: [this.userData?.gender || 'MALE'],
        address: [this.userData?.address || ''],
      });

      // Listen to Role changes to apply dynamic validation
      this.userForm.get('role')?.valueChanges.subscribe((role: string) => {
        this.updateDynamicValidators(role);
        this.handleRoleChange(role);
      });

      this.userForm.get('departmentId')?.valueChanges.subscribe((departmentId: string | number | null) => {
        const department = this.departments.find((item) => item.name === String(departmentId));
        this.userForm.get('specialty')?.setValue(department?.name || '', { emitEvent: false });
        this.loadDoctorTypes(department?.name ?? null);
      });

      // Initialize validators based on current role
      const currentRole = this.userForm.get('role')?.value;
      this.updateDynamicValidators(currentRole);
      this.handleRoleChange(currentRole);
    }

    if (this.mode === 'show') {
      this.userForm.disable();
    }
  }

  updateDynamicValidators(role: string) {
    const specialtyCtrl = this.userForm.get('specialty');
    const licenseCtrl = this.userForm.get('licenseNumber');
    const cinCtrl = this.userForm.get('cin');
    const dobCtrl = this.userForm.get('dateOfBirth');
    const genderCtrl = this.userForm.get('gender');
    const doctorTypeCtrl = this.userForm.get('grade');
    const addressCtrl = this.userForm.get('address');

    // Reset all dynamic validators first
    [specialtyCtrl, licenseCtrl, doctorTypeCtrl, cinCtrl, dobCtrl, genderCtrl, addressCtrl].forEach((ctrl) => {
      ctrl?.clearValidators();
      ctrl?.updateValueAndValidity();
    });

    // Apply specific validators
    if (role === 'DOCTOR') {
      specialtyCtrl?.setValidators([Validators.required]);
      doctorTypeCtrl?.setValidators([Validators.required]);
      licenseCtrl?.setValidators([Validators.required]);
    } else if (role === 'PATIENT') {
      cinCtrl?.setValidators([Validators.required]);
      dobCtrl?.setValidators([Validators.required]);
      genderCtrl?.setValidators([Validators.required]);
      addressCtrl?.setValidators([Validators.required]);
    }

    // Refresh UI validation states
    [specialtyCtrl, licenseCtrl, doctorTypeCtrl, cinCtrl, dobCtrl, genderCtrl, addressCtrl].forEach((ctrl) => {
      ctrl?.updateValueAndValidity();
    });
  }

  handleRoleChange(role: string) {
    const departmentCtrl = this.userForm.get('departmentId');
    const doctorTypeCtrl = this.userForm.get('grade');
    const existingDepartmentId = this.userData?.departmentId;
    const userRecord = this.userData as (UserDTO & { speciality?: string }) | null;
    const existingSpecialty = this.userData?.specialty || userRecord?.speciality;

    this.doctorTypes = [];
    this.departments = [];
    departmentCtrl?.reset();
    doctorTypeCtrl?.reset();
    departmentCtrl?.disable();
    doctorTypeCtrl?.disable();

    if (role !== 'DOCTOR') {
      return;
    }

    this.isLoadingDepartments = true;
    this.departmentService.getAvailableDepartments('INACTIVE').subscribe({
      next: (response: { data: { items: DepartmentDTO[] } }) => {
        this.departments = response.data.items.filter(
          (department: DepartmentDTO) => department.status?.trim().toUpperCase() === 'INACTIVE',
        );
        if (
          existingSpecialty &&
          !this.departments.some(
            (department) => department.name.trim().toLowerCase() === existingSpecialty.trim().toLowerCase(),
          )
        ) {
          this.departments.unshift({
            id: existingDepartmentId ?? -1,
            name: existingSpecialty,
            description: '',
            status: 'INACTIVE',
          });
        }
        if (this.departments.length > 0) {
          const selectedDepartment = this.departments.find(
            (department) =>
              department.id === existingDepartmentId ||
              department.name.trim().toLowerCase() === existingSpecialty?.trim().toLowerCase(),
          );
          const departmentName = selectedDepartment?.name || this.departments[0].name;

          departmentCtrl?.setValue(departmentName, { emitEvent: false });
          this.userForm.get('specialty')?.setValue(departmentName, { emitEvent: false });
          this.loadDoctorTypes(departmentName);
          if (this.mode !== 'show') {
            departmentCtrl?.enable();
          }
        }
        this.isLoadingDepartments = false;
      },
      error: () => {
        this.departments = [];
        this.isLoadingDepartments = false;
      },
    });
  }

  loadDoctorTypes(departmentName: string | null) {
    const doctorTypeCtrl = this.userForm.get('grade');
    const existingDoctorType = this.userData?.grade || this.userData?.doctorType;

    this.doctorTypes = [];
    doctorTypeCtrl?.setValue('', { emitEvent: false });
    doctorTypeCtrl?.disable();

    if (!departmentName) {
      return;
    }

    this.isLoadingDoctorTypes = true;
    this.doctorService.getDoctorTypes(departmentName).subscribe({
      next: (response: { data: DoctorTypeDTO[] }) => {
        this.doctorTypes = response.data;
        if (
          existingDoctorType &&
          !this.doctorTypes.some(
            (doctorType) => doctorType.name.trim().toLowerCase() === existingDoctorType.trim().toLowerCase(),
          )
        ) {
          this.doctorTypes.unshift({ id: -1, name: existingDoctorType });
        }
        this.isLoadingDoctorTypes = false;
        if (this.doctorTypes.length > 0) {
          const selectedDoctorType = this.doctorTypes.find(
            (doctorType) => doctorType.name.trim().toLowerCase() === existingDoctorType?.trim().toLowerCase(),
          );
          doctorTypeCtrl?.setValue(selectedDoctorType?.name || this.doctorTypes[0].name, { emitEvent: false });
          if (this.mode !== 'show') {
            doctorTypeCtrl?.enable({ emitEvent: false });
          }
        }
      },
      error: () => {
        this.doctorTypes = [];
        this.isLoadingDoctorTypes = false;
        doctorTypeCtrl?.disable({ emitEvent: false });
      },
    });
  }

  passwordMatchValidator(g: AbstractControl): ValidationErrors | null {
    return g.get('newPassword')?.value === g.get('confirmPassword')?.value
      ? null
      : { mismatch: true };
  }

  get title() {
    switch (this.mode) {
      case 'create':
        return 'Add new user';
      case 'edit':
        return 'Edit user account';
      case 'show':
        return 'User details';
      case 'reset-password':
        return 'Reset Password';
    }
  }

  get subtitle() {
    switch (this.mode) {
      case 'create':
        return 'Create a new staff or patient account.';
      case 'edit':
        return 'Update staff or patient information.';
      case 'show':
        return 'View account profile and permissions.';
      case 'reset-password':
        return 'Set a new secure password for this user.';
    }
  }

  get submitButtonText() {
    switch (this.mode) {
      case 'create':
        return 'Submit';
      case 'edit':
        return 'Save changes';
      case 'show':
        return 'Close';
      case 'reset-password':
        return 'Update Password';
    }
  }

  onSave() {
    if (this.mode === 'show') {
      this.onClose();
      return;
    }

    if (this.userForm.valid) {
      // Clean payload before sending: Remove fields that don't belong to the selected role
      const payload = { ...this.userForm.getRawValue() };
      const selectedRole = payload.role;

      if (this.mode === 'create') {
        payload.status = 'ACTIVE';
      }

      if (selectedRole === 'DOCTOR') {
        const selectedDepartmentValue = String(payload.departmentId ?? '').trim();
        const selectedDepartment = this.departments.find(
          (department) =>
            department.name.trim().toLowerCase() === selectedDepartmentValue.toLowerCase() ||
            department.id.toString() === selectedDepartmentValue,
        );

        if (!selectedDepartment) {
          this.userForm.get('departmentId')?.setErrors({ departmentNotFound: true });
          this.userForm.get('departmentId')?.markAsTouched();
          return;
        }

        payload.specialty = selectedDepartment.name;
        payload.departmentId = Number(selectedDepartment.id);
      }

      if (selectedRole !== 'DOCTOR') {
        delete payload.specialty;
        delete payload.departmentId;
        delete payload.grade;
        delete payload.licenseNumber;
      }
      if (selectedRole !== 'PATIENT') {
        delete payload.cin;
        delete payload.dateOfBirth;
        delete payload.gender;
        delete payload.address;
      }

      this.submitForm.emit(payload);
    } else {
      this.userForm.markAllAsTouched();
    }
  }

  onClose() {
    this.close.emit();
  }
}
