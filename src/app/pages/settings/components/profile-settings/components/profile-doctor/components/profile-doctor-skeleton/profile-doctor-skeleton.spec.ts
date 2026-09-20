import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ProfileDoctorSkeletonComponent } from './profile-doctor-skeleton';

describe('ProfileDoctorSkeletonComponent', () => {
  let component: ProfileDoctorSkeletonComponent;
  let fixture: ComponentFixture<ProfileDoctorSkeletonComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProfileDoctorSkeletonComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ProfileDoctorSkeletonComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
