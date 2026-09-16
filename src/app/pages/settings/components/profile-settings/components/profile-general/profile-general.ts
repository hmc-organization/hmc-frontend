import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ProfileGeneralSkeletonComponent } from './components/profile-general-skeleton/profile-general-skeleton';

@Component({
  selector: 'app-profile-general',
  standalone: true,
  imports: [CommonModule, FormsModule, ProfileGeneralSkeletonComponent],
  templateUrl: './profile-general.html',
})
export class ProfileGeneralComponent {
  @Input() data: any;
  @Input() isLoading: boolean = false;
}
