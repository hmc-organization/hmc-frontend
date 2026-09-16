import { Component } from '@angular/core';
import { HlmSkeletonImports } from '@spartan-ng/helm/skeleton';

@Component({
  selector: 'app-profile-doctor-skeleton',
  standalone: true,
  imports: [HlmSkeletonImports],
  templateUrl: './profile-doctor-skeleton.html',
})
export class ProfileDoctorSkeletonComponent {}
