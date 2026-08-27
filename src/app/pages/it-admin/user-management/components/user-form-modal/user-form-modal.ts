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
import { UserDTO } from '../../../../../core/services/user/user.dto';

@Component({
  selector: 'app-user-form-modal',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    LucideAngularModule,
    HlmFieldImports,
    HlmInputImports,
    HlmButtonImports,
  ],
  templateUrl: './user-form-modal.html',
})
export class UserFormModalComponent implements OnInit, OnChanges {
  private fb = inject(FormBuilder);

  @Input() isOpen = false;
  @Input() mode: 'create' | 'edit' | 'show' | 'reset-password' = 'create';
  @Input() userData: UserDTO | null = null;

  @Output() close = new EventEmitter<void>();
  @Output() submitForm = new EventEmitter<any>();

  CloseIcon = X;
  userForm!: FormGroup;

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
        firstName: [
          this.userData?.firstName || '',
          [Validators.required, Validators.minLength(2), Validators.pattern(/^[a-zA-ZÀ-ÿ\s'-]+$/)],
        ],
        lastName: [
          this.userData?.lastName || '',
          [Validators.required, Validators.minLength(2), Validators.pattern(/^[a-zA-ZÀ-ÿ\s'-]+$/)],
        ],
        email: [this.userData?.email || '', [Validators.required, Validators.email]],

        role: [
          { value: this.userData?.role || 'PATIENT', disabled: isRoleDisabled },
          [Validators.required],
        ],

        specialty: [this.userData?.specialty || '—'],
        phone: [
          this.userData?.phone || '',
          [Validators.required, Validators.pattern(/^\+?[0-9\s-]{10,15}$/)],
        ],
        status: [this.userData?.status || 'ACTIVE', [Validators.required]],
        password: [
          '',
          this.mode === 'create' ? [Validators.required, Validators.minLength(6)] : [],
        ],
      });
    }

    if (this.mode === 'show') {
      this.userForm.disable();
    } else {
      this.userForm.enable();
      if (this.mode === 'edit') {
        this.userForm.get('role')?.disable();
      }
    }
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
      this.submitForm.emit(this.userForm.getRawValue());
    } else {
      this.userForm.markAllAsTouched();
    }
  }

  onClose() {
    this.close.emit();
  }
}
