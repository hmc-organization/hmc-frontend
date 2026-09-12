import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../../core/services/auth/auth';
import { HeaderService } from '../../../core/services/header/header';

@Component({
  selector: 'app-overview',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './overview.component.html',
})
export class OverviewComponent implements OnInit {
  public authService = inject(AuthService);
  private headerService = inject(HeaderService);

  ngOnInit() {
    this.headerService.setHeader('System Overview', 'Welcome to Health Medical Connect Dashboard');
  }
}
