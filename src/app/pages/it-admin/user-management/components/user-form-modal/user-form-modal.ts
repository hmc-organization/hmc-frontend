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
<<<<<<< HEAD
=======
import { toast } from '@spartan-ng/brain/sonner';
>>>>>>> 35085ccf459ed12f1c4bc8f8ece04afed6db66fa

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
  private isInitializing = false;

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
    this.isInitializing = true;
    if (this.mode === 'reset-password') {
      this.userForm = this.fb.group(
        {
          newPassword: [
            '',
            [Validators.required, Validators.minLength(8), Validators.pattern(/^[^<>]*$/)],
          ],
          confirmPassword: ['', Validators.required],
        },
        { validators: this.passwordMatchValidator },
      );
    } else {
      const isRoleDisabled = this.mode === 'edit' || this.mode === 'show';

      this.userForm = this.fb.group({
<<<<<<< HEAD
        firstName: [this.userData?.firstName || '', [Validators.required, Validators.minLength(2)]],
        lastName: [this.userData?.lastName || '', [Validators.required, Validators.minLength(2)]],
        email: [this.userData?.email || '', [Validators.required, Validators.email]],
=======
        firstName: [
          this.userData?.firstName || '',
          [Validators.required, Validators.minLength(2), Validators.pattern(/^[a-zA-ZÀ-ÿ\s'-]+$/)],
        ],
        lastName: [
          this.userData?.lastName || '',
          [Validators.required, Validators.minLength(2), Validators.pattern(/^[a-zA-ZÀ-ÿ\s'-]+$/)],
        ],
        email: [this.userData?.email || ''],
>>>>>>> 35085ccf459ed12f1c4bc8f8ece04afed6db66fa
        role: [
          { value: this.userData?.role || 'PATIENT', disabled: isRoleDisabled },
          [Validators.required],
        ],
        phone: [
          this.userData?.phone || '',
          [Validators.required, Validators.pattern(/^\+?212[0-9]{9}$|^0[67][0-9]{8}$/)],
        ],
        password: [
          '',
          this.mode === 'create'
            ? [Validators.required, Validators.minLength(8), Validators.pattern(/^[^<>]*$/)]
            : [],
        ],

        specialty: [this.userData?.specialty || ''],
        departmentId: [{ value: '', disabled: true }, Validators.required],
        grade: [{ value: this.userData?.grade || '', disabled: true }, Validators.required],
        licenseNumber: [this.userData?.licenseNumber || ''],

        cin: [this.userData?.cin || ''],
        dateOfBirth: [this.userData?.dateOfBirth || ''],
        gender: [this.userData?.gender || 'MALE'],
        address: [this.userData?.address || ''],
      });

      this.userForm.get('role')?.valueChanges.subscribe((role: string) => {
        if (this.isInitializing) return;
        this.updateDynamicValidators(role);
        this.handleRoleChange(role);
      });

      this.userForm
        .get('departmentId')
        ?.valueChanges.subscribe((departmentId: string | number | null) => {
          if (this.isInitializing) return;
          const department = this.departments.find(
            (item) =>
              item.name === String(departmentId) || item.id.toString() === String(departmentId),
          );
          this.userForm.get('specialty')?.setValue(department?.name || '', { emitEvent: false });

<<<<<<< HEAD
          // When department changes in edit mode, enable grade selection for available grades
          const doctorTypeCtrl = this.userForm.get('grade');
          if (this.mode !== 'show') {
            doctorTypeCtrl?.enable({ emitEvent: false });
          }
=======
>>>>>>> 35085ccf459ed12f1c4bc8f8ece04afed6db66fa
          this.loadDoctorTypes(department?.name ?? null);
        });

      const currentRole = this.userForm.get('role')?.value;
      this.updateDynamicValidators(currentRole);
      this.handleRoleChange(currentRole);
    }

    if (this.mode === 'show') {
      this.userForm.disable();
    }
    this.isInitializing = false;
  }

  updateDynamicValidators(role: string) {
    const specialtyCtrl = this.userForm.get('specialty');
    const licenseCtrl = this.userForm.get('licenseNumber');
    const cinCtrl = this.userForm.get('cin');
    const dobCtrl = this.userForm.get('dateOfBirth');
    const genderCtrl = this.userForm.get('gender');
    const doctorTypeCtrl = this.userForm.get('grade');
    const addressCtrl = this.userForm.get('address');
<<<<<<< HEAD

    [specialtyCtrl, licenseCtrl, doctorTypeCtrl, cinCtrl, dobCtrl, genderCtrl, addressCtrl].forEach(
      (ctrl) => {
        ctrl?.clearValidators();
        ctrl?.updateValueAndValidity();
      },
    );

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

    [specialtyCtrl, licenseCtrl, doctorTypeCtrl, cinCtrl, dobCtrl, genderCtrl, addressCtrl].forEach(
      (ctrl) => {
        ctrl?.updateValueAndValidity();
      },
    );
  }

  handleRoleChange(role: string) {
    const departmentCtrl = this.userForm.get('departmentId');
    const doctorTypeCtrl = this.userForm.get('grade');
    const existingDepartmentId = this.userData?.departmentId;
    const userRecord = this.userData as
      (UserDTO & { specialty?: string; speciality?: string; grade?: string }) | null;
    const existingSpecialty = userRecord?.specialty || userRecord?.speciality;

    this.doctorTypes = [];
    this.departments = [];

    if (role !== 'DOCTOR') {
      departmentCtrl?.reset();
      doctorTypeCtrl?.reset();
      departmentCtrl?.disable();
      doctorTypeCtrl?.disable();
      return;
    }

    this.isLoadingDepartments = true;
    this.departmentService.getDepartments(0, 100, '', '').subscribe({
      next: (response: any) => {
        const items = response.data?.items || response.data || [];
        this.departments = items;

        if (
          existingSpecialty &&
          !this.departments.some(
            (department) =>
              department.name.trim().toLowerCase() === existingSpecialty.trim().toLowerCase(),
          )
        ) {
          this.departments.unshift({
            id: existingDepartmentId ?? -1,
            name: existingSpecialty,
            description: '',
            status: 'ACTIVE',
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

          if (this.mode !== 'show') {
            departmentCtrl?.enable({ emitEvent: false });
            // In edit mode, grade remains disabled until department is explicitly changed by user
            if (this.mode === 'edit') {
              doctorTypeCtrl?.disable({ emitEvent: false });
            }
          }
          this.loadDoctorTypes(departmentName);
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
    const userRecord = this.userData as (UserDTO & { grade?: string; doctorType?: string }) | null;
    const existingDoctorType = userRecord?.grade || userRecord?.doctorType;

    this.doctorTypes = [];
    if (!departmentName) {
      doctorTypeCtrl?.setValue('', { emitEvent: false });
      doctorTypeCtrl?.disable();
      return;
    }

    this.isLoadingDoctorTypes = true;
    this.doctorService.getDoctorTypes(departmentName).subscribe({
      next: (response: { data: DoctorTypeDTO[] }) => {
        let fetchedTypes = response.data || [];

        // Ensure the doctor's current grade is present in the list if editing the same department
        if (
          existingDoctorType &&
          !fetchedTypes.some(
            (dt) => dt.name.trim().toLowerCase() === existingDoctorType.trim().toLowerCase(),
          )
        ) {
          fetchedTypes.unshift({ id: -1, name: existingDoctorType });
        }

        this.doctorTypes = fetchedTypes;
        this.isLoadingDoctorTypes = false;

        if (this.doctorTypes.length > 0) {
          const matchedType = this.doctorTypes.find(
            (dt) => dt.name.trim().toLowerCase() === existingDoctorType?.trim().toLowerCase(),
          );

          const valueToSet = matchedType ? matchedType.name : this.doctorTypes[0].name;
          doctorTypeCtrl?.setValue(valueToSet, { emitEvent: false });

          if (this.mode === 'show') {
            doctorTypeCtrl?.disable({ emitEvent: false });
          } else if (this.mode === 'edit') {
            // Keep disabled initially, enable only if user changes department
            if (!this.userForm.get('departmentId')?.dirty) {
              doctorTypeCtrl?.disable({ emitEvent: false });
            } else {
              doctorTypeCtrl?.enable({ emitEvent: false });
            }
          }
        }
      },
      error: () => {
        this.doctorTypes = [];
        this.isLoadingDoctorTypes = false;
        doctorTypeCtrl?.disable({ emitEvent: false });
      },
=======
    const emailCtrl = this.userForm.get('email');

    [
      specialtyCtrl,
      licenseCtrl,
      doctorTypeCtrl,
      cinCtrl,
      dobCtrl,
      genderCtrl,
      addressCtrl,
      emailCtrl,
    ].forEach((ctrl) => {
      ctrl?.clearValidators();
      ctrl?.updateValueAndValidity();
    });

    if (role === 'PATIENT') {
      emailCtrl?.setValidators([Validators.email]);
    } else {
      emailCtrl?.setValidators([Validators.required, Validators.email]);
    }

    if (role === 'DOCTOR') {
      specialtyCtrl?.setValidators([Validators.required]);
      doctorTypeCtrl?.setValidators([Validators.required]);
      licenseCtrl?.setValidators([Validators.required, Validators.pattern(/^[A-Z0-9-]*$/)]);
    } else if (role === 'PATIENT') {
      cinCtrl?.setValidators([Validators.required, Validators.pattern(/^[A-Z0-9]{5,10}$/)]);
      dobCtrl?.setValidators([Validators.required]);
      genderCtrl?.setValidators([Validators.required]);
      addressCtrl?.setValidators([Validators.required, Validators.pattern(/^[^<>]*$/)]);
    }

    [
      specialtyCtrl,
      licenseCtrl,
      doctorTypeCtrl,
      cinCtrl,
      dobCtrl,
      genderCtrl,
      addressCtrl,
      emailCtrl,
    ].forEach((ctrl) => {
      ctrl?.updateValueAndValidity();
>>>>>>> 35085ccf459ed12f1c4bc8f8ece04afed6db66fa
    });
  }

  handleRoleChange(role: string) {
    const departmentCtrl = this.userForm.get('departmentId');
    const doctorTypeCtrl = this.userForm.get('grade');
    const existingDepartmentId = this.userData?.departmentId;
    const userRecord = this.userData as
      (UserDTO & { specialty?: string; speciality?: string; grade?: string }) | null;
    const existingSpecialty = userRecord?.specialty || userRecord?.speciality;

    this.doctorTypes = [];
    this.departments = [];

    if (role !== 'DOCTOR') {
      departmentCtrl?.reset();
      doctorTypeCtrl?.reset();
      departmentCtrl?.disable();
      doctorTypeCtrl?.disable();
      return;
    }

    this.isLoadingDepartments = true;
    this.departmentService.getDepartments(0, 100, '', '').subscribe({
      next: (response: any) => {
        const items = response.data?.items || response.data || [];
        this.departments = items;

        if (
          existingSpecialty &&
          !this.departments.some(
            (department) =>
              department.name.trim().toLowerCase() === existingSpecialty.trim().toLowerCase(),
          )
        ) {
          this.departments.unshift({
            id: existingDepartmentId ?? -1,
            name: existingSpecialty,
            description: '',
            status: 'ACTIVE',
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

          if (this.mode !== 'show') {
            departmentCtrl?.enable({ emitEvent: false });
            if (this.mode === 'edit') {
              doctorTypeCtrl?.disable({ emitEvent: false });
            }
          }
          this.loadDoctorTypes(departmentName);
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
    const userRecord = this.userData as (UserDTO & { grade?: string; doctorType?: string }) | null;
    const existingDoctorType = userRecord?.grade || userRecord?.doctorType;

    this.doctorTypes = [];
    if (!departmentName) {
      doctorTypeCtrl?.setValue('', { emitEvent: false });
      doctorTypeCtrl?.disable({ emitEvent: false });
      return;
    }

    this.isLoadingDoctorTypes = true;
    this.doctorService.getDoctorTypes(departmentName).subscribe({
      next: (response: { data: DoctorTypeDTO[] }) => {
        let fetchedTypes = response.data || [];

        if (
          existingDoctorType &&
          !fetchedTypes.some(
            (dt) => dt.name.trim().toLowerCase() === existingDoctorType.trim().toLowerCase(),
          )
        ) {
          fetchedTypes.unshift({ id: -1, name: existingDoctorType });
        }

        this.doctorTypes = fetchedTypes;
        this.isLoadingDoctorTypes = false;

        if (this.doctorTypes.length > 0) {
          const matchedType = this.doctorTypes.find(
            (dt) => dt.name.trim().toLowerCase() === existingDoctorType?.trim().toLowerCase(),
          );

          const valueToSet = matchedType ? matchedType.name : this.doctorTypes[0].name;
          doctorTypeCtrl?.setValue(valueToSet, { emitEvent: false });

          if (this.mode === 'show') {
            doctorTypeCtrl?.disable({ emitEvent: false });
          } else if (this.mode === 'edit') {
            if (!this.userForm.get('departmentId')?.dirty) {
              doctorTypeCtrl?.disable({ emitEvent: false });
            } else {
              doctorTypeCtrl?.enable({ emitEvent: false });
            }
          } else if (this.mode === 'create') {
            doctorTypeCtrl?.enable({ emitEvent: false });
          }
        } else {
          doctorTypeCtrl?.setValue('', { emitEvent: false });
          doctorTypeCtrl?.disable({ emitEvent: false });
        }
      },
      error: () => {
        this.doctorTypes = [];
        this.isLoadingDoctorTypes = false;
        doctorTypeCtrl?.setValue('', { emitEvent: false });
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

<<<<<<< HEAD
=======
        if (!payload.grade || payload.grade.trim() === '') {
          toast.error('Cannot create doctor: No grades available for this specialty.');
          return;
        }

>>>>>>> 35085ccf459ed12f1c4bc8f8ece04afed6db66fa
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
