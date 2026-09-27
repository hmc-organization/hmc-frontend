import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LucideAngularModule, FolderOpen, ClipboardList } from 'lucide-angular';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import {
  MyPatientDTO,
  formatLastSeen,
  getPatientInitials,
} from '../../../../../core/services/my-patients/my-patients.dto';

@Component({
  selector: 'app-patient-card',
  standalone: true,
  imports: [CommonModule, LucideAngularModule, ...HlmButtonImports],
  templateUrl: './patient-card.html',
})
export class PatientCardComponent {
  @Input({ required: true }) patient!: MyPatientDTO;

  @Output() summary = new EventEmitter<MyPatientDTO>();
  @Output() records = new EventEmitter<MyPatientDTO>();

  RecordsIcon = FolderOpen;
  SummaryIcon = ClipboardList;

  get initials(): string {
    return getPatientInitials(this.patient.name);
  }

  get lastSeen(): string | null {
    return formatLastSeen(this.patient.lastVisitDate);
  }
}
