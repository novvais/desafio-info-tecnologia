import { Controller } from '@nestjs/common';
import { EventPattern, Payload } from '@nestjs/microservices';
import { AuditService } from './audit.service';

@Controller()
export class AuditController {
  constructor(private readonly auditService: AuditService) {}

  @EventPattern('audit_log')
  async handleAuditLog(@Payload() data: any) {
    await this.auditService.createLog(data);
  }
}