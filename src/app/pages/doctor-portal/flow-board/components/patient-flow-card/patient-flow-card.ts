import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LucideAngularModule, Stethoscope, MapPin, ArrowRight } from 'lucide-angular';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import {
  FlowPatientDTO,
  TriageLevel,
} from '../../../../../core/services/flow-board/flow-board.dto';

@Component({
  selector: 'app-patient-flow-card',
  standalone: true,
  imports: [CommonModule, LucideAngularModule, ...HlmButtonImports],
  templateUrl: './patient-flow-card.html',
})
export class PatientFlowCardComponent {
  @Input({ required: true }) patient!: FlowPatientDTO;

  @Output() transfer = new EventEmitter<FlowPatientDTO>();

  DoctorIcon = Stethoscope;
  LocationIcon = MapPin;
  ArrowIcon = ArrowRight;

  private readonly levelLabels: Record<TriageLevel, string> = {
    CRITICAL: 'Critical',
    URGENT: 'Urgent',
    STABLE: 'Stable',
  };

  private readonly levelClasses: Record<TriageLevel, string> = {
    CRITICAL: 'bg-red-50 text-red-600 dark:bg-red-500/10 dark:text-red-400',
    URGENT: 'bg-amber-50 text-amber-500 dark:bg-amber-500/10 dark:text-amber-400',
    STABLE: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400',
  };

  private readonly dotClasses: Record<TriageLevel, string> = {
    CRITICAL: 'bg-red-500',
    URGENT: 'bg-amber-500',
    STABLE: 'bg-emerald-500',
  };

  get level(): TriageLevel {
    return this.patient.priority;
  }

  get levelLabel(): string {
    return this.levelLabels[this.level];
  }

  get levelClass(): string {
    return this.levelClasses[this.level];
  }

  get dotClass(): string {
    return this.dotClasses[this.level];
  }
}
