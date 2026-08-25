import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { HlmSidebarImports } from '@spartan-ng/helm/sidebar';
import { HlmSeparatorImports } from '@spartan-ng/helm/separator';
import { HlmInputImports } from '@spartan-ng/helm/input';
import { LucideAngularModule, Cpu, Search, Bell, Moon } from 'lucide-angular';
import { HeaderService } from '../../../../core/services/header/header';

@Component({
  selector: 'spartan-site-header-inset',
  standalone: true,
  imports: [HlmSidebarImports, HlmSeparatorImports, ...HlmInputImports, LucideAngularModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './site-header.component.html',
})
export class SiteHeaderComponent {
  public headerService = inject(HeaderService);

  CpuIcon = Cpu;
  SearchIcon = Search;
  BellIcon = Bell;
  MoonIcon = Moon;
}
