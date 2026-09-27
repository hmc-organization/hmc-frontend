import {
  Component,
  EventEmitter,
  Input,
  OnChanges,
  Output,
  SimpleChanges,
  inject,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { LucideAngularModule, X, UserPlus, User, PenSquare, Save } from 'lucide-angular';
import { PatientRegistrationRequest } from '../../../../core/services/patient/patient';
import { UserDTO } from '../../../../core/services/user/user.dto';

@Component({
  selector: 'app-patient-form-modal',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, LucideAngularModule],
  templateUrl: './patient-form-modal.html',
})
export class PatientFormModalComponent implements OnChanges {
  private formBuilder = inject(FormBuilder);

  @Input() isOpen = false;
  @Input() mode: 'create' | 'show' | 'edit' = 'create';
  @Input() patientData: UserDTO | null = null;
  @Input() isSaving = false;

  @Output() close = new EventEmitter<void>();
  @Output() submitForm = new EventEmitter<PatientRegistrationRequest>();

  readonly closeIcon = X;
  readonly iconCreate = UserPlus;
  readonly iconEdit = PenSquare;
  readonly iconView = User;
  readonly iconSave = Save;

  patientForm = this.formBuilder.group({
    firstName: [
      '',
      [Validators.required, Validators.minLength(2), Validators.pattern(/^[a-zA-ZÀ-ÿ\s'-]+$/)],
    ],
    lastName: [
      '',
      [Validators.required, Validators.minLength(2), Validators.pattern(/^[a-zA-ZÀ-ÿ\s'-]+$/)],
    ],
    phone: ['', [Validators.required, Validators.pattern(/^\+?212[0-9]{9}$|^0[67][0-9]{8}$/)]],
    email: [
      '',
      [Validators.email, Validators.pattern(/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/)],
    ],
    cin: ['', [Validators.required, Validators.pattern(/^[A-Za-z]+[0-9]{1,15}$/)]],
    dateOfBirth: ['', Validators.required],
    gender: [''],
    address: ['', Validators.pattern(/^[^<>]*$/)],
  });

  ngOnChanges(changes: SimpleChanges) {
    if (changes['isOpen']?.currentValue || changes['patientData'] || changes['mode']) {
      this.initializeForm();
    }
  }

  private initializeForm() {
    this.patientForm.reset({ gender: '' });
    this.patientForm.enable();

    if (this.mode === 'create') {
      return;
    }

    const patient = this.patientData;
    this.patientForm.patchValue({
      firstName: patient?.firstName || '',
      lastName: patient?.lastName || '',
      phone: patient?.phone || '',
      email: patient?.email || '',
      cin: patient?.cin || '',
      dateOfBirth: patient?.dateOfBirth || '',
      gender: patient?.gender || '',
      address: patient?.address || '',
    });

    if (this.mode === 'show') {
      this.patientForm.disable();
      return;
    }

    if (this.mode === 'edit') {
      this.patientForm.controls.phone.disable();
      this.patientForm.controls.cin.disable();

      if (patient?.email && patient.email.trim() !== '') {
        this.patientForm.controls.email.disable();
      }
    }
  }

  fieldInvalid(field: string) {
    const control = this.patientForm.get(field);
    return !!control && control.invalid && (control.dirty || control.touched);
  }

  submit() {
    if (this.mode === 'show') {
      this.close.emit();
      return;
    }
    if (this.patientForm.invalid) {
      this.patientForm.markAllAsTouched();
      return;
    }

    const value = this.patientForm.getRawValue();
    this.submitForm.emit({
      firstName: value.firstName!.trim(),
      lastName: value.lastName!.trim(),
      phone: value.phone!.trim(),
      email: value.email && value.email.trim() !== '' ? value.email.trim() : undefined,
      cin: value.cin!.trim().toUpperCase(),
      dateOfBirth: value.dateOfBirth!,
      gender: value.gender && value.gender !== '' ? (value.gender as 'MALE' | 'FEMALE') : undefined,
      address: value.address && value.address.trim() !== '' ? value.address.trim() : undefined,
    });
  }
}
