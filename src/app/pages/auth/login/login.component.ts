import { Component, inject, signal, AfterViewInit, NgZone } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import {
  FormBuilder,
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { CommonModule } from '@angular/common';
import { EyeIcon, EyeOffIcon, LoaderCircleIcon, LucideAngularModule } from 'lucide-angular';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmInputImports } from '@spartan-ng/helm/input';
import { HlmLabelImports } from '@spartan-ng/helm/label';
import { BrnInputOtpImports } from '@spartan-ng/brain/input-otp';
import { HlmInputOtpImports } from '@spartan-ng/helm/input-otp';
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
    FormsModule,
    ReactiveFormsModule,
    LucideAngularModule,
    HlmButtonImports,
    HlmInputImports,
    HlmLabelImports,
    BrnInputOtpImports,
    HlmInputOtpImports,
  ],
  templateUrl: './login.component.html',
})
export class LoginComponent implements AfterViewInit {
  private fb = inject(FormBuilder);
  private authService = inject(AuthService);
  private router = inject(Router);
  public themeService = inject(ThemeService);
  private ngZone = inject(NgZone);

  showPassword = false;
  isLoading = signal(false);

  is2FaStep = signal(false);
  userIdFor2Fa: number | null = null;
  twoFaCode = '';

  readonly eyeIcon = EyeIcon;
  readonly eyeOffIcon = EyeOffIcon;
  readonly loaderIcon = LoaderCircleIcon;

  loginForm: FormGroup = this.fb.group({
<<<<<<< HEAD
    email: ['', [Validators.required, Validators.email]],
=======
    identifier: ['', [Validators.required]],
>>>>>>> 35085ccf459ed12f1c4bc8f8ece04afed6db66fa
    password: ['', [Validators.required, Validators.minLength(8)]],
  });

  get identifier() {
    return this.loginForm.get('identifier');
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
        this.ngZone.run(() => {
          if (currentUser && currentUser.requiresPasswordSetup) {
            this.router.navigate(['/complete-profile']);
          } else {
            toast.success('Welcome back!');
            this.router.navigate(['/overview']);
          }
        });
      },
      error: () => {
        this.isLoading.set(false);
        toast.error('Google authentication failed on server.');
      },
    });
  }

  onSubmit() {
    if (this.loginForm.valid) {
      this.isLoading.set(true);
      this.authService.login(this.loginForm.value).subscribe({
        next: (response: any) => {
          this.isLoading.set(false);

          if (response.data.is2FaRequired) {
            this.is2FaStep.set(true);
            this.userIdFor2Fa = response.data.userId;
            toast.info('Please enter your 2FA Authentication code.');
          } else {
            this.authService.saveToken(response.data.token);
            toast.success('Welcome back!');
            this.ngZone.run(() => {
              this.router.navigate(['/overview']);
            });
          }
        },
        error: (err) => {
          this.isLoading.set(false);
<<<<<<< HEAD
          toast.error(err.error?.message || 'Login failed.');
=======
          if (err.status !== 429) {
            toast.error(err.error?.message || 'Login failed.');
          }
          this.loginForm.get('password')?.reset();
>>>>>>> 35085ccf459ed12f1c4bc8f8ece04afed6db66fa
        },
      });
    }
  }

  onOtpChange(value: string) {
    this.twoFaCode = value;
    if (this.twoFaCode && this.twoFaCode.length === 6 && !this.isLoading()) {
      this.isLoading.set(true);
      setTimeout(() => {
        this.verify2FaCode();
      }, 300);
    }
  }

  verify2FaCode() {
    if (!this.twoFaCode || this.twoFaCode.length < 6) return;
    this.isLoading.set(true);

    this.authService.verify2FA({ userId: this.userIdFor2Fa!, code: this.twoFaCode }).subscribe({
      next: (res) => {
        this.isLoading.set(false);
        this.authService.saveToken(res.data.token);
        toast.success('2FA Verified! Welcome back.');
        this.ngZone.run(() => {
          this.router.navigate(['/overview']);
        });
      },
      error: (err) => {
        this.isLoading.set(false);
        toast.error(err.error?.message || 'Invalid 2FA Code.');
        this.twoFaCode = '';
      },
    });
  }
}
