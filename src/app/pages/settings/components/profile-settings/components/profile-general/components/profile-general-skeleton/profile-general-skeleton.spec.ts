import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ProfileGeneralSkeletonComponent } from './profile-general-skeleton';

describe('ProfileGeneralSkeletonComponent', () => {
  let component: ProfileGeneralSkeletonComponent;
  let fixture: ComponentFixture<ProfileGeneralSkeletonComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProfileGeneralSkeletonComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ProfileGeneralSkeletonComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
