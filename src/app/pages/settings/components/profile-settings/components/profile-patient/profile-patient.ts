import { Component, Input } from '@angular/core';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-profile-patient',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './profile-patient.html',
})
export class ProfilePatientComponent {
  @Input() data: any;
}
