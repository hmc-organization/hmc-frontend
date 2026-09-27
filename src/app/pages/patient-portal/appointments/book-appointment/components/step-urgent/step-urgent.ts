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
  @Input() departments: any[] = [];
  @Input() selectedDepartment: any = null;
  @Input() reason = '';
  @Input() symptoms = '';
  @Input() isEmergency = false;
  @Input() fileName = '';
  @Input() isSubmitting = false;

  @Output() departmentChange = new EventEmitter<any>();
  @Output() reasonChange = new EventEmitter<string>();
  @Output() symptomsChange = new EventEmitter<string>();
  @Output() toggleEmergency = new EventEmitter<void>();
  @Output() cancelEmergency = new EventEmitter<Event>();
  @Output() fileSelected = new EventEmitter<Event>();
  @Output() goBack = new EventEmitter<void>();
  @Output() submitUrgent = new EventEmitter<void>();

  onDeptChange(dept: any) {
    this.departmentChange.emit(dept);
  }
  onReasonInput(val: string) {
    this.reasonChange.emit(val);
  }
  onSymptomsInput(val: string) {
    this.symptomsChange.emit(val);
  }

  canSubmitEmergency(): boolean {
    return (
      !!this.selectedDepartment &&
      this.reason.trim().length > 4 &&
      this.symptoms.trim().length > 4 &&
      !this.isSubmitting
    );
  }
}
