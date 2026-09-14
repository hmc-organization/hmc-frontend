import { Component, Input } from '@angular/core';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-profile-doctor',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './profile-doctor.html',
})
export class ProfileDoctorComponent {
  @Input() data: any;
}
