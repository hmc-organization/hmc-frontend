import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LucideAngularModule, BedDouble } from 'lucide-angular';
import { HlmSkeletonImports } from '@spartan-ng/helm/skeleton';

@Component({
  selector: 'app-recovery-banner',
  standalone: true,
  imports: [CommonModule, LucideAngularModule, HlmSkeletonImports],
  templateUrl: './recovery-banner.html',
})
export class RecoveryBannerComponent {
  @Input() occupied = 0;
  @Input() capacity = 4;
  @Input() isLoading = true;

  BedIcon = BedDouble;

  get slots(): boolean[] {
    return Array.from({ length: this.capacity }, (_, index) => index < this.occupied);
  }

  get isFull(): boolean {
    return this.capacity > 0 && this.occupied >= this.capacity;
  }
}
