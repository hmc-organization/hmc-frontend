import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { LucideAngularModule, LoaderCircle, KeyRound } from 'lucide-angular';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmInputImports } from '@spartan-ng/helm/input';
import { HlmLabelImports } from '@spartan-ng/helm/label';
import { ThemeService } from '../../../core/services/theme/theme.service';
import { AuthService } from '../../../core/services/auth/auth';
import { toast } from '@spartan-ng/brain/sonner';

@Component({
  selector: 'app-forgot-password',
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
  templateUrl: './forgot-password.component.html',
})
export class ForgotPasswordComponent {
  private fb = inject(FormBuilder);
  private authService = inject(AuthService);
  public themeService = inject(ThemeService);

  isLoading = signal(false);
  isSubmitted = false;

  readonly loaderIcon = LoaderCircle;
  readonly keyIcon = KeyRound;

  forgotForm: FormGroup = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
  });

  get email() {
    return this.forgotForm.get('email');
  }

  onSubmit() {
    if (this.forgotForm.valid) {
      this.isLoading.set(true);
      const emailVal = this.forgotForm.get('email')?.value;

      this.authService.forgotPassword(emailVal).subscribe({
        next: (res: any) => {
          this.isLoading.set(false);
          this.isSubmitted = true;
          toast.success(res.message || 'Reset link sent successfully!');
        },
        error: (err) => {
          this.isLoading.set(false);
          const errorMsg = err.error?.message || 'Email not found in our database!';
          toast.error(errorMsg);
        },
      });
    } else {
      this.forgotForm.markAllAsTouched();
    }
  }
}
