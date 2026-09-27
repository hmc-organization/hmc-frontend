import { Component, EventEmitter, Input, OnChanges, Output, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { LucideAngularModule, IdCard, Phone, Plus, Download, Eye } from 'lucide-angular';
import { HlmSkeletonImports } from '@spartan-ng/helm/skeleton';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { toast } from '@spartan-ng/brain/sonner';
import { AgendaType } from '../../../../../core/services/agenda/agenda.dto';
import {
  AllergySeverity,
  ConsultationDocumentDTO,
  ConsultationSessionDTO,
  VitalsDTO,
} from '../../../../../core/services/consultation/consultation.dto';

type EditableVital = 'bloodPressure' | 'heartRate' | 'temperature' | 'weight' | 'height';

@Component({
  selector: 'app-patient-panel',
  standalone: true,
  imports: [CommonModule, FormsModule, LucideAngularModule, HlmSkeletonImports, ...HlmButtonImports],
  templateUrl: './patient-panel.html',
})
export class PatientPanelComponent implements OnChanges {
  @Input() session: ConsultationSessionDTO | null = null;
  @Input() isLoading = true;
  @Input() isSavingVitals = false;
  @Input() isUploading = false;

  @Output() saveVitals = new EventEmitter<VitalsDTO>();
  @Output() vitalsDirty = new EventEmitter<boolean>();
  @Output() insertDocument = new EventEmitter<File>();
  @Output() downloadDocument = new EventEmitter<ConsultationDocumentDTO>();
  @Output() openDocument = new EventEmitter<ConsultationDocumentDTO>();

  IdIcon = IdCard;
  PhoneIcon = Phone;
  PlusIcon = Plus;
  DownloadIcon = Download;
  OpenIcon = Eye;

  vitals: VitalsDTO = { bloodPressure: '', heartRate: null, temperature: null, weight: null, height: null };

  readonly vitalFields: { key: EditableVital; label: string; unit: string; type: 'text' | 'number' }[] = [
    { key: 'bloodPressure', label: 'Blood pressure', unit: 'mmHg', type: 'text' },
    { key: 'heartRate', label: 'Heart rate', unit: 'bpm', type: 'number' },
    { key: 'temperature', label: 'Temperature', unit: '°C', type: 'number' },
    { key: 'weight', label: 'Weight', unit: 'kg', type: 'number' },
    { key: 'height', label: 'Height', unit: 'cm', type: 'number' },
  ];

  private readonly typeLabels: Record<AgendaType, string> = {
    CONSULTATION: 'Consultation',
    FOLLOW_UP: 'Follow-up',
    EMERGENCY: 'Emergency',
  };

  private readonly allergyClasses: Record<AllergySeverity, string> = {
    SEVERE: 'border-red-200 bg-red-50 text-red-600 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-400',
    MODERATE: 'border-amber-200 bg-amber-50 text-amber-600 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-400',
    MILD: 'border-sky-200 bg-sky-50 text-sky-600 dark:border-sky-500/30 dark:bg-sky-500/10 dark:text-sky-400',
  };

  ngOnChanges(changes: SimpleChanges) {
    if (changes['session'] && this.session) {
      this.vitals = { ...this.session.vitals };
    }
  }

  get bmi(): string {
    const { weight, height } = this.vitals;
    if (!weight || !height) return '—';
    return (weight / Math.pow(height / 100, 2)).toFixed(1);
  }

  getInitials(name: string): string {
    return name
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part.charAt(0).toUpperCase())
      .join('');
  }

  getTypeLabel(type: AgendaType): string {
    return this.typeLabels[type];
  }

  getAllergyClass(severity: AllergySeverity): string {
    return this.allergyClasses[severity];
  }

  getAllergyLabel(severity: AllergySeverity): string {
    return severity.charAt(0) + severity.slice(1).toLowerCase();
  }

  readonly maxFileSizeMb = 10;

  onFileSelected(event: Event) {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    input.value = '';

    if (!file) return;

    const isPdf = file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');
    const isImage = file.type.startsWith('image/');

    if (!isPdf && !isImage) {
      toast.error('Only PDF or image files can be inserted.');
      return;
    }

    if (file.size > this.maxFileSizeMb * 1024 * 1024) {
      toast.error(`File is too large (max ${this.maxFileSizeMb} MB).`);
      return;
    }

    this.insertDocument.emit(file);
  }

  onVitalChange() {
    this.vitalsDirty.emit(true);
  }

  onSaveVitals() {
    this.saveVitals.emit({ ...this.vitals });
  }
}
