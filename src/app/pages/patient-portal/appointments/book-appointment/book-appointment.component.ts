import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';

import {
  LucideAngularModule,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Cpu,
  Clock3,
  LockKeyhole,
} from 'lucide-angular';

import { AuthService } from '../../../../core/services/auth/auth';
import { HeaderService } from '../../../../core/services/header/header';

interface TimeSlot {
  time: string;
  available: boolean;
}

@Component({
  selector: 'app-book-appointment',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    RouterLink,
    LucideAngularModule,
  ],
  templateUrl: './book-appointment.component.html',
})
export class BookAppointmentComponent implements OnInit {
  public authService = inject(AuthService);

  private headerService = inject(HeaderService);

  readonly calendarIcon = CalendarDays;
  readonly chevronLeftIcon = ChevronLeft;
  readonly chevronRightIcon = ChevronRight;
  readonly cpuIcon = Cpu;
  readonly clockIcon = Clock3;
  readonly lockIcon = LockKeyhole;

  selectedDate = 15;

  selectedService = '';

  selectedDoctor = '';

  selectedTime = '';

  reason = '';

  symptoms = '';

  readonly services = [
    'Cardiology',
    'General Practice',
    'Neurology',
    'Dermatology',
    'Pediatrics',
  ];

  readonly doctors = [
    'Dr. Jenkins',
    'Dr. Smith',
    'Dr. Patel',
    'Dr. Sarah Jenkins',
  ];

  readonly timeSlots: TimeSlot[] = [
    { time: '09:00 AM', available: true },
    { time: '09:30 AM', available: true },
    { time: '10:00 AM', available: false },
    { time: '11:00 AM', available: true },
    { time: '02:00 PM', available: true },
    { time: '03:30 PM', available: false },
    { time: '04:00 PM', available: true },
    { time: '05:00 PM', available: true },
  ];

  readonly calendarWeeks = [
    [
      { day: 1, available: true },
      { day: 2, available: true },
      { day: 3, available: true },
      { day: 4, available: true },
      { day: 5, available: false },
      { day: 6, available: false },
      { day: 7, available: true },
    ],
    [
      { day: 8, available: true },
      { day: 9, available: true },
      { day: 10, available: true },
      { day: 11, available: true },
      { day: 12, available: false },
      { day: 13, available: false },
      { day: 14, available: true },
    ],
    [
      { day: 15, available: true },
      { day: 16, available: true },
      { day: 17, available: true },
      { day: 18, available: true },
      { day: 19, available: false },
      { day: 20, available: false },
      { day: 21, available: true },
    ],
    [
      { day: 22, available: true },
      { day: 23, available: true },
      { day: 24, available: true },
      { day: 25, available: true },
      { day: 26, available: true },
      { day: 27, available: true },
      { day: 28, available: true },
    ],
    [
      { day: 29, available: true },
      { day: 30, available: true },
      { day: 31, available: true },
      { day: null, available: false },
      { day: null, available: false },
      { day: null, available: false },
      { day: null, available: false },
    ],
  ];

  ngOnInit(): void {
    this.headerService.setHeader(
      'Book Appointment',
      'AI evaluates your symptoms to prioritize care'
    );
  }

  selectDate(day: number | null): void {
    if (day === null) {
      return;
    }

    this.selectedDate = day;
  }

  selectTime(slot: TimeSlot): void {
    if (!slot.available) {
      return;
    }

    this.selectedTime = slot.time;
  }

  submitAppointment(): void {
    console.log('Appointment submitted:', {
      service: this.selectedService,
      doctor: this.selectedDoctor,
      date: this.selectedDate,
      time: this.selectedTime,
      reason: this.reason,
      symptoms: this.symptoms,
    });
  }
}
