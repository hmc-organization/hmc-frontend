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
  LayoutGrid,
  Users,
  Activity,
  CalendarDays,
  Timer,
  CalendarClock,
  Gauge,
  BedDouble,
  UserPlus,
} from 'lucide-angular';

import { HlmSidebarImports, HlmSidebarService } from '@spartan-ng/helm/sidebar';
import { NavMainComponent } from '../nav-main/nav-main.component';
import { NavUserComponent } from '../nav-user/nav-user.component';
import { AuthService } from '../../../../core/services/auth/auth';
import { WebsocketService } from '../../../../core/services/websocket/websocket';

@Component({
  selector: 'spartan-app-sidebar-inset',
  standalone: true,
  imports: [HlmSidebarImports, LucideAngularModule, NavMainComponent, NavUserComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './app-sidebar.component.html',
})
export class AppSidebarComponent {
  public authService = inject(AuthService);
  public websocketService = inject(WebsocketService);
  public sidebarService = inject(HlmSidebarService);

  readonly chevronsIcon = ChevronsUpDown;

  public mappedUser = computed(() => {
    const u = this.authService.getCurrentUser();
    if (!u) return null;
    return { name: u.name, email: u.email };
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
    const unreadCount = this.websocketService.liveUnreadCount();
    const badgeStr = unreadCount > 0 ? unreadCount.toString() : undefined;

    switch (role) {
      case 'IT_DEV':
        return [
          { title: 'System Overview', url: '/overview', icon: LayoutDashboard },
          // Not built yet — hidden until they are (routes still exist).
          // { title: 'System Monitoring', url: '/system-monitoring', icon: Gauge },
          // { title: 'Security Logs', url: '/security-logs', icon: ShieldCheck },
          // { title: 'AI Module Settings', url: '/ai-settings', icon: Cpu },
        ];
      case 'IT_MANAGER':
        return [
          { title: 'System Overview', url: '/overview', icon: LayoutDashboard },
          { title: 'User Management', url: '/users', icon: Users },
          { title: 'Departments', url: '/departments', icon: Building2 },
          { title: 'Rooms Management', url: '/rooms', icon: BedDouble },
          // Not built yet — hidden until they are (routes still exist).
          // { title: 'Security Logs', url: '/security-logs', icon: ShieldCheck },
          // { title: 'AI Module Settings', url: '/ai-settings', icon: Cpu },
        ];
      case 'DIRECTOR':
        return [
          { title: 'Overview', url: '/overview', icon: LayoutDashboard },
          { title: 'Departments', url: '/departments', icon: Building2 },
          { title: 'Rooms Management', url: '/rooms', icon: BedDouble },
          // Not built yet — hidden until they are (routes still exist).
          // { title: 'Staff Management', url: '/staff', icon: Users },
          // { title: 'Statistics', url: '/statistics', icon: Activity },
          // { title: 'Payments', url: '/billing', icon: CreditCard },
        ];
      case 'DOCTOR':
        return [
          // Daily work
          { title: 'My Agenda', url: '/appointments', icon: CalendarDays },
          { title: 'My Patients', url: '/patients', icon: Users },
          // Urgent care
          { title: 'AI Triage Queue', url: '/triage-queue', icon: Activity, badge: '4' },
          { title: 'Patient Flow Board', url: '/patient-flow', icon: LayoutGrid },
          // Follow-up & insights
          { title: 'Prescriptions', url: '/prescriptions', icon: Pill },
          { title: 'My Workload', url: '/workload', icon: Timer },
        ];
      case 'RECEPTIONIST':
        return [
          { title: 'Overview', url: '/overview', icon: LayoutDashboard },
          { title: 'Appointments', url: '/appointments', icon: CalendarClock },
          { title: 'Patient Directory', url: '/patients', icon: Users },
          { title: 'Live Triage Queue', url: '/triage-queue', icon: Activity, badge: '4' },
          { title: 'Walk-in Registration', url: '/walk-in-registration', icon: UserPlus },
          // Not built yet — hidden until it is (route still exists).
          // { title: 'Billing', url: '/billing', icon: CreditCard },
          { title: 'Notifications', url: '/notifications', icon: Bell, badge: badgeStr },
        ];
      case 'PATIENT':
      default:
        return [
          { title: 'Overview', url: '/overview', icon: LayoutDashboard },
          {
            title: 'Appointments',
            icon: Calendar,
            items: [
              { title: 'My Appointments', url: '/patient/appointments' },
              { title: 'Book Appointment', url: '/patient/appointments/book' },
            ],
          },
          // Not built yet — hidden until they are (routes still exist).
          // { title: 'Medical Records', url: '/patient/records', icon: Folder },
          { title: 'Prescriptions', url: '/patient/prescriptions', icon: Pill },
          // { title: 'Payments', url: '/patient/billing', icon: CreditCard },
          { title: 'Notifications', url: '/patient/notifications', icon: Bell, badge: badgeStr },
        ];
    }
  });

  getBottomNav() {
    return [
      { title: 'Support', url: '/support', icon: LifeBuoy },
      { title: 'Feedback', url: '/feedback', icon: MessageSquare },
    ];
  }
}
