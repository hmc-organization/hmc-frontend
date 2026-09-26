import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HlmSkeletonImports } from '@spartan-ng/helm/skeleton';
import { AgendaType } from '../../../../../core/services/agenda/agenda.dto';
import {
  ChartAxis,
  WorkloadTypeDTO,
  buildAxis,
} from '../../../../../core/services/workload/workload.dto';

@Component({
  selector: 'app-type-chart',
  standalone: true,
  imports: [CommonModule, HlmSkeletonImports],
  templateUrl: './type-chart.html',
})
export class TypeChartComponent {
  @Input() types: WorkloadTypeDTO[] = [];
  @Input() isLoading = true;

  private readonly labels: Record<AgendaType, string> = {
    CONSULTATION: 'Consultation',
    FOLLOW_UP: 'Follow-up',
    EMERGENCY: 'Emergency',
  };

  private readonly colors: Record<AgendaType, string> = {
    CONSULTATION: 'bg-sky-500',
    FOLLOW_UP: 'bg-cyan-500',
    EMERGENCY: 'bg-red-600',
  };

  get axis(): ChartAxis {
    return buildAxis(Math.max(0, ...this.types.map((item) => item.count)));
  }

  percent(value: number): number {
    return (value / this.axis.max) * 100;
  }

  getLabel(type: AgendaType): string {
    return this.labels[type];
  }

  getColor(type: AgendaType): string {
    return this.colors[type];
  }
}
