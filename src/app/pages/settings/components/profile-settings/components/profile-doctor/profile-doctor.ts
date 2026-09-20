import { Component, Input } from '@angular/core';
import { FormsModule } from '@angular/forms';
<<<<<<< HEAD
=======
import { ProfileDoctorSkeletonComponent } from './components/profile-doctor-skeleton/profile-doctor-skeleton';
>>>>>>> 35085ccf459ed12f1c4bc8f8ece04afed6db66fa

@Component({
  selector: 'app-profile-doctor',
  standalone: true,
<<<<<<< HEAD
  imports: [FormsModule],
=======
  imports: [FormsModule, ProfileDoctorSkeletonComponent],
>>>>>>> 35085ccf459ed12f1c4bc8f8ece04afed6db66fa
  templateUrl: './profile-doctor.html',
})
export class ProfileDoctorComponent {
  @Input() data: any;
<<<<<<< HEAD
=======
  @Input() isLoading: boolean = false;
>>>>>>> 35085ccf459ed12f1c4bc8f8ece04afed6db66fa
}
