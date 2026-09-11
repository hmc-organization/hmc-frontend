import { FormsModule } from '@angular/forms';
import {
  ChangeDetectionStrategy,
  Component,
  inject,
  signal,
  OnInit
} from '@angular/core';

import {
  LucideAngularModule,
  UserRound,
  LockKeyhole,
  PanelLeft,
  Bell,
  Moon,
  Cpu,
  Mail,
  Phone,
  Save,
  Shield,
} from 'lucide-angular';

import { HeaderService } from '../../core/services/header/header';
import { AuthService } from '../../core/services/auth/auth';

@Component({
  selector: 'app-settings',
  standalone: true,
  imports: [
    LucideAngularModule,
    FormsModule
  ],
  templateUrl: './settings.component.html',
  styleUrl: './settings.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class SettingsComponent implements OnInit {

  // ==============================
  // Services
  // ==============================

  private headerService = inject(HeaderService);
  public authService = inject(AuthService);

  // ==============================
  // Icons
  // ==============================

  readonly userIcon = UserRound;
  readonly securityIcon = LockKeyhole;
  readonly panelIcon = PanelLeft;
  readonly bellIcon = Bell;
  readonly moonIcon = Moon;
  readonly cpuIcon = Cpu;
  readonly mailIcon = Mail;
  readonly phoneIcon = Phone;
  readonly saveIcon = Save;
  readonly shieldIcon = Shield;   // ✅ Shield au lieu de ShieldCheck

  // ==============================
  // Active Section
  // ==============================

  readonly activeSection = signal<'profile' | 'security'>('security'); // ✅ 'security' par défaut

  // ==============================
  // User Data
  // ==============================

  fullName = 'John Doe';
  email = 'john@example.com';
  phone = '+212 6 12 34 56 78';
  nationalId = 'XY90210';
  notifications = signal(true);

  // ==============================
  // Password Fields
  // ==============================

  currentPassword = '';
  newPassword = '';
  confirmPassword = '';

  // ==============================
  // 2FA State
  // ==============================

  is2FAEnabled = signal(false);

  // ==============================
  // Lifecycle Hooks
  // ==============================

  ngOnInit(): void {
    this.headerService.setHeader(
      'Settings',
      'Manage your profile, security & preferences'
    );

    this.loadUserData();
  }

  // ==============================
  // Load User Data
  // ==============================

  private loadUserData(): void {
    const user = this.authService.getCurrentUser();

    if (user) {
      this.fullName = user.name || 'John Doe';
      this.email = user.email || 'john@example.com';
      this.phone = user.phone || '+212 6 12 34 56 78';
      this.nationalId = user.nationalId || 'XY90210';
    }
  }

  // ==============================
  // Get User Initials
  // ==============================

  getInitials(): string {
    if (!this.fullName) return 'JD';
    const parts = this.fullName.trim().split(/\s+/);
    if (parts.length >= 2) {
      return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return parts[0].substring(0, 2).toUpperCase();
  }

  // ==============================
  // Change Section
  // ==============================

  setSection(section: 'profile' | 'security'): void {
    this.activeSection.set(section);
  }

  // ==============================
  // Save Profile Changes
  // ==============================

  saveChanges(): void {
    // Validation
    if (!this.fullName.trim()) {
      alert('Please enter your full name');
      return;
    }
    if (!this.email.trim()) {
      alert('Please enter your email');
      return;
    }
    if (!this.phone.trim()) {
      alert('Please enter your phone number');
      return;
    }

    const currentUser = this.authService.getCurrentUser();

    if (!currentUser) {
      alert('User not found. Please log in again.');
      return;
    }

    const updatedUser = {
      ...currentUser,
      name: this.fullName,
      email: this.email,
      phone: this.phone,
      nationalId: this.nationalId,
    };

    console.log('✅ Profile saved:', updatedUser);
    // this.authService.updateCurrentUser(updatedUser);
    alert('✅ Changes saved successfully!');
  }

  // ==============================
  // Change Photo
  // ==============================

  changePhoto(): void {
    console.log('Change photo clicked');
    // TODO: Implémenter l'upload de photo
  }

  // ==============================
  // Update Password
  // ==============================

  updatePassword(): void {
    // Validation
    if (!this.currentPassword) {
      alert('Please enter your current password');
      return;
    }
    if (this.newPassword.length < 6) {
      alert('New password must be at least 6 characters');
      return;
    }
    if (this.newPassword !== this.confirmPassword) {
      alert('Passwords do not match');
      return;
    }

    console.log('✅ Password updated');
    alert('✅ Password updated successfully!');

    // Reset fields
    this.currentPassword = '';
    this.newPassword = '';
    this.confirmPassword = '';
  }

  // ==============================
  // Toggle 2FA
  // ==============================

  toggle2FA(): void {
    this.is2FAEnabled.update(value => !value);
    console.log('2FA:', this.is2FAEnabled() ? 'Enabled' : 'Disabled');

    if (this.is2FAEnabled()) {
      alert('✅ Two-Factor Authentication enabled!');
    } else {
      alert('⚠️ Two-Factor Authentication disabled');
    }
  }
}
