import {
  ChangeDetectionStrategy,
  Component,
  inject,
  OnInit,
  OnDestroy,
  computed,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { HlmSidebarImports } from '@spartan-ng/helm/sidebar';
import { HlmSeparatorImports } from '@spartan-ng/helm/separator';
import { HlmInputImports } from '@spartan-ng/helm/input';
import { LucideAngularModule, Cpu, Search, Moon, Sun } from 'lucide-angular';
import { HeaderService } from '../../../../core/services/header/header';
import { ThemeService } from '../../../../core/services/theme/theme.service';
import { AuthService } from '../../../../core/services/auth/auth';
import { NotificationDropdownComponent } from '../../../components/notification-dropdown/notification-dropdown';
import { WebsocketService } from '../../../../core/services/websocket/websocket';
import { NotificationService } from '../../../../core/services/notification/notification';

@Component({
  selector: 'spartan-site-header-inset',
  standalone: true,
  imports: [
    CommonModule,
    HlmSidebarImports,
    HlmSeparatorImports,
    ...HlmInputImports,
    LucideAngularModule,
    NotificationDropdownComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './site-header.component.html',
})
export class SiteHeaderComponent implements OnInit, OnDestroy {
  public headerService = inject(HeaderService);
  public themeService = inject(ThemeService);
  public websocketService = inject(WebsocketService);
  private authService = inject(AuthService);
  private notificationService = inject(NotificationService);

  CpuIcon = Cpu;
  SearchIcon = Search;
  MoonIcon = Moon;
  SunIcon = Sun;

  canSeeNotifications = computed(() => {
    const user = this.authService.getCurrentUser();
    if (!user) return false;
    return ['PATIENT', 'RECEPTIONIST', 'DOCTOR'].includes(user.role);
  });

  ngOnInit() {
    const token = this.authService.getToken();
    if (token) {
      this.websocketService.connect(token);

      this.notificationService.getUnreadCount().subscribe({
        next: (res) => {
          this.websocketService.liveUnreadCount.set(res.data);
        },
      });
    }
  }

  ngOnDestroy() {
    this.websocketService.disconnect();
  }
}
