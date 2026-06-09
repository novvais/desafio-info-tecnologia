import { Inject, Injectable } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';

@Injectable()
export class MessagingService {
  constructor(@Inject('AUDIT_SERVICE') private readonly client: ClientProxy) {}

  emitAuditEvent(action: string, data: any): void {
    this.client.emit('audit_log', {
      action,
      data,
      timestamp: new Date().toISOString(),
    });
  }
}