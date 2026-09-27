import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HeaderService } from '../../../core/services/header/header';

interface TriagePatient {
  id: string;
  initials: string;
  name: string;
  symptoms: string;
  time: string;
  score: number;
  priority: 'Critical' | 'Urgent' | 'Standard';
}

@Component({
  selector: 'app-live-triage-queue',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './triage-queue.component.html'
})
export class LiveTriageQueueComponent {
  private readonly headerService = inject(HeaderService);


  patients: TriagePatient[] = [

    {
      id: 'PT-8932',
      initials: 'RF',
      name: 'Robert Fox',
      symptoms: 'Severe chest pain, left arm numbness',
      time: '10:14 AM',
      score: 98,
      priority: 'Critical'
    },

    {
      id: 'PT-8933',
      initials: 'AS',
      name: 'Alice Smith',
      symptoms: 'High fever, continuous vomiting',
      time: '10:20 AM',
      score: 65,
      priority: 'Urgent'
    },

    {
      id: 'PT-8931',
      initials: 'MG',
      name: 'Maria Garcia',
      symptoms: 'Deep laceration, moderate bleeding',
      time: '10:02 AM',
      score: 54,
      priority: 'Urgent'
    },

    {
      id: 'PT-8930',
      initials: 'JW',
      name: 'James Wilson',
      symptoms: 'Mild throat pain for 2 days',
      time: '09:45 AM',
      score: 20,
      priority: 'Standard'
    }

  ];


  assignPatient(name: string): void {

    console.log('Assign patient:', name);

    // Ici tu peux connecter ton API :
    //
    // this.http.post('/api/triage/assign', {
    //   patient: name
    // }).subscribe(...)

  }
    ngOnInit(): void {
    this.headerService.setHeader(
      'Live Triage Queue',
      'Patients ordered by AI urgency score',
    );

  }

}


