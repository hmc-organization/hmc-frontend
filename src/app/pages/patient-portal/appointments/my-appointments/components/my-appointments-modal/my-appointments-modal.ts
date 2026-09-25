import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-my-appointments-modal',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './my-appointments-modal.html',
})
export class MyAppointmentsModalComponent {
  @Input() selectedAppointment: any;
  @Output() closeModal = new EventEmitter<void>();
}
