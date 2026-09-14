import { Component, Input } from '@angular/core';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-profile-general',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './profile-general.html',
})
export class ProfileGeneralComponent {
  @Input() data: any; // Kanjibo l-ma3loumat mn l-Parent
}
