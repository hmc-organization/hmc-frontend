import { Component, Input } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { LucideAngularModule } from 'lucide-angular';
import { HlmSidebarImports } from '@spartan-ng/helm/sidebar';

@Component({
  selector: 'spartan-nav-main',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, LucideAngularModule, HlmSidebarImports],
  templateUrl: './nav-main.component.html',
})
export class NavMainComponent {
  @Input() items: any[] = [];
  @Input() label?: string;
}
