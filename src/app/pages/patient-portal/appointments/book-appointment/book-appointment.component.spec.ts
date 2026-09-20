import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router'; // 

import { BookAppointmentComponent } from './book-appointment.component';

import { AuthService } from '../../../../core/services/auth/auth';
import { HeaderService } from '../../../../core/services/header/header';

describe('BookAppointmentComponent', () => {
  let component: BookAppointmentComponent;
  let fixture: ComponentFixture<BookAppointmentComponent>;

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
      imports: [BookAppointmentComponent],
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

    fixture = TestBed.createComponent(BookAppointmentComponent);

    component = fixture.componentInstance;

    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should contain the appointment services', () => {
    expect(component.services.length).toBeGreaterThan(0);
  });

  it('should contain available time slots', () => {
    expect(component.timeSlots.length).toBe(8);
  });

  it('should select a date', () => {
    component.selectDate(20);

    expect(component.selectedDate).toBe(20);
  });

  it('should select an available time', () => {
    component.selectTime({
      time: '09:00 AM',
      available: true,
    });

    expect(component.selectedTime).toBe('09:00 AM');
  });

  it('should not select an unavailable time', () => {
    component.selectTime({
      time: '10:00 AM',
      available: false,
    });

    expect(component.selectedTime).toBe('');
  });

  it('should set the correct header', () => {
    expect(headerServiceMock.setHeader).toHaveBeenCalledWith(
      'Book Appointment',
      'AI evaluates your symptoms to prioritize care'
    );
  });
});