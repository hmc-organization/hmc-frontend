import { Component, Input } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ProfilePatientSkeletonComponent } from './components/profile-patient-skeleton/profile-patient-skeleton';

@Component({
  selector: 'app-profile-patient',
  standalone: true,
  imports: [FormsModule, ProfilePatientSkeletonComponent],
  templateUrl: './profile-patient.html',
})
export class ProfilePatientComponent {
  @Input() data: any;
  @Input() isLoading: boolean = false;
}
