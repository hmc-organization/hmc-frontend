import { ComponentFixture, TestBed } from '@angular/core/testing';
import { signal } from '@angular/core';
import { ProfileGeneralComponent } from './profile-general';

describe('ProfileGeneralComponent', () => {
  let component: ProfileGeneralComponent;
  let fixture: ComponentFixture<ProfileGeneralComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProfileGeneralComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ProfileGeneralComponent);
    component = fixture.componentInstance;

    const mockData = {
      firstName: 'Jean',
      lastName: 'Dupont',
      email: 'jean.dupont@example.com',
      phoneNumber: '0600000000'
    };

    (component as any).user = signal(mockData);
    (component as any).userProfile = mockData;
    (component as any).data = mockData;

    fixture.detectChanges();
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});