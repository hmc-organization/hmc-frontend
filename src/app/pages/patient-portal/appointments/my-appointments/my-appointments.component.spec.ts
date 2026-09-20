import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router'; 

import { MyAppointmentsComponent } from './my-appointments.component';
import { AuthService } from '../../../../core/services/auth/auth';
import { HeaderService } from '../../../../core/services/header/header';

describe('MyAppointmentsComponent', () => {
  let component: MyAppointmentsComponent;
  let fixture: ComponentFixture<MyAppointmentsComponent>;

  const authServiceMock = {
    getCurrentUser: () => ({
      name: 'John Doe',
      email: 'john.doe@example.com',
      role: 'PATIENT',
    }),
  };

  const headerServiceMock = {
    setHeader: vi.fn(),
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MyAppointmentsComponent],
      providers: [
        provideRouter([]), // 
        {
          provide: AuthService,
          useValue: authServiceMock,
        },
        {
          provide: HeaderService,
          useValue: headerServiceMock,
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(MyAppointmentsComponent);
    component = fixture.componentInstance;

    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should contain 3 appointments', () => {
    expect(component.appointments.length).toBe(3);
  });

  it('should display My Appointments data', () => {
    const compiled = fixture.nativeElement as HTMLElement;

    expect(compiled.textContent).toContain('Oct 15, 2026');
    expect(compiled.textContent).toContain('Cardiology');
    expect(compiled.textContent).toContain('Dr. Jenkins');
    expect(compiled.textContent).toContain('Pending Payment');
  });

  it('should set the correct header', () => {
    expect(headerServiceMock.setHeader).toHaveBeenCalledWith(
      'My Appointments',
      'Manage your scheduled visits and history'
    );
  });
});