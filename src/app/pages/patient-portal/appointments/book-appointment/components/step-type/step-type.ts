import { Component, EventEmitter, Output } from '@angular/core';

@Component({
  selector: 'app-step-type',
  standalone: true,
  templateUrl: './step-type.html',
})
export class StepTypeComponent {
  @Output() selectType = new EventEmitter<'scheduled' | 'urgent'>();
  currentYear = new Date().getFullYear();
}
