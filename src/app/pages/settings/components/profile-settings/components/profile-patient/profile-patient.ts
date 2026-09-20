import { Component, Input } from '@angular/core';
import { FormsModule } from '@angular/forms';
<<<<<<< HEAD
=======
import { ProfilePatientSkeletonComponent } from './components/profile-patient-skeleton/profile-patient-skeleton';
>>>>>>> 35085ccf459ed12f1c4bc8f8ece04afed6db66fa

@Component({
  selector: 'app-profile-patient',
  standalone: true,
<<<<<<< HEAD
  imports: [FormsModule],
=======
  imports: [FormsModule, ProfilePatientSkeletonComponent],
>>>>>>> 35085ccf459ed12f1c4bc8f8ece04afed6db66fa
  templateUrl: './profile-patient.html',
})
export class ProfilePatientComponent {
  @Input() data: any;
<<<<<<< HEAD
=======
  @Input() isLoading: boolean = false;
>>>>>>> 35085ccf459ed12f1c4bc8f8ece04afed6db66fa
}
