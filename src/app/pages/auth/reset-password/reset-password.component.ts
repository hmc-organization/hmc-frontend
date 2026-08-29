import { Component, inject, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { LucideAngularModule, Eye, EyeOff, LoaderCircle } from 'lucide-angular';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmInputImports } from '@spartan-ng/helm/input';
import { HlmLabelImports } from '@spartan-ng/helm/label';
import { ThemeService } from '../../../core/services/theme/theme.service';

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
  public themeService = inject(ThemeService);

  showPassword = false;
  isLoading = signal(false);
  isSuccess = false;
  token: string | null = null;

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

  constructor() {
    this.token = this.route.snapshot.queryParamMap.get('token');
  }

  togglePasswordVisibility() {
    this.showPassword = !this.showPassword;
  }

  onSubmit() {
    if (this.resetForm.valid && this.token) {
      this.isLoading.set(true);
      setTimeout(() => {
        this.isLoading.set(false);
        this.isSuccess = true;
        setTimeout(() => this.router.navigate(['/login']), 2000);
      }, 1500);
    }
  }
}
