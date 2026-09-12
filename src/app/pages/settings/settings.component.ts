import { FormsModule } from '@angular/forms';
import { ChangeDetectionStrategy, Component, inject, signal, OnInit } from '@angular/core';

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
  Upload,
  MapPin,
  Stethoscope,
  Briefcase,
} from 'lucide-angular';

import { HlmAlertDialogImports } from '@spartan-ng/helm/alert-dialog';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { toast } from '@spartan-ng/brain/sonner';

import { HeaderService } from '../../core/services/header/header';
import { AuthService } from '../../core/services/auth/auth';

@Component({
  selector: 'app-settings',
  standalone: true,
  imports: [LucideAngularModule, FormsModule, HlmAlertDialogImports, HlmButtonImports],
  templateUrl: './settings.component.html',
  styleUrl: './settings.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SettingsComponent implements OnInit {
  private headerService = inject(HeaderService);
  public authService = inject(AuthService);

  readonly userIcon = UserRound;
  readonly securityIcon = LockKeyhole;
  readonly panelIcon = PanelLeft;
  readonly bellIcon = Bell;
  readonly moonIcon = Moon;
  readonly cpuIcon = Cpu;
  readonly mailIcon = Mail;
  readonly phoneIcon = Phone;
  readonly saveIcon = Save;
  readonly shieldIcon = Shield;
  readonly uploadIcon = Upload;
  readonly mapPinIcon = MapPin;
  readonly roleIcon = Briefcase;
  readonly gradeIcon = Stethoscope;

  readonly activeSection = signal<'profile' | 'security'>('profile');

  firstName = '';
  lastName = '';
  nationalId = '';
  email = '';
  phone = '';
  address = '';

  userRole = '';
  patientGender = '';
  patientDob = '';
  doctorSpecialty = '';
  doctorGrade = '';
  doctorLicense = '';

  profileImageUrl: string | null = null;

  currentPassword = '';
  newPassword = '';
  confirmPassword = '';

  is2FAEnabled = signal(false);

  ngOnInit(): void {
    this.headerService.setHeader('Settings', 'Manage your profile, security & preferences');
    this.loadUserData();
  }

  private loadUserData(): void {
    const user = this.authService.getCurrentUser();
    if (user) {
      this.firstName = user.firstName || user.name?.split(' ')[0] || 'John';
      this.lastName = user.lastName || user.name?.split(' ').slice(1).join(' ') || 'Doe';
      this.email = user.email || 'john@example.com';
      this.phone = user.phone || '+212 6 00 00 00 00';
      this.nationalId = user.cin || user.nationalId || 'AB123456';
      this.address = user.address || 'Tangier, Morocco';
      this.userRole = user.role || 'PATIENT';
      this.profileImageUrl = user.profileImageUrl || user.profile_image_url || null;

      this.patientGender = 'MALE';
      this.patientDob = '1995-05-05';
      this.doctorSpecialty = 'Cardiology';
      this.doctorGrade = 'CHEF_DE_SERVICE';
      this.doctorLicense = 'DOC-CHE-01';
    }
  }

  getInitials(): string {
    const fullName = `${this.firstName} ${this.lastName}`;
    return this.authService.getInitials(fullName);
  }

  setSection(section: 'profile' | 'security'): void {
    this.activeSection.set(section);
  }

  onFileSelected(event: any): void {
    const file = event.target.files[0];
    if (file) {
      if (!file.type.startsWith('image/')) {
        toast.error('Please select a valid image file (PNG, JPG, JPEG, etc.).');
        event.target.value = '';
        return;
      }

      const reader = new FileReader();
      reader.onload = (e: any) => {
        this.profileImageUrl = e.target.result;
        toast.success('Profile photo updated locally. Click Save changes to apply.');
      };
      reader.readAsDataURL(file);
    }
  }

  saveChanges(): void {
    if (!this.email.trim() || !this.phone.trim()) {
      toast.warning('Please fill in all required editable fields.');
      return;
    }

    const currentUser = this.authService.getCurrentUser();
    if (!currentUser) {
      toast.error('User not found. Please log in again.');
      return;
    }

    const updatedUser = {
      ...currentUser,
      firstName: this.firstName,
      lastName: this.lastName,
      name: `${this.firstName} ${this.lastName}`,
      email: this.email,
      phone: this.phone,
      address: this.address,
      profileImageUrl: this.profileImageUrl,
    };

    console.log('✅ Profile saved to backend simulation:', updatedUser);
    toast.success('Changes saved successfully!');
  }

  updatePassword(): void {
    if (!this.currentPassword) {
      toast.warning('Please enter your current password.');
      return;
    }
    if (this.newPassword.length < 6) {
      toast.warning('New password must be at least 6 characters.');
      return;
    }
    if (this.newPassword !== this.confirmPassword) {
      toast.error('New passwords do not match.');
      return;
    }

    toast.success('Password updated successfully!');
    this.currentPassword = '';
    this.newPassword = '';
    this.confirmPassword = '';
  }

  toggle2FA(): void {
    this.is2FAEnabled.update((value) => !value);
    if (this.is2FAEnabled()) {
      toast.success('Two-Factor Authentication enabled!');
    } else {
      toast.info('Two-Factor Authentication disabled.');
    }
  }
}
