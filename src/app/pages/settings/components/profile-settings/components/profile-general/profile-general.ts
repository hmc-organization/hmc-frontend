import { Component, Input } from '@angular/core';
<<<<<<< HEAD
import { FormsModule } from '@angular/forms';
=======
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ProfileGeneralSkeletonComponent } from './components/profile-general-skeleton/profile-general-skeleton';
>>>>>>> 35085ccf459ed12f1c4bc8f8ece04afed6db66fa

@Component({
  selector: 'app-profile-general',
  standalone: true,
<<<<<<< HEAD
  imports: [FormsModule],
  templateUrl: './profile-general.html',
})
export class ProfileGeneralComponent {
  @Input() data: any; // Kanjibo l-ma3loumat mn l-Parent
=======
  imports: [CommonModule, FormsModule, ProfileGeneralSkeletonComponent],
  templateUrl: './profile-general.html',
})
export class ProfileGeneralComponent {
  @Input() data: any;
  @Input() isLoading: boolean = false;
>>>>>>> 35085ccf459ed12f1c4bc8f8ece04afed6db66fa
}
