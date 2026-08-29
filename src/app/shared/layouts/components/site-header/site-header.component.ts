import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HlmSidebarImports } from '@spartan-ng/helm/sidebar';
import { HlmSeparatorImports } from '@spartan-ng/helm/separator';
import { HlmInputImports } from '@spartan-ng/helm/input';
import { LucideAngularModule, Cpu, Search, Bell, Moon, Sun } from 'lucide-angular';
import { HeaderService } from '../../../../core/services/header/header';
import { ThemeService } from '../../../../core/services/theme/theme.service';

@Component({
  selector: 'spartan-site-header-inset',
  standalone: true,
  imports: [
    CommonModule,
    HlmSidebarImports,
    HlmSeparatorImports,
    ...HlmInputImports,
    LucideAngularModule,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './site-header.component.html',
})
export class SiteHeaderComponent {
  public headerService = inject(HeaderService);
  public themeService = inject(ThemeService);

  CpuIcon = Cpu;
  SearchIcon = Search;
  BellIcon = Bell;
  MoonIcon = Moon;
  SunIcon = Sun;
}
