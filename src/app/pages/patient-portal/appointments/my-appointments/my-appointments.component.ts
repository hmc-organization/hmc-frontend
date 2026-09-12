import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';

import {
  LucideAngularModule,
  Plus,
  CreditCard,
} from 'lucide-angular';

import { AuthService } from '../../../../core/services/auth/auth';
import { HeaderService } from '../../../../core/services/header/header';

interface Appointment {
  date: string;
  time: string;
  department: string;
  doctor: string;
  status: 'Pending Payment' | 'Completed';
}

@Component({
  selector: 'app-my-appointments',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    LucideAngularModule,
  ],
  templateUrl: './my-appointments.component.html',
})
export class MyAppointmentsComponent implements OnInit {
  public authService = inject(AuthService);

  private headerService = inject(HeaderService);

  readonly plusIcon = Plus;
  readonly creditCardIcon = CreditCard;

  appointments: Appointment[] = [
    {
      date: 'Oct 15, 2026',
      time: '10:00 AM',
      department: 'Cardiology',
      doctor: 'Dr. Jenkins',
      status: 'Pending Payment',
    },
    {
      date: 'Oct 09, 2026',
      time: '02:30 PM',
      department: 'General Practice',
      doctor: 'Dr. Smith',
      status: 'Completed',
    },
    {
      date: 'Aug 21, 2026',
      time: '09:15 AM',
      department: 'Neurology',
      doctor: 'Dr. Patel',
      status: 'Completed',
    },
  ];

  ngOnInit(): void {
    this.headerService.setHeader(
      'My Appointments',
      'Manage your scheduled visits and history'
    );
  }

  payNow(appointment: Appointment): void {
    console.log('Pay appointment:', appointment);
  }

  viewDetails(appointment: Appointment): void {
    console.log('View appointment:', appointment);
  }
}
