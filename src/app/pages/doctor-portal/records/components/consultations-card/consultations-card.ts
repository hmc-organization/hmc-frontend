import { Component, Input } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { LucideAngularModule, Stethoscope, FileText } from 'lucide-angular';
import { HlmSkeletonImports } from '@spartan-ng/helm/skeleton';
import { RecordConsultationDTO } from '../../../../../core/services/records/records.dto';

@Component({
  selector: 'app-consultations-card',
  standalone: true,
  imports: [CommonModule, DatePipe, LucideAngularModule, HlmSkeletonImports],
  templateUrl: './consultations-card.html',
})
export class ConsultationsCardComponent {
  @Input() consultations: RecordConsultationDTO[] = [];
  @Input() isLoading = true;

  HeaderIcon = Stethoscope;
  VisitIcon = FileText;
}
