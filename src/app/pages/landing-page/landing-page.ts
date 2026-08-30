import { Component } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-root',
  standalone: true,
  templateUrl: './landing-page.html',
})
export class LandingPageComponent {
  constructor(private router: Router) {}

  goToLogin(): void {
    this.router.navigate(['/login']);
  }
  goToregister(): void {
    this.router.navigate(['/register']);
  }
  patients = [
    {
      initials: 'RF',
      name: 'Robert Fox',
      symptoms: 'Chest pain - left arm numbness',
      score: '10',
      level: 'Critical',
      type: 'critical',
    },
    {
      initials: 'AS',
      name: 'Alice Smith',
      symptoms: 'High fever - vomiting',
      score: '8',
      level: 'Urgent',
      type: 'urgent',
    },
    {
      initials: 'JW',
      name: 'James Wilson',
      symptoms: 'Mild throat pain',
      score: '2',
      level: 'Standard',
      type: 'standard',
    },
  ];

  steps = [
    {
      number: '1',
      icon: 'document',
      title: 'Describe Symptoms',
      description:
        'Patients input symptoms via our intuitive, multilingual smart form before or upon arrival.',
    },
    {
      number: '2',
      icon: 'brain',
      title: 'AI Urgency Scoring',
      description:
        'Our clinical LLM analyzes symptom severity and outputs instant urgency tiers based on protocols.',
    },
    {
      number: '3',
      icon: 'priority',
      title: 'Get Prioritized Care',
      description:
        'Staff monitors a live queue automatically sorted by acuity, ensuring critical patients are seen first.',
    },
  ];

  advantages = [
    {
      icon: 'shield',
      title: 'HIPAA-grade Security',
      description:
        'Full end-to-end encryption for patient PHI. Comprehensive immutable logs meet the strict regulatory requirements of modern hospitals.',
    },
    {
      icon: 'pulse',
      title: 'Real-time Live Triage Queue',
      description:
        'Intake forms instantly stream into unified queues. Real-time visual priorities and score updates help coordinators dispatch rooms instantly.',
    },
    {
      icon: 'folder',
      title: 'Digital Medical Records',
      description:
        'AI extracts concise clinical summaries from raw patient speech, populating EMR records before the patient even enters the treatment room.',
    },
    {
      icon: 'clock',
      title: 'Reduced Wait Times',
      description:
        'By matching low-acuity cases to quick-care pathways early, HMC slashes general ED waiting times by up to 34%.',
    },
  ];

  scrollTo(section: string) {
    document.getElementById(section)?.scrollIntoView({
      behavior: 'smooth',
    });
  }
}
