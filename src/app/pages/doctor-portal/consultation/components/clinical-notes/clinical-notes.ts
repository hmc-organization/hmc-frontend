import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { LucideAngularModule, ClipboardList, Plus } from 'lucide-angular';
import { HlmSkeletonImports } from '@spartan-ng/helm/skeleton';
import { HlmButtonImports } from '@spartan-ng/helm/button';

@Component({
  selector: 'app-clinical-notes',
  standalone: true,
  imports: [CommonModule, FormsModule, LucideAngularModule, HlmSkeletonImports, ...HlmButtonImports],
  templateUrl: './clinical-notes.html',
})
export class ClinicalNotesComponent {
  @Input() notes = '';
  @Input() savedAt: string | null = null;
  @Input() isDirty = false;
  @Input() isSaving = false;
  @Input() isLoading = true;

  @Output() notesChange = new EventEmitter<string>();
  @Output() save = new EventEmitter<void>();
  @Output() addPrescription = new EventEmitter<void>();
  @Output() addAllergy = new EventEmitter<void>();

  NotesIcon = ClipboardList;
  PlusIcon = Plus;
}
