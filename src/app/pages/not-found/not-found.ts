import { Component, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { LucideAngularModule, Home, Lock, TriangleAlert, Globe } from 'lucide-angular';
import { ThemeService } from '../../core/services/theme/theme.service';

@Component({
  selector: 'app-not-found',
  standalone: true,
  imports: [CommonModule, RouterLink, LucideAngularModule],
  templateUrl: './not-found.html',
})
export class NotFoundComponent {
  private router = inject(Router);
  public themeService = inject(ThemeService);

  readonly homeIcon = Home;
  readonly lockIcon = Lock;
  readonly alertIcon = TriangleAlert;
  readonly globeIcon = Globe;

  get currentRoute(): string {
    return this.router.url;
  }
}
