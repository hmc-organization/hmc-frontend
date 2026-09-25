import { Component, Input, inject } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { LucideAngularModule, ChevronRight } from 'lucide-angular';
import { HlmSidebarImports, HlmSidebarService } from '@spartan-ng/helm/sidebar';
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

  public sidebarService = inject(HlmSidebarService);
  readonly chevronRightIcon = ChevronRight;

  onItemClick() {
    if (this.sidebarService.isMobile()) {
      this.sidebarService.setOpenMobile(false);
    }
  }

  onParentClick() {
    if (this.sidebarService.state() === 'collapsed') {
      this.sidebarService.setOpen(true);
    }
  }
}
