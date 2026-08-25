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
import { LucideAngularModule, X } from 'lucide-angular';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmFieldImports } from '@spartan-ng/helm/field';
import { HlmInputImports } from '@spartan-ng/helm/input';
import { UserDTO } from '../../../../../core/services/user/user';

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
  @Input() mode: 'create' | 'edit' | 'show' = 'create';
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
      role: [this.userData?.role || 'PATIENT', [Validators.required]],
      specialty: [this.userData?.specialty || '—'],
      phone: [
        this.userData?.phone || '',
        [Validators.required, Validators.pattern(/^\+?[0-9\s-]{10,15}$/)],
      ],
      status: [this.userData?.status || 'ACTIVE', [Validators.required]],
      password: ['', this.mode === 'create' ? [Validators.required, Validators.minLength(6)] : []],
    });

    if (this.mode === 'show') {
      this.userForm.disable();
    } else {
      this.userForm.enable();
    }
  }

  get title() {
    switch (this.mode) {
      case 'create':
        return 'Add new user';
      case 'edit':
        return 'Edit user account';
      case 'show':
        return 'User details';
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
    }
  }

  onSave() {
    if (this.mode === 'show') {
      this.onClose();
      return;
    }

    if (this.userForm.valid) {
      this.submitForm.emit(this.userForm.value);
    } else {
      this.userForm.markAllAsTouched();
    }
  }

  onClose() {
    this.close.emit();
  }
}
