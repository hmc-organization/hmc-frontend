import { Component, inject, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { LucideAngularModule, Eye, EyeOff, LoaderCircle } from 'lucide-angular';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmInputImports } from '@spartan-ng/helm/input';
import { HlmLabelImports } from '@spartan-ng/helm/label';
import { AuthService } from '../../../core/services/auth/auth';
import { ThemeService } from '../../../core/services/theme/theme.service';
import { toast } from '@spartan-ng/brain/sonner';

@Component({
  selector: 'app-reset-password',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    ReactiveFormsModule,
    LucideAngularModule,
    HlmButtonImports,
    HlmInputImports,
    HlmLabelImports,
  ],
  templateUrl: './reset-password.component.html',
})
export class ResetPasswordComponent {
  private fb = inject(FormBuilder);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private authService = inject(AuthService);
  public themeService = inject(ThemeService);

  showPassword = false;
  isLoading = signal(false);
  isSuccess = false;
  token: string | null = null;

  readonly eyeIcon = Eye;
  readonly eyeOffIcon = EyeOff;
  readonly loaderIcon = LoaderCircle;

  resetForm: FormGroup = this.fb.group(
    {
      newPassword: [
        '',
        [Validators.required, Validators.minLength(8), Validators.pattern(/^[^<>]*$/)],
      ],
      confirmPassword: ['', Validators.required],
    },
    { validators: this.passwordMatchValidator },
  );

  passwordMatchValidator(g: FormGroup) {
    return g.get('newPassword')?.value === g.get('confirmPassword')?.value
      ? null
      : { mismatch: true };
  }

  get newPassword() {
    return this.resetForm.get('newPassword');
  }
  get confirmPassword() {
    return this.resetForm.get('confirmPassword');
  }

  constructor() {
    this.token = this.route.snapshot.queryParamMap.get('token');
  }

  togglePasswordVisibility() {
    this.showPassword = !this.showPassword;
  }

  onSubmit() {
    if (this.resetForm.valid && this.token) {
      this.isLoading.set(true);
      const newPassword = this.resetForm.get('newPassword')?.value;
<<<<<<< HEAD

      this.authService.resetPassword(this.token, newPassword).subscribe({
=======
      const confirmPassword = this.resetForm.get('confirmPassword')?.value;

      this.authService.resetPassword(this.token, newPassword, confirmPassword).subscribe({
>>>>>>> 35085ccf459ed12f1c4bc8f8ece04afed6db66fa
        next: (res: any) => {
          this.isLoading.set(false);
          this.isSuccess = true;
          toast.success(res.message || 'Password reset successfully!');
          setTimeout(() => this.router.navigate(['/login']), 2000);
        },
        error: (err) => {
          this.isLoading.set(false);
          const errorMsg =
            err.error?.message || 'Password reset failed. Token may be invalid or expired.';
          toast.error(errorMsg);
          setTimeout(() => this.router.navigate(['/forgot-password']), 2000);
        },
      });
    } else {
      this.resetForm.markAllAsTouched();
<<<<<<< HEAD
=======
      if (this.resetForm.errors?.['mismatch']) {
        toast.error('Passwords do not match!');
      }
>>>>>>> 35085ccf459ed12f1c4bc8f8ece04afed6db66fa
      if (!this.token) {
        toast.error('Invalid or missing reset token.');
      }
    }
  }
}
