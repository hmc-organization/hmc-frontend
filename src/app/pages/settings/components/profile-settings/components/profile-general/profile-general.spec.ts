import { ComponentFixture, TestBed } from '@angular/core/testing';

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
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
