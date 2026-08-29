import { ComponentFixture, TestBed } from '@angular/core/testing';

import { NavMainComponent } from './nav-main.component';

describe('NavMain', () => {
  let component: NavMainComponent;
  let fixture: ComponentFixture<NavMainComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [NavMainComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(NavMainComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
