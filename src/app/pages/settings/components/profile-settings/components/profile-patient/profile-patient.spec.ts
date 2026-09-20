import { ComponentFixture, TestBed } from '@angular/core/testing';
import { signal } from '@angular/core';
import { ProfilePatientComponent } from './profile-patient';

describe('ProfilePatientComponent', () => {
  let component: ProfilePatientComponent;
  let fixture: ComponentFixture<ProfilePatientComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProfilePatientComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ProfilePatientComponent);
    component = fixture.componentInstance;

    const mockData = {
      address: '123 Rue de la Santé',
      city: 'Paris',
      postalCode: '75000',
      emergencyContactName: 'Jean Dupont',
      emergencyContactPhone: '0600000000',
      bloodGroup: 'A+'
    };

    // Couvre à la fois les Signals Angular 19 et les propriétés classiques/services
    (component as any).patient = signal(mockData);
    (component as any).patientProfile = mockData;
    (component as any).data = mockData;

    fixture.detectChanges();
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});