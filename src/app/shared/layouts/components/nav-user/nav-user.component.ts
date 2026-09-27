import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import {
  LucideAngularModule,
  BadgeCheck,
  ChevronsUpDown,
  LogOut,
  Settings,
  CreditCard,
  Bell,
} from 'lucide-angular';
import { HlmAvatarImports } from '@spartan-ng/helm/avatar';
import { HlmDropdownMenuImports } from '@spartan-ng/helm/dropdown-menu';
import { HlmSidebarImports, HlmSidebarService } from '@spartan-ng/helm/sidebar';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../../../core/services/auth/auth';

@Component({
  selector: 'spartan-nav-user',
  standalone: true,
  imports: [
    HlmSidebarImports,
    HlmAvatarImports,
    LucideAngularModule,
    RouterLink,
    ...HlmDropdownMenuImports,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './nav-user.component.html',
})
export class NavUserComponent {
  private readonly _sidebarService = inject(HlmSidebarService);
  public authService = inject(AuthService);

  readonly chevronsIcon = ChevronsUpDown;
  readonly badgeCheckIcon = BadgeCheck;
  readonly settingsIcon = Settings;
  readonly creditCardIcon = CreditCard;
  readonly bellIcon = Bell;
  readonly logOutIcon = LogOut;

  protected readonly _menuSide = computed(() =>
    this._sidebarService.isMobile() ? 'bottom' : 'right',
  );

  public readonly user = input.required<{
    name: string;
    email: string;
  }>();

  protected readonly initials = computed(() => {
    const liveUser = this.authService.currentUserSignal();
    return this.authService.getInitials(liveUser?.name || this.user().name);
  });

  canSeeNotifications = computed(() => {
    const user = this.authService.getCurrentUser();
    if (!user) return false;
    return ['PATIENT', 'RECEPTIONIST', 'DOCTOR'].includes(user.role);
  });

  closeSidebarIfNeeded() {
    if (this._sidebarService.isMobile()) {
      this._sidebarService.setOpenMobile(false);
    }
  }
}
