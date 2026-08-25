import { Injectable, signal } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class HeaderService {
  title = signal('HMC Workspace');
  subtitle = signal('Welcome to Health Medical Connect');

  setHeader(title: string, subtitle: string) {
    this.title.set(title);
    this.subtitle.set(subtitle);
  }
}
