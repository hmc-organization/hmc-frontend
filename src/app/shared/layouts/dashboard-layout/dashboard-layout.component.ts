import { ChangeDetectionStrategy, Component, ViewEncapsulation } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { HlmSidebarImports } from '@spartan-ng/helm/sidebar';
import { SiteHeaderComponent } from '../components/site-header/site-header.component';
import { AppSidebarComponent } from '../components/app-sidebar/app-sidebar.component';

@Component({
  selector: 'app-dashboard-layout',
  standalone: true,
  imports: [RouterOutlet, ...HlmSidebarImports, SiteHeaderComponent, AppSidebarComponent],
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'block',
  },
  templateUrl: './dashboard-layout.component.html',
})
export class DashboardLayoutComponent {}
