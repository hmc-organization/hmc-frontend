<<<<<<< HEAD
import { Component, inject, OnInit, ChangeDetectorRef } from '@angular/core';
=======
import { Component, inject, OnInit, ChangeDetectorRef, signal } from '@angular/core';
>>>>>>> 35085ccf459ed12f1c4bc8f8ece04afed6db66fa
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
<<<<<<< HEAD
=======
import { HlmSkeletonImports } from '@spartan-ng/helm/skeleton';
>>>>>>> 35085ccf459ed12f1c4bc8f8ece04afed6db66fa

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
<<<<<<< HEAD
=======
    HlmSkeletonImports,
>>>>>>> 35085ccf459ed12f1c4bc8f8ece04afed6db66fa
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
<<<<<<< HEAD
=======
  isLoading = signal(true);
>>>>>>> 35085ccf459ed12f1c4bc8f8ece04afed6db66fa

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

<<<<<<< HEAD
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
=======
      console.log('Current User Info:', currentUserInfo);
      if (currentUserInfo.role) {
        this.profileData.role = currentUserInfo.role;
      }

      this.isLoading.set(true);

      setTimeout(() => {
        this.userService.getUserById(this.userId!).subscribe({
          next: (response) => {
            this.profileData = { ...this.profileData, ...response.data };
            this.originalProfileData = JSON.parse(JSON.stringify(this.profileData));
            this.isLoading.set(false);
            this.cdr.detectChanges();
          },
          error: (err) => {
            console.error('Error fetching user data', err);
            this.isLoading.set(false);
            toast.error(err.error?.message || 'Failed to load profile data.');
            this.cdr.detectChanges();
          },
        });
      }, 1500);
>>>>>>> 35085ccf459ed12f1c4bc8f8ece04afed6db66fa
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
<<<<<<< HEAD
    if (!this.profileData.firstName?.trim() || !this.profileData.lastName?.trim()) {
      toast.warning('First name and last name are required.');
      return;
    }

    if (!this.userId) return;

=======
    if (!this.userId) return;

    if (
      this.profileData.role !== 'PATIENT' &&
      (!this.profileData.email || this.profileData.email.trim() === '')
    ) {
      toast.error('Email is required for staff members.');
      return;
    }

>>>>>>> 35085ccf459ed12f1c4bc8f8ece04afed6db66fa
    this.isSaving = true;
    this.cdr.detectChanges();

    const updateData = {
      firstName: this.profileData.firstName,
      lastName: this.profileData.lastName,
<<<<<<< HEAD
=======
      email: this.profileData.email,
>>>>>>> 35085ccf459ed12f1c4bc8f8ece04afed6db66fa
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
