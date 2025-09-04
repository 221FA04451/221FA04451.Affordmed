import { Request, Response, NextFunction } from 'express';

export interface LogEntry {
  timestamp: Date;
  level: 'INFO' | 'WARN' | 'ERROR' | 'DEBUG';
  action: string;
  details: Record<string, any>;
  requestId?: string;
  userId?: string;
}

class Logger {
  private logs: LogEntry[] = [];

  private generateRequestId(): string {
    return Math.random().toString(36).substr(2, 9);
  }

  log(level: LogEntry['level'], action: string, details: Record<string, any>, requestId?: string): void {
    const entry: LogEntry = {
      timestamp: new Date(),
      level,
      action,
      details,
      requestId,
    };
    
    this.logs.push(entry);
    
    // Console output for development
    const logMessage = `[${entry.timestamp.toISOString()}] ${level} - ${action}${requestId ? ` (${requestId})` : ''}: ${JSON.stringify(details)}`;
    
    switch (level) {
      case 'ERROR':
        console.error(logMessage);
        break;
      case 'WARN':
        console.warn(logMessage);
        break;
      case 'DEBUG':
        console.debug(logMessage);
        break;
      default:
        console.log(logMessage);
    }
  }

  info(action: string, details: Record<string, any>, requestId?: string): void {
    this.log('INFO', action, details, requestId);
  }

  warn(action: string, details: Record<string, any>, requestId?: string): void {
    this.log('WARN', action, details, requestId);
  }

  error(action: string, details: Record<string, any>, requestId?: string): void {
    this.log('ERROR', action, details, requestId);
  }

  debug(action: string, details: Record<string, any>, requestId?: string): void {
    this.log('DEBUG', action, details, requestId);
  }

  getLogs(filter?: { level?: LogEntry['level']; action?: string; limit?: number }): LogEntry[] {
    let filteredLogs = [...this.logs];
    
    if (filter?.level) {
      filteredLogs = filteredLogs.filter(log => log.level === filter.level);
    }
    
    if (filter?.action) {
      filteredLogs = filteredLogs.filter(log => log.action.includes(filter.action!));
    }
    
    if (filter?.limit) {
      filteredLogs = filteredLogs.slice(-filter.limit);
    }
    
    return filteredLogs.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());
  }

  middleware() {
    return (req: Request, res: Response, next: NextFunction) => {
      const requestId = this.generateRequestId();
      
      // Add requestId to request object
      (req as any).requestId = requestId;
      
      // Log incoming request
      this.info('REQUEST_RECEIVED', {
        method: req.method,
        url: req.url,
        userAgent: req.headers['user-agent'],
        ip: req.ip,
      }, requestId);
      
      // Capture response
      const originalSend = res.send;
      res.send = function(body) {
        logger.info('RESPONSE_SENT', {
          statusCode: res.statusCode,
          responseSize: body ? body.length : 0,
        }, requestId);
        
        return originalSend.call(this, body);
      };
      
      next();
    };
  }
}

export const logger = new Logger();
