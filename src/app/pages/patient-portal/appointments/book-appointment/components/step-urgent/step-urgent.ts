import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-step-urgent',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './step-urgent.html',
})
export class StepUrgentComponent {
  @Input() symptoms = '';
  @Input() isEmergency = false;
  @Input() fileName = '';
  @Input() isSubmitting = false;

  @Output() symptomsChange = new EventEmitter<string>();
  @Output() toggleEmergency = new EventEmitter<void>();
  @Output() cancelEmergency = new EventEmitter<Event>();
  @Output() fileSelected = new EventEmitter<Event>();
  @Output() goBack = new EventEmitter<void>();
  @Output() submitUrgent = new EventEmitter<void>();

  onSymptomsInput(val: string) {
    this.symptomsChange.emit(val);
  }

  canSubmitEmergency(): boolean {
    return this.isEmergency && this.symptoms.trim().length > 0 && !this.isSubmitting;
  }
}
