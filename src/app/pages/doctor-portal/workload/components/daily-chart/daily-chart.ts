import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HlmSkeletonImports } from '@spartan-ng/helm/skeleton';
import {
  ChartAxis,
  WorkloadDayDTO,
  buildAxis,
} from '../../../../../core/services/workload/workload.dto';

// Above this many bars (typically the month view), full weekday labels collide,
// so only the day-of-month number is shown, and not under every single bar.
const DENSE_THRESHOLD = 10;
const MAX_VISIBLE_LABELS = 10;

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

  get isDense(): boolean {
    return this.days.length > DENSE_THRESHOLD;
  }

  private get labelStep(): number {
    return Math.max(1, Math.ceil(this.days.length / MAX_VISIBLE_LABELS));
  }

  // In the dense (month) view only every Nth bar gets a label, and it's the day number.
  displayLabel(day: WorkloadDayDTO, index: number): string {
    if (!this.isDense) return day.label;
    if (index % this.labelStep !== 0) return '';

    const date = new Date(`${day.date}T00:00:00`);
    return isNaN(date.getTime()) ? day.label : String(date.getDate());
  }

  percent(value: number): number {
    return (value / this.axis.max) * 100;
  }
}
