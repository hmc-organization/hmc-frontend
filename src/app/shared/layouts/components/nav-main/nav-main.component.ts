import { Component, Input } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { LucideAngularModule, ChevronRight } from 'lucide-angular';
import { HlmSidebarImports } from '@spartan-ng/helm/sidebar';
import { HlmCollapsibleImports } from '@spartan-ng/helm/collapsible';

@Component({
  selector: 'spartan-nav-main',
  standalone: true,
  imports: [
    RouterLink,
    RouterLinkActive,
    LucideAngularModule,
    HlmSidebarImports,
    ...HlmCollapsibleImports,
  ],
  templateUrl: './nav-main.component.html',
})
export class NavMainComponent {
  @Input() items: any[] = [];
  @Input() label?: string;

  readonly chevronRightIcon = ChevronRight;
}
