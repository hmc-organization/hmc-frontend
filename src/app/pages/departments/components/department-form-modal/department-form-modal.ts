import {
  Component,
  EventEmitter,
  Input,
  OnChanges,
  OnInit,
  Output,
  SimpleChanges,
  inject,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { LucideAngularModule, X } from 'lucide-angular';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmInputImports } from '@spartan-ng/helm/input';
import { DepartmentDTO } from '../../../../core/services/department/department.dto';

@Component({
  selector: 'app-department-form-modal',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    LucideAngularModule,
    HlmInputImports,
    HlmButtonImports,
  ],
  templateUrl: './department-form-modal.html',
})
export class DepartmentFormModalComponent implements OnInit, OnChanges {
  private fb = inject(FormBuilder);

  @Input() isOpen = false;
  @Input() mode: 'create' | 'edit' = 'create';
  @Input() departmentData: DepartmentDTO | null = null;

  @Output() close = new EventEmitter<void>();
  @Output() submitForm = new EventEmitter<Partial<DepartmentDTO>>();

  CloseIcon = X;
  deptForm!: FormGroup;

  ngOnInit() {
    this.initForm();
  }

  ngOnChanges(changes: SimpleChanges) {
    if ((changes['isOpen'] && this.isOpen) || changes['departmentData']) {
      this.initForm();
    }
  }

  initForm() {
    this.deptForm = this.fb.group({
<<<<<<< HEAD
      name: [this.departmentData?.name || '', [Validators.required, Validators.minLength(2)]],
      description: [this.departmentData?.description || '', [Validators.required]],
=======
      name: [
        this.departmentData?.name || '',
        [
          Validators.required,
          Validators.minLength(2),
          Validators.maxLength(100),
          Validators.pattern(/^[a-zA-ZÀ-ÿ0-9\s&'-]+$/),
        ],
      ],
      description: [
        this.departmentData?.description || '',
        [Validators.required, Validators.maxLength(500), Validators.pattern(/^[^<>]*$/)],
      ],
>>>>>>> 35085ccf459ed12f1c4bc8f8ece04afed6db66fa
    });
  }

  onSave() {
    if (this.deptForm.valid) {
      const formValue = this.deptForm.value;

      const payload: Partial<DepartmentDTO> = {
        name: formValue.name,
        description: formValue.description,
      };

      this.submitForm.emit(payload);
    } else {
      this.deptForm.markAllAsTouched();
    }
  }

  onBackdropClick(event: MouseEvent) {
    if (event.target === event.currentTarget) {
      this.onClose();
    }
  }

  onClose() {
    this.close.emit();
  }
}
