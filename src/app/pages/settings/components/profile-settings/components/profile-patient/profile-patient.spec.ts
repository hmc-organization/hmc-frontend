import { ComponentFixture, TestBed } from '@angular/core/testing';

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
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
