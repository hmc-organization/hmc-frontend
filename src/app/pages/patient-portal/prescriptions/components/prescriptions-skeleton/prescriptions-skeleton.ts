import { Component } from '@angular/core';
import { HlmSkeletonImports } from '@spartan-ng/helm/skeleton';

@Component({
  selector: 'app-prescriptions-skeleton',
  standalone: true,
  imports: [HlmSkeletonImports],
  templateUrl: './prescriptions-skeleton.html',
})
export class PrescriptionsSkeletonComponent {}
