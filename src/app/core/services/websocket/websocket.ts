import { Injectable, signal } from '@angular/core';
import { RxStomp } from '@stomp/rx-stomp';
import SockJS from 'sockjs-client';
import { toast } from '@spartan-ng/brain/sonner';
import { environment } from '../../../../environments/environment.development';

export interface NotificationResponse {
  id: number;
  title: string;
  message: string;
  type: 'CRITICAL' | 'INFO' | 'SUCCESS' | 'WARNING';
  read: boolean;
  createdAt: string;
}

@Injectable({
  providedIn: 'root',
})
export class WebsocketService {
  private rxStomp = new RxStomp();

  public liveUnreadCount = signal<number>(0);

  public connect(token: string) {
    if (this.rxStomp.active) {
      return; // Already connected
    }

    this.rxStomp.configure({
      webSocketFactory: () => new SockJS(`${environment.baseBackendUrl}/ws`),
      connectHeaders: {
        Authorization: `Bearer ${token}`,
      },
      heartbeatIncoming: 0,
      heartbeatOutgoing: 20000,
      reconnectDelay: 5000,
      debug: (msg: string) => console.log('[WS Debug]:', msg),
    });

    this.rxStomp.activate();

    this.rxStomp.watch('/user/queue/notifications').subscribe((message) => {
      try {
        const notif: NotificationResponse = JSON.parse(message.body);

        // 1. Increment live count
        this.liveUnreadCount.update((count) => count + 1);

        // 2. Show Toast
        if (notif.type === 'CRITICAL') {
          toast.error(notif.title, { description: notif.message, duration: 8000 });
        } else if (notif.type === 'SUCCESS') {
          toast.success(notif.title, { description: notif.message });
        } else if (notif.type === 'WARNING') {
          toast.warning(notif.title, { description: notif.message });
        } else {
          toast.info(notif.title, { description: notif.message });
        }
      } catch (e) {
        console.error('Error parsing WebSocket message', e);
      }
    });
  }

  public disconnect() {
    this.rxStomp.deactivate();
  }
}
