import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { LucideAngularModule, BadgeCheck, ChevronsUpDown, LogOut } from 'lucide-angular';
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
  readonly logOutIcon = LogOut;

  protected readonly _menuSide = computed(() =>
    this._sidebarService.isMobile() ? 'bottom' : 'right',
  );

  public readonly user = input.required<{ name: string; email: string }>();

  protected readonly initials = computed(() => {
    const nameParts = this.user().name.split(' ');
    if (nameParts.length >= 2) {
      return (nameParts[0][0] + nameParts[1][0]).toUpperCase();
    }
    return nameParts[0].substring(0, 2).toUpperCase();
  });
}
