import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LucideAngularModule, TriangleAlert } from 'lucide-angular';
import { HlmSkeletonImports } from '@spartan-ng/helm/skeleton';
import {
  AllergyDTO,
  AllergySeverity,
} from '../../../../../core/services/consultation/consultation.dto';

@Component({
  selector: 'app-allergies-card',
  standalone: true,
  imports: [CommonModule, LucideAngularModule, HlmSkeletonImports],
  templateUrl: './allergies-card.html',
})
export class AllergiesCardComponent {
  @Input() allergies: AllergyDTO[] = [];
  @Input() isLoading = true;

  AlertIcon = TriangleAlert;

  private readonly pillClasses: Record<AllergySeverity, string> = {
    SEVERE: 'bg-red-100 text-red-600 dark:bg-red-500/10 dark:text-red-400',
    MODERATE: 'bg-amber-100 text-amber-600 dark:bg-amber-500/10 dark:text-amber-400',
    MILD: 'bg-emerald-100 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400',
  };

  getPillClass(severity: AllergySeverity): string {
    return this.pillClasses[severity];
  }

  getSeverityLabel(severity: AllergySeverity): string {
    return severity.charAt(0) + severity.slice(1).toLowerCase();
  }
}
