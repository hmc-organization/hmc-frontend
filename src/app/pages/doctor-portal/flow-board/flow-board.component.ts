import { ChangeDetectorRef, Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CdkDragDrop, CdkDropListGroup, moveItemInArray } from '@angular/cdk/drag-drop';
import { toast } from '@spartan-ng/brain/sonner';
import { HeaderService } from '../../../core/services/header/header';
import { FlowBoardService } from '../../../core/services/flow-board/flow-board';
import {
  FLOW_COLUMNS,
  FlowColumnConfig,
  FlowPatientDTO,
  FlowStage,
  FlowStatus,
  getStageLabel,
  statusToStage,
} from '../../../core/services/flow-board/flow-board.dto';
import { AgendaAlertsComponent } from '../agenda/components/agenda-alerts/agenda-alerts';
import { RecoveryBannerComponent } from './components/recovery-banner/recovery-banner';
import { BoardColumnComponent } from './components/board-column/board-column';
import { TransferDialogComponent } from './components/transfer-dialog/transfer-dialog';

interface BoardColumn {
  config: FlowColumnConfig;
  patients: FlowPatientDTO[];
}

@Component({
  selector: 'app-flow-board',
  standalone: true,
  imports: [
    CommonModule,
    CdkDropListGroup,
    AgendaAlertsComponent,
    RecoveryBannerComponent,
    BoardColumnComponent,
    TransferDialogComponent,
  ],
  templateUrl: './flow-board.component.html',
})
export class FlowBoardComponent implements OnInit {
  private flowBoardService = inject(FlowBoardService);
  private headerService = inject(HeaderService);
  private cdr = inject(ChangeDetectorRef);

  columns: BoardColumn[] = FLOW_COLUMNS.map((config) => ({ config, patients: [] }));

  isLoading = true;

  recoveryOccupied = 0;
  recoveryCapacity = 0;

  transferPatient: FlowPatientDTO | null = null;
  transferInitialStage: FlowStage | null = null;
  isTransferOpen = false;
  isTransferring = false;

  ngOnInit() {
    this.headerService.setHeader(
      'Patient Flow Board',
      'Real-time tracking across urgency & surgery blocks',
    );
    this.loadBoard(true);
  }

  loadBoard(showSkeleton: boolean) {
    if (showSkeleton) {
      this.isLoading = true;
      this.cdr.detectChanges();
    }

    this.flowBoardService.getBoard().subscribe({
      next: (board) => {
        this.columns = FLOW_COLUMNS.map((config) => ({
          config,
          patients: board.patients.filter((patient) => patient.status === config.status),
        }));
        this.recoveryOccupied = board.recoveryOccupied;
        this.recoveryCapacity = board.recoveryTotal;
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Error loading the flow board:', err);
        toast.error(err?.error?.message || 'Failed to load the patient flow board.');
        this.isLoading = false;
        this.cdr.detectChanges();
      },
    });
  }

  // Dropping inside the same column only reorders; dropping in another column opens the
  // transfer dialog to confirm the stage (nothing moves until confirmed).
  onDropped(event: CdkDragDrop<FlowPatientDTO[]>, target: BoardColumn) {
    if (event.previousContainer === event.container) {
      moveItemInArray(event.container.data, event.previousIndex, event.currentIndex);
      return;
    }

    this.openTransfer(event.item.data as FlowPatientDTO, statusToStage(target.config.status));
  }

  openTransfer(patient: FlowPatientDTO, stage?: FlowStage) {
    const order = FLOW_COLUMNS.map((column) => column.status);
    const next = order[Math.min(order.indexOf(patient.status) + 1, order.length - 1)];

    this.transferPatient = patient;
    this.transferInitialStage = stage ?? statusToStage(next);
    this.isTransferOpen = true;
  }

  closeTransfer() {
    this.isTransferOpen = false;
    this.transferPatient = null;
  }

  confirmTransfer(stage: FlowStage) {
    const patient = this.transferPatient;
    if (!patient) return;

    this.isTransferring = true;
    this.flowBoardService.transferPatient(patient.id, stage).subscribe({
      next: () => {
        this.isTransferring = false;
        this.closeTransfer();
        toast.success(`${patient.name} moved to ${getStageLabel(stage)}.`);
        // Reload so the card shows the bed the backend assigned.
        this.loadBoard(false);
      },
      error: (err) => {
        this.isTransferring = false;
        toast.error(err?.error?.message || 'Failed to transfer the patient.');
        this.cdr.detectChanges();
      },
    });
  }
}
