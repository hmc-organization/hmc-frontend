import { Component, inject, signal, OnInit } from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators,
  AbstractControl,
  ValidationErrors,
} from '@angular/forms';
import { CommonModule } from '@angular/common';
import { LucideAngularModule, LockKeyhole, Eye, EyeOff, Loader } from 'lucide-angular';
import { HlmAlertDialogImports } from '@spartan-ng/helm/alert-dialog';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { toast } from '@spartan-ng/brain/sonner';
import { UserService } from '../../../../core/services/user/user';
import { AuthService } from '../../../../core/services/auth/auth';

@Component({
  selector: 'app-security-settings',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    LucideAngularModule,
    HlmAlertDialogImports,
    HlmButtonImports,
  ],
  templateUrl: './security-settings.html',
})
export class SecuritySettingsComponent implements OnInit {
  private fb = inject(FormBuilder);
  private userService = inject(UserService);
  private authService = inject(AuthService);

  readonly securityIcon = LockKeyhole;
  readonly eyeIcon = Eye;
  readonly eyeOffIcon = EyeOff;
  readonly loaderIcon = Loader;

  userId: number | null = null;
  is2FAEnabled = signal(false);
  isSaving = signal(false);
<<<<<<< HEAD
=======
  isToggling2FA = signal(false);
>>>>>>> 35085ccf459ed12f1c4bc8f8ece04afed6db66fa

  showCurrentPassword = false;
  showNewPassword = false;
  showConfirmPassword = false;

  qrCodeUrl: string | null = null;
  manualSecret: string | null = null;

  passwordForm: FormGroup = this.fb.group(
    {
      currentPassword: ['', Validators.required],
      newPassword: [
        '',
        [Validators.required, Validators.minLength(8), Validators.pattern(/^[^<>]*$/)],
      ],
      confirmPassword: ['', Validators.required],
    },
    { validators: this.passwordMatchValidator },
  );

  ngOnInit() {
    const user = this.authService.getCurrentUser();
    if (user && user.id) {
      this.userId = user.id;
      this.userService.getUserById(this.userId!).subscribe({
        next: (res) => this.is2FAEnabled.set(res.data.is2FaEnabled),
      });
    }
  }

  passwordMatchValidator(control: AbstractControl): ValidationErrors | null {
    const newPassword = control.get('newPassword')?.value;
    const confirmPassword = control.get('confirmPassword')?.value;
    if (newPassword && confirmPassword && newPassword !== confirmPassword)
      return { passwordMismatch: true };
    return null;
  }

  get currentPassword() {
    return this.passwordForm.get('currentPassword');
  }
  get newPassword() {
    return this.passwordForm.get('newPassword');
  }
  get confirmPassword() {
    return this.passwordForm.get('confirmPassword');
  }

  toggleVisibility(field: 'current' | 'new' | 'confirm') {
    if (field === 'current') this.showCurrentPassword = !this.showCurrentPassword;
    if (field === 'new') this.showNewPassword = !this.showNewPassword;
    if (field === 'confirm') this.showConfirmPassword = !this.showConfirmPassword;
  }

  updatePassword() {
    if (this.passwordForm.invalid) {
      this.passwordForm.markAllAsTouched();
      toast.warning('Please check the password fields for errors.');
      return;
    }
    if (!this.userId) return;

    this.isSaving.set(true);
    const payload = {
      currentPassword: this.passwordForm.value.currentPassword,
      newPassword: this.passwordForm.value.newPassword,
      confirmPassword: this.passwordForm.value.confirmPassword,
    };

    this.userService.changePassword(this.userId, payload).subscribe({
      next: () => {
        toast.success('Password updated successfully!');
        this.passwordForm.reset();
        this.showCurrentPassword = false;
        this.showNewPassword = false;
        this.showConfirmPassword = false;
        this.isSaving.set(false);
      },
      error: (err: any) => {
        toast.error(err.error?.message || 'Failed to update password.');
        this.isSaving.set(false);
      },
    });
  }

  confirmToggle2FA(dialogRef: any) {
<<<<<<< HEAD
    if (!this.userId) return;
=======
    if (!this.userId || this.isToggling2FA()) return;

    this.isToggling2FA.set(true);
>>>>>>> 35085ccf459ed12f1c4bc8f8ece04afed6db66fa

    this.userService.toggle2FA(this.userId!).subscribe({
      next: (res: any) => {
        const data = res.data;
        this.is2FAEnabled.set(data.enabled);

        if (data.enabled) {
          this.qrCodeUrl = data.qrCode;
          this.manualSecret = data.secret;
          toast.success('2FA has been enabled. Please scan the QR code!');
        } else {
          this.qrCodeUrl = null;
          this.manualSecret = null;
          toast.success('2FA has been disabled.');
        }

<<<<<<< HEAD
=======
        this.isToggling2FA.set(false);
>>>>>>> 35085ccf459ed12f1c4bc8f8ece04afed6db66fa
        if (dialogRef && typeof dialogRef.close === 'function') {
          dialogRef.close();
        }
      },
      error: (err: any) => {
        toast.error('Failed to toggle 2FA');
<<<<<<< HEAD
=======
        this.isToggling2FA.set(false);
>>>>>>> 35085ccf459ed12f1c4bc8f8ece04afed6db66fa
        if (dialogRef && typeof dialogRef.close === 'function') {
          dialogRef.close();
        }
      },
    });
  }
}
