import { Component, inject, OnInit, ChangeDetectorRef } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { LucideAngularModule, UserRound, MapPin, Mail, Phone, Save, Loader2 } from 'lucide-angular';
import { AuthService } from '../../../../core/services/auth/auth';
import { toast } from '@spartan-ng/brain/sonner';
import { UserService } from '../../../../core/services/user/user';
import { ProfileGeneralComponent } from './components/profile-general/profile-general';
import { ProfilePatientComponent } from './components/profile-patient/profile-patient';
import { ProfileDoctorComponent } from './components/profile-doctor/profile-doctor';

@Component({
  selector: 'app-profile-settings',
  standalone: true,
  imports: [
    FormsModule,
    LucideAngularModule,
    ProfileGeneralComponent,
    ProfilePatientComponent,
    ProfileDoctorComponent,
  ],
  templateUrl: './profile-settings.html',
})
export class ProfileSettingsComponent implements OnInit {
  public authService = inject(AuthService);
  private userService = inject(UserService);
  private cdr = inject(ChangeDetectorRef);

  readonly userIcon = UserRound;
  readonly saveIcon = Save;
  readonly loaderIcon = Loader2;

  userId: number | null = null;
  selectedFile: File | null = null;
  isSaving = false;

  // OBJET WAHED JAM3 GA3 L-MA3LOUMAT BASH NSIFTOHA L LES CHILDS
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
  };

  ngOnInit() {
    const currentUserInfo = this.authService.getCurrentUser();
    if (currentUserInfo && currentUserInfo.id) {
      this.userId = currentUserInfo.id;

      this.userService.getUserById(this.userId!).subscribe({
        next: (response) => {
          // Kan3emro l-objet kaml
          this.profileData = { ...this.profileData, ...response.data };
          this.cdr.detectChanges();
        },
        error: (err) => {
          console.error('Error fetching user data', err);
          toast.error(err.error?.message || 'Failed to load profile data.');
        },
      });
    }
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

  saveChanges(): void {
    if (
      !this.profileData.email?.trim() ||
      !this.profileData.firstName?.trim() ||
      !this.profileData.lastName?.trim()
    ) {
      toast.warning('First name, last name, and email are required.');
      return;
    }

    if (!this.userId) return;

    this.isSaving = true;
    this.cdr.detectChanges();

    // Payload fih ghir l-ma3loumat l-asasiya (Backend ghadi yi-ignorer address l IT_MANAGER auto)
    const updateData = {
      firstName: this.profileData.firstName,
      lastName: this.profileData.lastName,
      email: this.profileData.email,
      phone: this.profileData.phone,
      address: this.profileData.address,
    };

    this.userService.updateUser(this.userId, updateData).subscribe({
      next: () => {
        if (this.selectedFile) {
          const formData = new FormData();
          formData.append('file', this.selectedFile);

          this.userService.uploadProfileImage(this.userId!, formData).subscribe({
            next: () => {
              toast.success('Profile and photo updated successfully!');
              this.selectedFile = null;
              this.isSaving = false;
              this.cdr.detectChanges();
            },
            error: (err) => {
              toast.error(
                `Profile saved, but photo error: ${err.error?.message || 'Upload failed.'}`,
              );
              this.isSaving = false;
              this.cdr.detectChanges();
            },
          });
        } else {
          toast.success('Profile updated successfully!');
          this.isSaving = false;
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
