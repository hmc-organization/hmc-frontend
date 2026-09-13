import { Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { LucideAngularModule, LockKeyhole } from 'lucide-angular';
import { HlmAlertDialogImports } from '@spartan-ng/helm/alert-dialog';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { toast } from '@spartan-ng/brain/sonner';

@Component({
  selector: 'app-security-settings',
  standalone: true,
  imports: [FormsModule, LucideAngularModule, HlmAlertDialogImports, HlmButtonImports],
  templateUrl: './security-settings.html',
})
export class SecuritySettingsComponent {
  readonly securityIcon = LockKeyhole;

  currentPassword = '';
  newPassword = '';
  confirmPassword = '';
  is2FAEnabled = signal(false);

  updatePassword() {
    if (!this.currentPassword || !this.newPassword || !this.confirmPassword) {
      toast.warning('Please fill in all password fields.');
      return;
    }
    // Hna ghadi dir l-appel l backend: userService.changePassword(...)
    toast.success('Password updated successfully!');
    this.currentPassword = '';
    this.newPassword = '';
    this.confirmPassword = '';
  }

  confirmToggle2FA() {
    // Hna ghadi dir l-appel l backend: userService.toggle2FA(...)
    this.is2FAEnabled.update((v) => !v);
    toast.success(`2FA has been ${this.is2FAEnabled() ? 'enabled' : 'disabled'}.`);
  }
}
