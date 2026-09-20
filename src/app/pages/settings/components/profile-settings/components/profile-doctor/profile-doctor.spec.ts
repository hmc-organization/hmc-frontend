import { ComponentFixture, TestBed } from '@angular/core/testing';
import { signal } from '@angular/core';
import { ProfileDoctorComponent } from './profile-doctor';

describe('ProfileDoctorComponent', () => {
  let component: ProfileDoctorComponent;
  let fixture: ComponentFixture<ProfileDoctorComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProfileDoctorComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ProfileDoctorComponent);
    component = fixture.componentInstance;

    const mockData = {
      specialty: 'Cardiologie',
      licenseNumber: 'DOC-12345',
      biography: 'Médecin cardiologue',
      consultationFee: 50
    };

    (component as any).doctor = signal(mockData);
    (component as any).doctorProfile = mockData;
    (component as any).data = mockData;

    fixture.detectChanges();
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});