import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DepartmentFormModalComponent } from './department-form-modal';

describe('DepartmentFormModalComponent', () => {
  let component: DepartmentFormModalComponent;
  let fixture: ComponentFixture<DepartmentFormModalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DepartmentFormModalComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(DepartmentFormModalComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
