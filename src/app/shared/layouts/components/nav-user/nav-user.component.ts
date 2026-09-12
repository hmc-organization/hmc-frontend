import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input
} from '@angular/core';

import {
  LucideAngularModule,
  BadgeCheck,
  ChevronsUpDown,
  LogOut,
  Settings,
  CreditCard,
  Bell
} from 'lucide-angular';

import { HlmAvatarImports } from '@spartan-ng/helm/avatar';

import { HlmDropdownMenuImports } from '@spartan-ng/helm/dropdown-menu';

import {
  HlmSidebarImports,
  HlmSidebarService
} from '@spartan-ng/helm/sidebar';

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

  // ==============================
  // Icons
  // ==============================

  readonly chevronsIcon = ChevronsUpDown;

  readonly badgeCheckIcon = BadgeCheck;

  readonly settingsIcon = Settings;

  readonly creditCardIcon = CreditCard;

  readonly bellIcon = Bell;

  readonly logOutIcon = LogOut;


  // ==============================
  // Dropdown menu position
  // ==============================

  protected readonly _menuSide = computed(() =>
    this._sidebarService.isMobile()
      ? 'bottom'
      : 'right',
  );


  // ==============================
  // User
  // ==============================

  public readonly user = input.required<{
    name: string;
    email: string;
  }>();


  // ==============================
  // User initials
  // ==============================

  protected readonly initials = computed(() => {

    const nameParts = this.user().name.trim().split(/\s+/);

    if (nameParts.length >= 2) {

      return (
        nameParts[0][0] +
        nameParts[1][0]
      ).toUpperCase();

    }

    return nameParts[0]
      .substring(0, 2)
      .toUpperCase();
  });

}
