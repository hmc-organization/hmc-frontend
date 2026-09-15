import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { LucideAngularModule, Eye, EyeOff, LoaderCircle } from 'lucide-angular';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmInputImports } from '@spartan-ng/helm/input';
import { HlmLabelImports } from '@spartan-ng/helm/label';
import { HlmSelectImports } from '@spartan-ng/helm/select';
import { AuthService } from '../../../core/services/auth/auth';
import { ThemeService } from '../../../core/services/theme/theme.service';
import { toast } from '@spartan-ng/brain/sonner';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    ReactiveFormsModule,
    LucideAngularModule,
    HlmButtonImports,
    HlmInputImports,
    HlmLabelImports,
    HlmSelectImports,
  ],
  templateUrl: './register.component.html',
})
export class RegisterComponent {
  private fb = inject(FormBuilder);
  private authService = inject(AuthService);
  private router = inject(Router);
  public themeService = inject(ThemeService);

  showPassword = false;
  isLoading = signal(false);
  todayDate = new Date().toISOString().split('T')[0];

  readonly eyeIcon = Eye;
  readonly eyeOffIcon = EyeOff;
  readonly loaderIcon = LoaderCircle;

  registerForm: FormGroup = this.fb.group({
    firstName: ['', [Validators.required, Validators.pattern(/^[a-zA-ZÀ-ÿ\s'-]+$/)]],
    lastName: ['', [Validators.required, Validators.pattern(/^[a-zA-ZÀ-ÿ\s'-]+$/)]],
    cin: ['', [Validators.required, Validators.pattern(/^[A-Z0-9]{5,10}$/)]],
    dateOfBirth: ['', [Validators.required]],
    phone: ['', [Validators.required, Validators.pattern(/^\+?212[0-9]{9}$|^0[67][0-9]{8}$/)]],
    gender: ['', Validators.required],
    email: [
      '',
      [
        Validators.required,
        Validators.email,
        Validators.pattern(/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/),
      ],
    ],
    password: ['', [Validators.required, Validators.minLength(8), Validators.pattern(/^[^<>]*$/)]],
  });

  get firstName() {
    return this.registerForm.get('firstName');
  }
  get lastName() {
    return this.registerForm.get('lastName');
  }
  get cin() {
    return this.registerForm.get('cin');
  }
  get dateOfBirth() {
    return this.registerForm.get('dateOfBirth');
  }
  get phone() {
    return this.registerForm.get('phone');
  }
  get gender() {
    return this.registerForm.get('gender');
  }
  get email() {
    return this.registerForm.get('email');
  }
  get password() {
    return this.registerForm.get('password');
  }

  togglePasswordVisibility() {
    this.showPassword = !this.showPassword;
  }

  onSubmit() {
    if (this.registerForm.valid) {
      this.isLoading.set(true);

      this.authService.register(this.registerForm.value).subscribe({
        next: (response: any) => {
          this.isLoading.set(false);
          toast.success(response.message || 'Account created successfully. Please login.');
          this.router.navigate(['/login']);
        },
        error: (err) => {
          this.isLoading.set(false);
          const errorMsg = err.error?.message || 'Registration failed.';
          toast.error(errorMsg);
        },
      });
    } else {
      this.registerForm.markAllAsTouched();
      toast.warning('Please fill in all required fields correctly.');
    }
  }
}
