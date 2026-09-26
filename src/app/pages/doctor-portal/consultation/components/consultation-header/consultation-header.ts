import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LucideAngularModule, CalendarDays, Clock, CalendarCheck } from 'lucide-angular';
import { HlmSkeletonImports } from '@spartan-ng/helm/skeleton';
import { HlmButtonImports } from '@spartan-ng/helm/button';

@Component({
  selector: 'app-consultation-header',
  standalone: true,
  imports: [CommonModule, LucideAngularModule, HlmSkeletonImports, ...HlmButtonImports],
  templateUrl: './consultation-header.html',
})
export class ConsultationHeaderComponent {
  @Input() scheduledTime = '';
  @Input() elapsed = '00:00';
  @Input() isLoading = true;

  @Output() scheduleFollowUp = new EventEmitter<void>();
  @Output() endConsultation = new EventEmitter<void>();

  CalendarIcon = CalendarDays;
  ClockIcon = Clock;
  FollowUpIcon = CalendarCheck;
}
