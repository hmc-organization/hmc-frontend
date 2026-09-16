import { Component } from '@angular/core';
import { HlmSkeletonImports } from '@spartan-ng/helm/skeleton';

@Component({
  selector: 'app-profile-patient-skeleton',
  standalone: true,
  imports: [HlmSkeletonImports],
  templateUrl: './profile-patient-skeleton.html',
})
export class ProfilePatientSkeletonComponent {}
