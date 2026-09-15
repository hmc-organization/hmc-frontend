import { Component, inject, OnInit, ChangeDetectorRef } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { LucideAngularModule, UserRound, Save, Loader } from 'lucide-angular';
import { AuthService } from '../../../../core/services/auth/auth';
import { toast } from '@spartan-ng/brain/sonner';
import { UserService } from '../../../../core/services/user/user';
import { ProfileGeneralComponent } from './components/profile-general/profile-general';
import { ProfilePatientComponent } from './components/profile-patient/profile-patient';
import { ProfileDoctorComponent } from './components/profile-doctor/profile-doctor';
import { HlmAlertDialogImports } from '@spartan-ng/helm/alert-dialog';
import { HlmButtonImports } from '@spartan-ng/helm/button';

@Component({
  selector: 'app-profile-settings',
  standalone: true,
  imports: [
    FormsModule,
    LucideAngularModule,
    ProfileGeneralComponent,
    ProfilePatientComponent,
    ProfileDoctorComponent,
    HlmAlertDialogImports,
    HlmButtonImports,
  ],
  templateUrl: './profile-settings.html',
})
export class ProfileSettingsComponent implements OnInit {
  public authService = inject(AuthService);
  private userService = inject(UserService);
  private cdr = inject(ChangeDetectorRef);

  readonly userIcon = UserRound;
  readonly saveIcon = Save;
  readonly loaderIcon = Loader;

  userId: number | null = null;
  selectedFile: File | null = null;
  isSaving = false;
  isRemovingPhoto = false;

  profileData: any = {
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    role: '',
    profileImageUrl: null,
    address: '',
    cin: '',
    gender: '',
    dateOfBirth: '',
    specialty: '',
    grade: '',
    licenseNumber: '',
    is2FaEnabled: false,
  };

  originalProfileData: any = {};

  ngOnInit() {
    const currentUserInfo = this.authService.getCurrentUser();
    if (currentUserInfo && currentUserInfo.id) {
      this.userId = currentUserInfo.id;

      this.userService.getUserById(this.userId!).subscribe({
        next: (response) => {
          this.profileData = { ...this.profileData, ...response.data };
          this.originalProfileData = JSON.parse(JSON.stringify(this.profileData));
          this.cdr.detectChanges();
        },
        error: (err) => {
          console.error('Error fetching user data', err);
          toast.error(err.error?.message || 'Failed to load profile data.');
        },
      });
    }
  }

  get hasChanges(): boolean {
    return (
      this.selectedFile !== null ||
      JSON.stringify(this.profileData) !== JSON.stringify(this.originalProfileData)
    );
  }

  getInitials(): string {
    const f = this.profileData.firstName ? this.profileData.firstName.charAt(0).toUpperCase() : '';
    const l = this.profileData.lastName ? this.profileData.lastName.charAt(0).toUpperCase() : '';
    const initials = f + l;
    return initials.trim().length > 0 ? initials : 'U';
  }

  onFileSelected(event: any): void {
    const file = event.target.files[0];
    if (file) {
      if (!file.type.startsWith('image/')) {
        toast.error('Please select a valid image file.');
        event.target.value = '';
        return;
      }
      this.selectedFile = file;
      const reader = new FileReader();
      reader.onload = (e: any) => {
        this.profileData.profileImageUrl = e.target.result;
        this.cdr.detectChanges();
        toast.success('Photo ready. Click Save changes to upload.');
      };
      reader.readAsDataURL(file);
    }
  }

  removePhoto(): void {
    if (!this.userId) return;

    this.isRemovingPhoto = true;
    this.cdr.detectChanges();

    this.userService.removeProfileImage(this.userId!).subscribe({
      next: () => {
        this.profileData.profileImageUrl = null;
        this.selectedFile = null;
        this.originalProfileData.profileImageUrl = null;
        this.authService.saveToken(this.authService.getToken()!);
        toast.success('Profile photo removed successfully!');
        this.isRemovingPhoto = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        toast.error(err.error?.message || 'Failed to remove photo.');
        this.isRemovingPhoto = false;
        this.cdr.detectChanges();
      },
    });
  }

  saveChanges(): void {
    // ⚡ 1. Input Sanitization (Regex Validation to match Backend)
    const nameRegex = /^[a-zA-ZÀ-ÿ\s'-]+$/;
    const phoneRegex = /^\+?212[0-9]{9}$|^0[67][0-9]{8}$/;
    const addressRegex = /^[^<>]*$/;

    // First & Last Name validation
    if (!this.profileData.firstName?.trim() || !this.profileData.lastName?.trim()) {
      toast.warning('First name and last name are required.');
      return;
    }
    if (!nameRegex.test(this.profileData.firstName)) {
      toast.warning('First name contains invalid characters. (No numbers or symbols allowed)');
      return;
    }
    if (!nameRegex.test(this.profileData.lastName)) {
      toast.warning('Last name contains invalid characters. (No numbers or symbols allowed)');
      return;
    }

    // Phone validation
    if (this.profileData.phone && !phoneRegex.test(this.profileData.phone)) {
      toast.warning('Invalid Moroccan phone format.');
      return;
    }

    // Address validation (XSS Protection)
    if (this.profileData.role === 'PATIENT' && this.profileData.address) {
      if (!addressRegex.test(this.profileData.address)) {
        toast.warning('Address contains unauthorized characters (< or >).');
        return;
      }
    }

    // ⚡ 2. Save Logic
    if (!this.userId) return;
    this.isSaving = true;
    this.cdr.detectChanges();

    const updateData = {
      firstName: this.profileData.firstName,
      lastName: this.profileData.lastName,
      phone: this.profileData.phone,
      address: this.profileData.address,
    };

    this.userService.updateProfile(this.userId!, updateData).subscribe({
      next: (response) => {
        if (response.data.token) {
          this.authService.saveToken(response.data.token);
        }

        if (this.selectedFile) {
          const formData = new FormData();
          formData.append('file', this.selectedFile);

          this.userService.uploadProfileImage(this.userId!, formData).subscribe({
            next: (imgResponse) => {
              this.profileData.profileImageUrl = imgResponse.data;
              toast.success('Profile and photo updated successfully!');
              this.selectedFile = null;
              this.isSaving = false;
              this.originalProfileData = JSON.parse(JSON.stringify(this.profileData));
              this.cdr.detectChanges();
            },
            error: (err) => {
              toast.error(
                `Profile saved, but photo error: ${err.error?.message || 'Upload failed.'}`,
              );
              this.isSaving = false;
              this.originalProfileData = JSON.parse(JSON.stringify(this.profileData));
              this.cdr.detectChanges();
            },
          });
        } else {
          toast.success('Profile updated successfully!');
          this.isSaving = false;
          this.originalProfileData = JSON.parse(JSON.stringify(this.profileData));
          this.cdr.detectChanges();
        }
      },
      error: (err) => {
        toast.error(err.error?.message || 'Failed to update profile.');
        this.isSaving = false;
        this.cdr.detectChanges();
      },
    });
  }
}
