import { Component, inject, signal, AfterViewInit } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { EyeIcon, EyeOffIcon, LoaderCircleIcon, LucideAngularModule } from 'lucide-angular';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmInputImports } from '@spartan-ng/helm/input';
import { HlmLabelImports } from '@spartan-ng/helm/label';
import { AuthService } from '../../../core/services/auth/auth';
import { ThemeService } from '../../../core/services/theme/theme.service';
import { toast } from '@spartan-ng/brain/sonner';
import { environment } from '../../../../environments/environment.development';

declare var google: any;

@Component({
  selector: 'app-login',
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
  templateUrl: './login.component.html',
})
export class LoginComponent implements AfterViewInit {
  private fb = inject(FormBuilder);
  private authService = inject(AuthService);
  private router = inject(Router);
  public themeService = inject(ThemeService);

  showPassword = false;
  isLoading = signal(false);

  readonly eyeIcon = EyeIcon;
  readonly eyeOffIcon = EyeOffIcon;
  readonly loaderIcon = LoaderCircleIcon;

  loginForm: FormGroup = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(8)]],
  });

  get email() {
    return this.loginForm.get('email');
  }
  get password() {
    return this.loginForm.get('password');
  }

  togglePasswordVisibility() {
    this.showPassword = !this.showPassword;
  }

  ngAfterViewInit() {
    if (typeof google !== 'undefined') {
      try {
        google.accounts.id.initialize({
          client_id: environment.googleClientId,
          callback: (resp: any) => this.handleGoogleResponse(resp),
          auto_select: false,
          cancel_on_tap_outside: true,
        });

        const googleBtnElem = document.getElementById('google-btn');
        if (googleBtnElem) {
          google.accounts.id.renderButton(googleBtnElem, {
            theme: 'outline',
            size: 'large',
            width: '380',
            text: 'signin_with',
          });
        }
      } catch (e) {
        console.error('Google Auth Init Error:', e);
      }
    }
  }

  handleGoogleResponse(response: any) {
    const idToken = response.credential;
    if (!idToken) {
      toast.error('Google login failed: No token received.');
      return;
    }

    this.isLoading.set(true);
    this.authService.googleLogin(idToken).subscribe({
      next: (res) => {
        this.isLoading.set(false);
        this.authService.saveToken(res.data.token);

        const currentUser = this.authService.getCurrentUser();
        if (currentUser && currentUser.requiresPasswordSetup) {
          this.router.navigate(['/complete-profile']);
        } else {
          toast.success('Welcome back!');
          this.router.navigate(['/overview']);
        }
      },
      error: (err) => {
        this.isLoading.set(false);
        toast.error('Google authentication failed on server.');
      },
    });
  }

  onSubmit() {
    if (this.loginForm.valid) {
      this.isLoading.set(true);
      this.authService.login(this.loginForm.value).subscribe({
        next: (response) => {
          this.isLoading.set(false);
          toast.success(response.message);
          this.authService.saveToken(response.data.token);
          this.router.navigate(['/overview']);
        },
        error: (err) => {
          this.isLoading.set(false);
          toast.error(err.error?.message || 'Login failed.');
        },
      });
    } else {
      this.loginForm.markAllAsTouched();
    }
  }
}
