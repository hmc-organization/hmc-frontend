import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LucideAngularModule, X, TriangleAlert } from 'lucide-angular';
import { HlmButtonImports } from '@spartan-ng/helm/button';

@Component({
  selector: 'app-end-consultation-dialog',
  standalone: true,
  imports: [CommonModule, LucideAngularModule, ...HlmButtonImports],
  templateUrl: './end-consultation-dialog.html',
})
export class EndConsultationDialogComponent {
  @Input() isOpen = false;
  @Input() hasUnsavedChanges = false;
  @Input() isEnding = false;

  @Output() close = new EventEmitter<void>();
  @Output() confirm = new EventEmitter<void>();

  CloseIcon = X;
  WarningIcon = TriangleAlert;

  onBackdropClick(event: MouseEvent) {
    if (event.target === event.currentTarget) {
      this.close.emit();
    }
  }
}
