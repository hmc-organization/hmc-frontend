import { Component, inject, OnInit, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { CommonModule } from '@angular/common';

import { LucideAngularModule, Eye, EyeOff, LoaderCircle } from 'lucide-angular';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmInputImports } from '@spartan-ng/helm/input';
import { HlmLabelImports } from '@spartan-ng/helm/label';

import { BrnSelectImports } from '@spartan-ng/brain/select';
import { HlmSelectImports } from '@spartan-ng/helm/select';

import { AuthService } from '../../../../core/services/auth';
import { toast } from '@spartan-ng/brain/sonner';
import { finalize } from 'rxjs';

import { futureDateValidator } from '../../../../core/validators/date.validators';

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
    BrnSelectImports,
    HlmSelectImports,
  ],
  templateUrl: './register.component.html',
})
export class RegisterComponent implements OnInit {
  private fb = inject(FormBuilder);
  private authService = inject(AuthService);
  private router = inject(Router);

  isDarkMode = false;
  showPassword = false;
  isLoading = signal(false);

  todayDate = new Date().toISOString().split('T')[0];

  readonly eyeIcon = Eye;
  readonly eyeOffIcon = EyeOff;
  readonly loaderIcon = LoaderCircle;

  registerForm: FormGroup = this.fb.group({
    firstName: ['', [Validators.required, Validators.minLength(2)]],
    lastName: ['', [Validators.required, Validators.minLength(2)]],
    cin: ['', Validators.required],
    dateOfBirth: ['', [Validators.required, futureDateValidator()]],
    gender: ['MALE', Validators.required],
    phone: ['', [Validators.required, Validators.pattern(/^(?:\+212|0)[567]\d{8}$/)]],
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
  get gender() {
    return this.registerForm.get('gender');
  }
  get phone() {
    return this.registerForm.get('phone');
  }
  get email() {
    return this.registerForm.get('email');
  }
  get password() {
    return this.registerForm.get('password');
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
    if (this.registerForm.valid) {
      this.isLoading.set(true);

      const formValue = { ...this.registerForm.value };

      if (formValue.phone.startsWith('0')) {
        formValue.phone = '+212' + formValue.phone.substring(1);
      }

      this.authService
        .register(formValue)
        .pipe(
          finalize(() => {
            this.isLoading.set(false);
          }),
        )
        .subscribe({
          next: (response) => {
            toast.success('Account created successfully!');
            this.router.navigate(['/login']);
          },
          error: (err) => {
            const errorMsg = err.error?.message || 'Registration failed. Please try again.';
            toast.error(errorMsg);
          },
        });
    } else {
      this.registerForm.markAllAsTouched();
      toast.warning('Please fill in all required fields correctly.');
    }
  }
}
