import { ComponentFixture, TestBed } from '@angular/core/testing';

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
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
