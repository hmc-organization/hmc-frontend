import { Component, signal, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LucideAngularModule, BellRing, Phone, Mail, MessageSquare } from 'lucide-angular';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { toast } from '@spartan-ng/brain/sonner';
import { NotificationService } from '../../../../core/services/notification/notification';

@Component({
  selector: 'app-notification-settings',
  standalone: true,
  imports: [CommonModule, LucideAngularModule, HlmButtonImports],
  templateUrl: './notification-settings.html',
})
export class NotificationSettingsComponent implements OnInit {
  private notificationService = inject(NotificationService);

  bellIcon = BellRing;
  phoneIcon = Phone;
  mailIcon = Mail;
  waIcon = MessageSquare;

  smsEnabled = signal(true);
  emailEnabled = signal(false);
  waEnabled = signal(false);
  isLoading = signal(false);

  ngOnInit() {
    this.notificationService.getPreferences().subscribe({
      next: (res) => {
        const prefs = res.data;
        if (prefs) {
          this.smsEnabled.set(prefs.smsEnabled);
          this.emailEnabled.set(prefs.emailEnabled);
          this.waEnabled.set(prefs.whatsappEnabled);
        }
      },
      error: () => toast.error('Failed to load notification preferences'),
    });
  }

  savePreferences() {
    this.isLoading.set(true);

    const payload = {
      inAppEnabled: true,
      smsEnabled: this.smsEnabled(),
      emailEnabled: this.emailEnabled(),
      whatsappEnabled: this.waEnabled(),
    };

    this.notificationService.updatePreferences(payload).subscribe({
      next: () => {
        toast.success('Notification preferences saved successfully!');
        this.isLoading.set(false);
      },
      error: (err) => {
        // Hna kay-ban l-message lli sifty mn l-backend (e.g., "You must add an email address...")
        toast.error(
          err.error?.message || 'Error saving preferences. Please update your profile information.',
        );
        this.isLoading.set(false);
      },
    });
  }
}
