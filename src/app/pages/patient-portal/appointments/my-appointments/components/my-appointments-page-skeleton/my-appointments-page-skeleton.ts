import { Component } from '@angular/core';
import { HlmSkeletonImports } from '@spartan-ng/helm/skeleton';

@Component({
  selector: 'app-my-appointments-page-skeleton',
  standalone: true,
  imports: [HlmSkeletonImports],
  templateUrl: './my-appointments-page-skeleton.html',
})
export class MyAppointmentsPageSkeletonComponent {}
