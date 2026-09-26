import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CdkDrag, CdkDragDrop, CdkDropList } from '@angular/cdk/drag-drop';
import { HlmSkeletonImports } from '@spartan-ng/helm/skeleton';
import {
  FlowColumnConfig,
  FlowPatientDTO,
} from '../../../../../core/services/flow-board/flow-board.dto';
import { PatientFlowCardComponent } from '../patient-flow-card/patient-flow-card';

@Component({
  selector: 'app-board-column',
  standalone: true,
  imports: [CommonModule, CdkDropList, CdkDrag, HlmSkeletonImports, PatientFlowCardComponent],
  templateUrl: './board-column.html',
})
export class BoardColumnComponent {
  @Input({ required: true }) config!: FlowColumnConfig;
  @Input() patients: FlowPatientDTO[] = [];
  @Input() isLoading = true;

  @Output() dropped = new EventEmitter<CdkDragDrop<FlowPatientDTO[]>>();
  @Output() transfer = new EventEmitter<FlowPatientDTO>();
}
