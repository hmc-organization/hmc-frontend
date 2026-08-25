import { Component, inject, OnInit, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { LucideAngularModule, Eye, EyeOff, LoaderCircle } from 'lucide-angular';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmInputImports } from '@spartan-ng/helm/input';
import { HlmLabelImports } from '@spartan-ng/helm/label';
import { toast } from '@spartan-ng/brain/sonner';
import { finalize } from 'rxjs';
import { AuthService } from '../../../core/services/auth/auth';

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
export class ResetPasswordComponent implements OnInit {
  private fb = inject(FormBuilder);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private authService = inject(AuthService);

  token: string = '';
  isSuccess = false;
  showPassword = false;
  isLoading = signal(false);

  isDarkMode = false;

  readonly eyeIcon = Eye;
  readonly eyeOffIcon = EyeOff;
  readonly loaderIcon = LoaderCircle;

  resetForm: FormGroup = this.fb.group({
    newPassword: [
      '',
      [Validators.required, Validators.minLength(8), Validators.pattern(/^[^<>]*$/)],
    ],
  });

  get newPassword() {
    return this.resetForm.get('newPassword');
  }

  ngOnInit() {
    if (typeof window !== 'undefined') {
      const isDark =
        document.documentElement.classList.contains('dark') ||
        localStorage.getItem('theme') === 'dark';
      this.isDarkMode = isDark;
      if (isDark) {
        document.documentElement.classList.add('dark');
      }
    }

    this.token = this.route.snapshot.queryParamMap.get('token') || '';
    if (!this.token) {
      toast.error('Invalid or missing reset token!');
    }
  }

  toggleTheme() {
    this.isDarkMode = !this.isDarkMode;
    if (this.isDarkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }

  togglePasswordVisibility() {
    this.showPassword = !this.showPassword;
  }

  onSubmit() {
    if (this.resetForm.valid && this.token) {
      this.isLoading.set(true);
      const newPasswordValue = this.resetForm.value.newPassword;

      this.authService
        .resetPassword(this.token, newPasswordValue)
        .pipe(finalize(() => this.isLoading.set(false)))
        .subscribe({
          next: () => {
            this.isSuccess = true;
            toast.success('Password updated successfully!');
            setTimeout(() => this.router.navigate(['/login']), 3000);
          },
          error: (err) => {
            const errorMsg =
              err.error?.message || 'Failed to reset password. Token may be expired.';
            toast.error(errorMsg);
          },
        });
    } else {
      this.resetForm.markAllAsTouched();
    }
  }
}
