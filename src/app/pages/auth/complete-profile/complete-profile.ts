import { Component, inject, signal, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { EyeIcon, EyeOff, LoaderCircle, LucideAngularModule } from 'lucide-angular';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmInputImports } from '@spartan-ng/helm/input';
import { HlmLabelImports } from '@spartan-ng/helm/label';
import { HlmSelectImports } from '@spartan-ng/helm/select';
import { AuthService } from '../../../core/services/auth/auth';
import { ThemeService } from '../../../core/services/theme/theme.service';
import { toast } from '@spartan-ng/brain/sonner';

@Component({
  selector: 'app-complete-profile',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    LucideAngularModule,
    HlmButtonImports,
    HlmInputImports,
    HlmLabelImports,
    HlmSelectImports,
  ],
  templateUrl: './complete-profile.html',
})
export class CompleteProfileComponent implements OnInit {
  private fb = inject(FormBuilder);
  private authService = inject(AuthService);
  private router = inject(Router);
  public themeService = inject(ThemeService);

  showPassword = false;
  isLoading = signal(false);
  todayDate = new Date().toISOString().split('T')[0];
  userName = '';

  readonly eyeIcon = EyeIcon;
  readonly eyeOffIcon = EyeOff;
  readonly loaderIcon = LoaderCircle;

  completeProfileForm: FormGroup = this.fb.group({
<<<<<<< HEAD
    cin: ['', Validators.required],
=======
    cin: ['', [Validators.required, Validators.pattern(/^[A-Z0-9]{5,10}$/)]],
>>>>>>> 35085ccf459ed12f1c4bc8f8ece04afed6db66fa
    dateOfBirth: ['', Validators.required],
    phone: ['', [Validators.required, Validators.pattern(/^\+?212[0-9]{9}$|^0[67][0-9]{8}$/)]],
    gender: ['', Validators.required],
    newPassword: [
      '',
      [Validators.required, Validators.minLength(8), Validators.pattern(/^[^<>]*$/)],
    ],
  });

  ngOnInit() {
    const user = this.authService.getCurrentUser();
    if (user) {
      this.userName = user.name;
    }
  }

  get cin() {
    return this.completeProfileForm.get('cin');
  }
  get dateOfBirth() {
    return this.completeProfileForm.get('dateOfBirth');
  }
  get phone() {
    return this.completeProfileForm.get('phone');
  }
  get gender() {
    return this.completeProfileForm.get('gender');
  }
  get newPassword() {
    return this.completeProfileForm.get('newPassword');
  }

  togglePasswordVisibility() {
    this.showPassword = !this.showPassword;
  }

  onSubmit() {
    if (this.completeProfileForm.valid) {
      this.isLoading.set(true);

      this.authService.completeProfile(this.completeProfileForm.value).subscribe({
        next: (response) => {
          this.isLoading.set(false);
          this.authService.saveToken(response.data.token);
          toast.success('Profile completed successfully!');
          this.router.navigate(['/overview']);
        },
        error: (err) => {
          this.isLoading.set(false);
          const errorMsg = err.error?.message || 'Error updating profile.';
          toast.error(errorMsg);
        },
      });
    } else {
      this.completeProfileForm.markAllAsTouched();
      toast.warning('Please fill in all required fields correctly.');
    }
  }
<<<<<<< HEAD
=======
  cancelSetup() {
    this.authService.logout();
  }
>>>>>>> 35085ccf459ed12f1c4bc8f8ece04afed6db66fa
}
