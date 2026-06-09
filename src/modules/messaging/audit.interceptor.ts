import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { MessagingService } from './messaging.service';

@Injectable()
export class AuditInterceptor implements NestInterceptor {
  constructor(private readonly messagingService: MessagingService) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const ctx = context.switchToHttp();

    const request = ctx.getRequest();
    
    const { method, url, body, user } = request;

    return next.handle().pipe(
      tap((responseBody) => {
        const auditData = {
          method,
          url,
          payload: body,
          user: user ? user.sub : null,
          response: responseBody,
        };

        this.messagingService.emitAuditEvent(`HTTP_${method}`, auditData);
      }),
    );
  }
}