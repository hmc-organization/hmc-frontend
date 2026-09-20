import { Component, Input } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ProfileDoctorSkeletonComponent } from './components/profile-doctor-skeleton/profile-doctor-skeleton';

@Component({
  selector: 'app-profile-doctor',
  standalone: true,
  imports: [FormsModule, ProfileDoctorSkeletonComponent],
  templateUrl: './profile-doctor.html',
})
export class ProfileDoctorComponent {
  @Input() data: any;
  @Input() isLoading: boolean = false;
}
