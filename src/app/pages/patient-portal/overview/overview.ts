import { Component, inject, OnInit, computed } from '@angular/core';
import { CommonModule } from '@angular/common';

import {
  LucideAngularModule,
  CalendarDays,
  Clock3,
  Activity,
  WalletCards,
  Stethoscope,
  FileText,
  CalendarCheck,
  ChevronRight,
} from 'lucide-angular';

import { AuthService } from '../../../core/services/auth/auth';
import { HeaderService } from '../../../core/services/header/header';

@Component({
  selector: 'app-overview',
  standalone: true,
  imports: [CommonModule, LucideAngularModule],
  templateUrl: './overview.html',
})
export class OverviewComponent implements OnInit {
  public authService = inject(AuthService);
  private headerService = inject(HeaderService);

  readonly calendarIcon = CalendarDays;
  readonly clockIcon = Clock3;
  readonly activityIcon = Activity;
  readonly walletIcon = WalletCards;
  readonly stethoscopeIcon = Stethoscope;
  readonly fileIcon = FileText;
  readonly calendarCheckIcon = CalendarCheck;
  readonly chevronRightIcon = ChevronRight;

  ngOnInit(): void {
    this.headerService.setHeader('Overview', 'Overview of your care & upcoming visits');
  }

  // Get current user details safely
  public currentUser = computed(() => {
    return this.authService.getCurrentUser() || { name: 'Marouan Khabali', email: '' };
  });

  public readonly initials = computed(() => {
    return this.authService.getInitials(this.currentUser().name);
  });
}
