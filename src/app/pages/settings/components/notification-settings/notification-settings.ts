import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LucideAngularModule, BellRing, Phone, Mail, MessageSquare } from 'lucide-angular';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { toast } from '@spartan-ng/brain/sonner';

@Component({
  selector: 'app-notification-settings',
  standalone: true,
  imports: [CommonModule, LucideAngularModule, HlmButtonImports],
  templateUrl: './notification-settings.html',
})
export class NotificationSettingsComponent {
  bellIcon = BellRing;
  phoneIcon = Phone;
  mailIcon = Mail;
  waIcon = MessageSquare;

  smsEnabled = signal(true);
  emailEnabled = signal(false);
  waEnabled = signal(false);

  savePreferences() {
    toast.success('Notification preferences saved successfully!');
  }
}
