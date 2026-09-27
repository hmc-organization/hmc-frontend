import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { LucideAngularModule, FolderOpen, Upload, Download, Eye } from 'lucide-angular';
import { HlmSkeletonImports } from '@spartan-ng/helm/skeleton';
import { toast } from '@spartan-ng/brain/sonner';
import { RecordDocumentDTO } from '../../../../../core/services/records/records.dto';

@Component({
  selector: 'app-documents-card',
  standalone: true,
  imports: [CommonModule, DatePipe, LucideAngularModule, HlmSkeletonImports],
  templateUrl: './documents-card.html',
})
export class DocumentsCardComponent {
  @Input() documents: RecordDocumentDTO[] = [];
  @Input() isLoading = true;
  @Input() isUploading = false;

  @Output() upload = new EventEmitter<File>();
  @Output() openDocument = new EventEmitter<RecordDocumentDTO>();
  @Output() downloadDocument = new EventEmitter<RecordDocumentDTO>();

  HeaderIcon = FolderOpen;
  UploadIcon = Upload;
  DownloadIcon = Download;
  OpenIcon = Eye;

  readonly maxFileSizeMb = 10;

  onFileSelected(event: Event) {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    input.value = '';

    if (!file) return;

    const isPdf = file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');

    if (!isPdf && !file.type.startsWith('image/')) {
      toast.error('Only PDF or image files can be uploaded.');
      return;
    }

    if (file.size > this.maxFileSizeMb * 1024 * 1024) {
      toast.error(`File is too large (max ${this.maxFileSizeMb} MB).`);
      return;
    }

    this.upload.emit(file);
  }
}
