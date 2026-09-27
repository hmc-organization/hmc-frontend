import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LucideAngularModule, Heart } from 'lucide-angular';
import { HlmSkeletonImports } from '@spartan-ng/helm/skeleton';
import { VitalsDTO } from '../../../../../core/services/consultation/consultation.dto';
import { calculateBmi } from '../../../../../core/services/my-patients/my-patients.dto';

@Component({
  selector: 'app-vitals-card',
  standalone: true,
  imports: [CommonModule, LucideAngularModule, HlmSkeletonImports],
  templateUrl: './vitals-card.html',
})
export class VitalsCardComponent {
  @Input() vitals: VitalsDTO | null = null;
  @Input() isLoading = true;

  VitalsIcon = Heart;

  get tiles(): { label: string; value: string; unit: string }[] {
    const vitals = this.vitals;
    const show = (value: string | number | null | undefined) =>
      value === null || value === undefined || value === '' ? '—' : String(value);

    return [
      { label: 'Blood pressure', value: show(vitals?.bloodPressure), unit: 'mmHg' },
      { label: 'Heart rate', value: show(vitals?.heartRate), unit: 'bpm' },
      { label: 'Temperature', value: show(vitals?.temperature), unit: '°C' },
      { label: 'Weight', value: show(vitals?.weight), unit: 'kg' },
      { label: 'SpO₂', value: show(vitals?.spo2), unit: '%' },
      { label: 'BMI', value: calculateBmi(vitals?.weight ?? null, vitals?.height ?? null), unit: '' },
    ];
  }
}
