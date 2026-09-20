import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import {
  LucideAngularModule,
  Calendar,
  Folder,
  Pill,
  CreditCard,
  Bell,
  LifeBuoy,
  MessageSquare,
  User,
  ChevronsUpDown,
  Cpu,
  ShieldCheck,
  Building,
  Building2,
  Stethoscope,
  ClipboardList,
  LayoutDashboard,
  Users,
  Activity,
  CalendarDays,
  Timer,
  CalendarClock,
  Gauge,
  BedDouble,
} from 'lucide-angular';

import { HlmSidebarImports } from '@spartan-ng/helm/sidebar';
import { NavMainComponent } from '../nav-main/nav-main.component';
import { NavUserComponent } from '../nav-user/nav-user.component';
import { AuthService } from '../../../../core/services/auth/auth';

@Component({
  selector: 'spartan-app-sidebar-inset',
  standalone: true,
  imports: [HlmSidebarImports, LucideAngularModule, NavMainComponent, NavUserComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './app-sidebar.component.html',
})
export class AppSidebarComponent {
  public authService = inject(AuthService);

  readonly chevronsIcon = ChevronsUpDown;

  // ==========================================
  // CURRENT USER
  // ==========================================
  public mappedUser = computed(() => {
    const u = this.authService.getCurrentUser();

    if (!u) {
      return null;
    }

    return {
      name: u.name,
      email: u.email,
    };
  });

  // ==========================================
  // WORKSPACE CONFIGURATION
  // ==========================================
  public workspaceConfig = computed(() => {
    const role = this.authService.getCurrentUser()?.role;

    switch (role) {
      case 'IT_DEV':
        return {
          label: 'WORKSPACE',
          title: 'IT Dev',
          icon: Cpu,
          menuLabel: 'DEV & SUPPORT',
        };

      case 'IT_MANAGER':
        return {
          label: 'WORKSPACE',
          title: 'IT Manager',
          icon: ShieldCheck,
          menuLabel: 'IT ADMINISTRATION',
        };

      case 'DIRECTOR':
        return {
          label: 'WORKSPACE',
          title: 'Director',
          icon: Building,
          menuLabel: 'BUSINESS ADMIN',
        };

      case 'DOCTOR':
        return {
          label: 'WORKSPACE',
          title: 'Doctor',
          icon: Stethoscope,
          menuLabel: 'CLINICAL',
        };

      case 'RECEPTIONIST':
        return {
          label: 'WORKSPACE',
          title: 'Receptionist',
          icon: ClipboardList,
          menuLabel: 'FRONT DESK',
        };

      case 'PATIENT':
      default:
        return {
          label: 'WORKSPACE',
          title: 'Patient',
          icon: User,
          menuLabel: 'MENU',
        };
    }
  });

  // ==========================================
  // NAVIGATION ITEMS
  // ==========================================
  public navItems = computed(() => {
    const role = this.authService.getCurrentUser()?.role;

    switch (role) {
      // ==========================================
      // IT DEV
      // ==========================================
      case 'IT_DEV':
        return [
          {
            title: 'System Monitoring',
            url: '/system-monitoring',
            icon: Gauge,
          },
          {
            title: 'Security Logs',
            url: '/security-logs',
            icon: ShieldCheck,
          },
          {
            title: 'AI Module Settings',
            url: '/ai-settings',
            icon: Cpu,
          },
        ];

      // ==========================================
      // IT MANAGER
      // ==========================================
      case 'IT_MANAGER':
        return [
          {
            title: 'System Overview',
            url: '/overview',
            icon: LayoutDashboard,
          },
          {
            title: 'User Management',
            url: '/users',
            icon: Users,
          },
          {
            title: 'Departments',
            url: '/departments',
            icon: Building2,
          },
          {
<<<<<<< HEAD
=======
            title: 'Rooms Management',
            url: '/rooms',
            icon: BedDouble,
          },
          {
>>>>>>> 35085ccf459ed12f1c4bc8f8ece04afed6db66fa
            title: 'Security Logs',
            url: '/security-logs',
            icon: ShieldCheck,
          },
          {
            title: 'AI Module Settings',
            url: '/ai-settings',
            icon: Cpu,
          },
        ];

      // ==========================================
      // DIRECTOR
      // ==========================================
      case 'DIRECTOR':
        return [
          {
            title: 'Overview',
            url: '/overview',
            icon: LayoutDashboard,
          },
          {
            title: 'Departments',
            url: '/departments',
            icon: Building2,
          },
          {
<<<<<<< HEAD
=======
            title: 'Rooms Management',
            url: '/rooms',
            icon: BedDouble,
          },
          {
>>>>>>> 35085ccf459ed12f1c4bc8f8ece04afed6db66fa
            title: 'Staff Management',
            url: '/staff',
            icon: Users,
          },
          {
            title: 'Statistics',
            url: '/statistics',
            icon: Activity,
          },
          {
            title: 'Payments',
            url: '/billing',
            icon: CreditCard,
          },
        ];

      // ==========================================
      // DOCTOR
      // ==========================================
      case 'DOCTOR':
        return [
          {
            title: 'My Agenda',
            url: '/appointments',
            icon: CalendarDays,
          },
          {
            title: 'My Patients',
            url: '/patients',
            icon: Users,
          },
          {
            title: 'Medical Records',
            url: '/records',
            icon: Folder,
          },
          {
            title: 'AI Triage Queue',
            url: '/triage-queue',
            icon: Activity,
            badge: '4',
          },
          {
            title: 'Prescriptions',
            url: '/prescriptions',
            icon: Pill,
          },
          {
            title: 'My Workload',
            url: '/workload',
            icon: Timer,
          },
        ];

      // ==========================================
      // RECEPTIONIST
      // ==========================================
      case 'RECEPTIONIST':
        return [
          {
            title: 'Appointments',
            url: '/appointments',
            icon: CalendarClock,
          },
          {
            title: 'Patient Directory',
            url: '/patients',
            icon: Users,
          },
          {
            title: 'Live Triage Queue',
            url: '/triage-queue',
            icon: Activity,
            badge: '4',
          },
          {
            title: 'Billing',
            url: '/billing',
            icon: CreditCard,
          },
          {
            title: 'Notifications',
            url: '/notifications',
            icon: Bell,
            badge: '2',
          },
        ];

      // ==========================================
      // PATIENT
      // ==========================================
      case 'PATIENT':
      default:
        return [
          {
            title: 'Overview',
            url: '/overview',
            icon: LayoutDashboard,
          },
          {
            title: 'Appointments',
            icon: Calendar,
            items: [
              {
                title: 'My Appointments',
                url: '/patient/appointments',
              },
              {
                title: 'Book Appointment',
                url: '/patient/appointments/book',
              },
            ],
          },
          {
            title: 'Medical Records',
            url: '/patient/records',
            icon: Folder,
          },
          {
            title: 'Prescriptions',
            url: '/patient/prescriptions',
            icon: Pill,
          },
          {
            title: 'Payments',
            url: '/patient/billing',
            icon: CreditCard,
          },
          {
            title: 'Notifications',
            url: '/patient/notifications',
            icon: Bell,
            badge: '2',
          },
        ];
    }
  });

  // ==========================================
  // BOTTOM NAVIGATION
  // ==========================================
  getBottomNav() {
    return [
      {
        title: 'Support',
        url: '/support',
        icon: LifeBuoy,
      },
      {
        title: 'Feedback',
        url: '/feedback',
        icon: MessageSquare,
      },
    ];
  }
}
