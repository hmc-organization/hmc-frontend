import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HlmSkeletonImports } from '@spartan-ng/helm/skeleton';
import {
  ChartAxis,
  WorkloadDayDTO,
  buildAxis,
} from '../../../../../core/services/workload/workload.dto';

@Component({
  selector: 'app-daily-chart',
  standalone: true,
  imports: [CommonModule, HlmSkeletonImports],
  templateUrl: './daily-chart.html',
})
export class DailyChartComponent {
  @Input() days: WorkloadDayDTO[] = [];
  @Input() isLoading = true;

  get axis(): ChartAxis {
    return buildAxis(Math.max(0, ...this.days.map((day) => day.completed + day.cancelled)));
  }

  get columns(): string {
    return `repeat(${Math.max(1, this.days.length)}, minmax(0, 1fr))`;
  }

  percent(value: number): number {
    return (value / this.axis.max) * 100;
  }
}
