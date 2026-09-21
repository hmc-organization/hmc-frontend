import {
  ChangeDetectionStrategy,
  Component,
  inject,
  signal,
  OnInit,
  computed,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { LucideAngularModule, UserRound, LockKeyhole, BellRing } from 'lucide-angular';
import { HeaderService } from '../../core/services/header/header';
import { AuthService } from '../../core/services/auth/auth';
import { ProfileSettingsComponent } from './components/profile-settings/profile-settings';
import { SecuritySettingsComponent } from './components/security-settings/security-settings';
import { NotificationSettingsComponent } from './components/notification-settings/notification-settings';

@Component({
  selector: 'app-settings',
  standalone: true,
  imports: [
    CommonModule,
    LucideAngularModule,
    ProfileSettingsComponent,
    SecuritySettingsComponent,
    NotificationSettingsComponent,
  ],
  templateUrl: './settings.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SettingsComponent implements OnInit {
  private headerService = inject(HeaderService);
  private authService = inject(AuthService);

  readonly userIcon = UserRound;
  readonly securityIcon = LockKeyhole;
  readonly bellIcon = BellRing;

  readonly activeSection = signal<'profile' | 'security' | 'notifications'>('profile');

  // Check role to show/hide Notification tab in Settings
  canSeeNotifications = computed(() => {
    const user = this.authService.getCurrentUser();
    if (!user) return false;
    return ['PATIENT', 'RECEPTIONIST', 'DOCTOR'].includes(user.role);
  });

  ngOnInit(): void {
    this.headerService.setHeader('Settings', 'Manage your profile, security & preferences');
  }

  setSection(section: 'profile' | 'security' | 'notifications'): void {
    this.activeSection.set(section);
  }
}
