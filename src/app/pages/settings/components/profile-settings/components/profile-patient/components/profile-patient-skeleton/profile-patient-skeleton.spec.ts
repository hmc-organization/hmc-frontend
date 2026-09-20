import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ProfilePatientSkeletonComponent } from './profile-patient-skeleton';

describe('ProfilePatientSkeletonComponent', () => {
  let component: ProfilePatientSkeletonComponent;
  let fixture: ComponentFixture<ProfilePatientSkeletonComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProfilePatientSkeletonComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ProfilePatientSkeletonComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
