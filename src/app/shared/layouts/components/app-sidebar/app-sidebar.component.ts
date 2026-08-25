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
  Stethoscope,
  ClipboardList,
  LayoutDashboard,
  Users,
  Activity,
  CalendarDays,
  Timer,
  CalendarClock,
  UserPlus,
  Gauge,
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

  public mappedUser = computed(() => {
    const u = this.authService.getCurrentUser();
    if (!u) return null;
    return {
      name: u.name,
      email: u.email,
    };
  });

  public workspaceConfig = computed(() => {
    const role = this.authService.getCurrentUser()?.role;
    switch (role) {
      case 'IT_DEV':
        return { label: 'WORKSPACE', title: 'IT Dev', icon: Cpu, menuLabel: 'DEV & SUPPORT' };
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
        return { label: 'WORKSPACE', title: 'Doctor', icon: Stethoscope, menuLabel: 'CLINICAL' };
      case 'RECEPTIONIST':
        return {
          label: 'WORKSPACE',
          title: 'Receptionist',
          icon: ClipboardList,
          menuLabel: 'FRONT DESK',
        };
      case 'PATIENT':
      default:
        return { label: 'WORKSPACE', title: 'Patient', icon: User, menuLabel: 'MENU' };
    }
  });

  public navItems = computed(() => {
    const role = this.authService.getCurrentUser()?.role;
    switch (role) {
      case 'IT_DEV':
        return [
          { title: 'System Monitoring', url: '/it-admin/system-monitoring', icon: Gauge },
          { title: 'Security Logs', url: '/it-admin/security-logs', icon: ShieldCheck },
          { title: 'AI Module Settings', url: '/it-admin/ai-settings', icon: Cpu },
        ];
      case 'IT_MANAGER':
        return [
          { title: 'System Overview', url: '/overview', icon: LayoutDashboard },
          { title: 'User Management', url: '/it-admin/user-management', icon: Users },
          { title: 'Security Logs', url: '/it-admin/security-logs', icon: ShieldCheck },
          { title: 'AI Module Settings', url: '/it-admin/ai-settings', icon: Cpu },
        ];
      case 'DIRECTOR':
        return [
          { title: 'Overview', url: '/overview', icon: LayoutDashboard },
          { title: 'Statistics', url: '/director/statistics', icon: Activity },
          { title: 'Payments', url: '/director/payments', icon: CreditCard },
          { title: 'Staff Management', url: '/director/staff', icon: Users },
          { title: 'Rooms & Departments', url: '/director/rooms', icon: Building },
        ];
      case 'DOCTOR':
        return [
          { title: 'My Agenda', url: '/clinical/agenda', icon: CalendarDays },
          { title: 'My Patients', url: '/clinical/patients', icon: Users },
          { title: 'Medical Records', url: '/clinical/records', icon: Folder },
          { title: 'AI Triage Queue', url: '/clinical/triage-queue', icon: Activity, badge: '4' },
          { title: 'Prescriptions', url: '/clinical/prescriptions', icon: Pill },
          { title: 'My Workload', url: '/clinical/workload', icon: Timer },
        ];
      case 'RECEPTIONIST':
        return [
          { title: 'Appointments', url: '/front-desk/appointments', icon: CalendarClock },
          { title: 'Patient Directory', url: '/front-desk/patients', icon: Users },
          {
            title: 'Live Triage Queue',
            url: '/front-desk/triage-queue',
            icon: Activity,
            badge: '4',
          },
          { title: 'Walk-in Registration', url: '/front-desk/registration', icon: UserPlus },
          { title: 'Billing', url: '/front-desk/billing', icon: CreditCard },
          { title: 'Notifications', url: '/front-desk/notifications', icon: Bell, badge: '2' },
        ];
      case 'PATIENT':
      default:
        return [
          { title: 'My Appointments', url: '/patient-portal/appointments', icon: Calendar },
          { title: 'Medical Records', url: '/patient-portal/records', icon: Folder },
          { title: 'Prescriptions', url: '/patient-portal/prescriptions', icon: Pill },
          { title: 'Payments', url: '/patient-portal/payments', icon: CreditCard },
          { title: 'Notifications', url: '/patient-portal/notifications', icon: Bell, badge: '2' },
        ];
    }
  });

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
