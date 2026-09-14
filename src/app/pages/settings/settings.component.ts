import { ChangeDetectionStrategy, Component, inject, signal, OnInit } from '@angular/core';
import { LucideAngularModule, UserRound, LockKeyhole } from 'lucide-angular';
import { HeaderService } from '../../core/services/header/header';
import { ProfileSettingsComponent } from './components/profile-settings/profile-settings';
import { SecuritySettingsComponent } from './components/security-settings/security-settings';

@Component({
  selector: 'app-settings',
  standalone: true,
  imports: [LucideAngularModule, ProfileSettingsComponent, SecuritySettingsComponent],
  templateUrl: './settings.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SettingsComponent implements OnInit {
  private headerService = inject(HeaderService);

  readonly userIcon = UserRound;
  readonly securityIcon = LockKeyhole;
  readonly activeSection = signal<'profile' | 'security'>('profile');

  ngOnInit(): void {
    this.headerService.setHeader('Settings', 'Manage your profile, security & preferences');
  }

  setSection(section: 'profile' | 'security'): void {
    this.activeSection.set(section);
  }
}
