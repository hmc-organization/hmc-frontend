import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { LucideAngularModule, Plus } from 'lucide-angular';

@Component({
  selector: 'app-my-appointments-toolbar',
  standalone: true,
  imports: [CommonModule, RouterLink, LucideAngularModule],
  templateUrl: './my-appointments-toolbar.html',
})
export class MyAppointmentsToolbarComponent {
  @Input() totalCount = 0;
  @Input() confirmedCount = 0;
  @Input() nonConfirmedCount = 0;

  readonly plusIcon = Plus;
}
