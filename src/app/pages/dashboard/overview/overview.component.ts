import { Component, inject } from '@angular/core';
import { AuthService } from '../../../core/services/auth/auth';

@Component({
  selector: 'app-overview',
  standalone: true,
  imports: [],
  templateUrl: './overview.component.html',
})
export class OverviewComponent {
  authService = inject(AuthService);
}
