import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LucideAngularModule, Clock } from 'lucide-angular';
import { HlmTableImports } from '@spartan-ng/helm/table';

@Component({
  selector: 'app-my-appointments-table',
  standalone: true,
  imports: [CommonModule, LucideAngularModule, HlmTableImports],
  templateUrl: './my-appointments-table.html',
})
export class MyAppointmentsTableComponent {
  @Input() appointments: any[] = [];

  @Output() viewDetails = new EventEmitter<any>();
  @Output() downloadReceipt = new EventEmitter<any>();

  readonly clockIcon = Clock;
}
