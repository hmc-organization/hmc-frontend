import { Component, EventEmitter, Input, OnChanges, Output, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LucideAngularModule, X, MapPin } from 'lucide-angular';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import {
  FLOW_STAGE_OPTIONS,
  FlowPatientDTO,
  FlowStage,
} from '../../../../../core/services/flow-board/flow-board.dto';

@Component({
  selector: 'app-transfer-dialog',
  standalone: true,
  imports: [CommonModule, LucideAngularModule, ...HlmButtonImports],
  templateUrl: './transfer-dialog.html',
})
export class TransferDialogComponent implements OnChanges {
  @Input() isOpen = false;
  @Input() patient: FlowPatientDTO | null = null;
  @Input() initialStage: FlowStage | null = null;
  @Input() isSaving = false;

  @Output() close = new EventEmitter<void>();
  @Output() confirm = new EventEmitter<FlowStage>();

  CloseIcon = X;
  LocationIcon = MapPin;

  readonly stages = FLOW_STAGE_OPTIONS;

  stage: FlowStage = 'WAITING';

  ngOnChanges(changes: SimpleChanges) {
    if ((changes['isOpen'] || changes['patient']) && this.isOpen && this.patient) {
      this.stage = this.initialStage ?? this.patient.stage;
    }
  }

  get canConfirm(): boolean {
    return !!this.patient && !this.isSaving && this.stage !== this.patient.stage;
  }

  onConfirm() {
    if (!this.canConfirm) return;
    this.confirm.emit(this.stage);
  }

  onBackdropClick(event: MouseEvent) {
    if (event.target === event.currentTarget) {
      this.close.emit();
    }
  }
}
