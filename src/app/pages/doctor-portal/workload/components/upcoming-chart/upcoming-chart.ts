import { Component, Input } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { HlmSkeletonImports } from '@spartan-ng/helm/skeleton';
import {
  ChartAxis,
  UpcomingLoadDTO,
  buildAxis,
} from '../../../../../core/services/workload/workload.dto';

@Component({
  selector: 'app-upcoming-chart',
  standalone: true,
  imports: [CommonModule, DatePipe, HlmSkeletonImports],
  templateUrl: './upcoming-chart.html',
})
export class UpcomingChartComponent {
  @Input() days: UpcomingLoadDTO[] = [];
  @Input() isLoading = true;

  get axis(): ChartAxis {
    return buildAxis(Math.max(0, ...this.days.map((day) => day.count)));
  }

  get columns(): string {
    return `repeat(${Math.max(1, this.days.length)}, minmax(0, 1fr))`;
  }

  percent(value: number): number {
    return (value / this.axis.max) * 100;
  }
}
