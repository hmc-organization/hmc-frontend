import { Component, EventEmitter, Input, OnChanges, Output, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { LucideAngularModule, X } from 'lucide-angular';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmInputImports } from '@spartan-ng/helm/input';
import { AllergyDTO, AllergySeverity } from '../../../../../core/services/consultation/consultation.dto';

@Component({
  selector: 'app-add-allergy-dialog',
  standalone: true,
  imports: [CommonModule, FormsModule, LucideAngularModule, ...HlmButtonImports, ...HlmInputImports],
  templateUrl: './add-allergy-dialog.html',
})
export class AddAllergyDialogComponent implements OnChanges {
  @Input() isOpen = false;
  @Input() isSaving = false;

  @Output() close = new EventEmitter<void>();
  @Output() add = new EventEmitter<AllergyDTO>();

  CloseIcon = X;

  name = '';
  severity: AllergySeverity = 'MILD';

  readonly severities: { label: string; value: AllergySeverity }[] = [
    { label: 'Mild', value: 'MILD' },
    { label: 'Moderate', value: 'MODERATE' },
    { label: 'Severe', value: 'SEVERE' },
  ];

  ngOnChanges(changes: SimpleChanges) {
    if (changes['isOpen'] && this.isOpen) {
      this.name = '';
      this.severity = 'MILD';
    }
  }

  onSubmit() {
    const name = this.name.trim();
    if (!name) return;
    this.add.emit({ name, severity: this.severity });
  }

  onBackdropClick(event: MouseEvent) {
    if (event.target === event.currentTarget) {
      this.close.emit();
    }
  }
}
