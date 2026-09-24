import { Component, signal, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LucideAngularModule, BellRing, Phone, Mail } from 'lucide-angular';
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

  smsEnabled = signal(true);
  emailEnabled = signal(false);
  isLoading = signal(false);

  ngOnInit() {
    this.notificationService.getPreferences().subscribe({
      next: (res) => {
        const prefs = res.data;
        if (prefs) {
          this.smsEnabled.set(prefs.smsEnabled);
          this.emailEnabled.set(prefs.emailEnabled);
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
    };

    this.notificationService.updatePreferences(payload).subscribe({
      next: () => {
        toast.success('Notification preferences saved successfully!');
        this.isLoading.set(false);
      },
      error: (err) => {
        toast.error(
          err.error?.message || 'Error saving preferences. Please update your profile information.',
        );
        this.isLoading.set(false);
      },
    });
  }
}
