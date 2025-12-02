import { ExceptionFilter, Catch, ArgumentsHost, HttpException } from '@nestjs/common';
import { Response } from 'express';

@Catch(HttpException)
export class AllExceptionsFilter implements ExceptionFilter {
  catch(exception: HttpException, host: ArgumentsHost) {
    const context = host.switchToHttp();
    const response = context.getResponse<Response>();
    const status = exception.getStatus();
    const message = exception.getResponse();

    if (Array.isArray(message)) {
      response.status(status).json({
        statusCode: status,
        message: message.map((err) => {
          if (err.constraints) {
            return Object.values(err.constraints).join(', '); 
          }
          return err.message || 'Validation failed';
        }).join(', '), 
      });
    } else if (typeof message === 'object' && message['message']) {
      response.status(status).json({
        statusCode: status,
        message: message['message'], 
      });
    } else {
      response.status(status).json({
        statusCode: status,
        message: message,
      });
    }
  }
}
