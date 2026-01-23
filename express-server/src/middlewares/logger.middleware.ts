import { Request, Response, NextFunction } from 'express';

interface RequestWithStartTime extends Request {
  startTime?: number;
}

// Routes to skip logging (optional - uncomment to exclude)
const SKIP_LOGGING_ROUTES = [
  // '/api/health', // Uncomment to skip health check logs
];

/**
 * Logger middleware to log all incoming requests
 */
export const requestLogger = (
  req: RequestWithStartTime,
  res: Response,
  next: NextFunction
): void => {
  // Skip logging for certain routes
  if (SKIP_LOGGING_ROUTES.some(route => req.path.startsWith(route))) {
    return next();
  }

  // Record start time
  req.startTime = Date.now();

  // Get request details
  const method = req.method;
  const url = req.originalUrl || req.url;
  const ip = req.ip || req.socket.remoteAddress || 'unknown';
  const userAgent = req.get('user-agent') || 'unknown';

  // Log request start
  const timestamp = new Date().toISOString();
  console.log(`\n[${timestamp}] ${method} ${url}`);
  console.log(`  IP: ${ip}`);
  console.log(`  User-Agent: ${userAgent}`);

  // Log request body (if present and not too large)
  if (req.body && Object.keys(req.body).length > 0) {
    // Don't log passwords
    const sanitizedBody = { ...req.body };
    if (sanitizedBody.password) {
      sanitizedBody.password = '***';
    }
    if (sanitizedBody.newPassword) {
      sanitizedBody.newPassword = '***';
    }
    if (sanitizedBody.confirmPassword) {
      sanitizedBody.confirmPassword = '***';
    }
    console.log(`  Body:`, JSON.stringify(sanitizedBody, null, 2));
  }

  // Log query parameters (if present)
  if (req.query && Object.keys(req.query).length > 0) {
    console.log(`  Query:`, JSON.stringify(req.query, null, 2));
  }

  // Log authorization header (masked)
  if (req.headers.authorization) {
    const authHeader = req.headers.authorization;
    if (authHeader.startsWith('Bearer ')) {
      const token = authHeader.substring(7);
      const maskedToken = token.length > 10 
        ? `${token.substring(0, 10)}...${token.substring(token.length - 4)}`
        : '***';
      console.log(`  Authorization: Bearer ${maskedToken}`);
    } else {
      console.log(`  Authorization: ${authHeader.substring(0, 20)}...`);
    }
  }

  // Override res.end to log response
  const originalEnd = res.end;
  res.end = function (chunk?: any, encoding?: any) {
    // Calculate response time
    const responseTime = req.startTime ? Date.now() - req.startTime : 0;
    const statusCode = res.statusCode;
    const statusColor = getStatusColor(statusCode);
    const statusIcon = getStatusIcon(statusCode);
    
    // Log response
    console.log(`  ${statusIcon} Status: ${statusColor}${statusCode}\x1b[0m | Time: ${responseTime}ms`);
    
    // Log response body if it's an error (for debugging)
    if (statusCode >= 400 && chunk) {
      try {
        const responseBody = JSON.parse(chunk.toString());
        if (responseBody.message || responseBody.error) {
          console.log(`  Error: ${responseBody.message || responseBody.error}`);
        }
      } catch (e) {
        // Not JSON, skip
      }
    }
    
    console.log('─'.repeat(80));
    
    // Call original end
    originalEnd.call(this, chunk, encoding);
  };

  next();
};

/**
 * Get ANSI color code for HTTP status codes
 */
function getStatusColor(statusCode: number): string {
  if (statusCode >= 200 && statusCode < 300) {
    return '\x1b[32m'; // Green for success
  } else if (statusCode >= 300 && statusCode < 400) {
    return '\x1b[33m'; // Yellow for redirect
  } else if (statusCode >= 400 && statusCode < 500) {
    return '\x1b[31m'; // Red for client error
  } else if (statusCode >= 500) {
    return '\x1b[35m'; // Magenta for server error
  }
  return '\x1b[0m'; // Reset
}

/**
 * Get icon for HTTP status codes
 */
function getStatusIcon(statusCode: number): string {
  if (statusCode >= 200 && statusCode < 300) {
    return '✅'; // Success
  } else if (statusCode >= 300 && statusCode < 400) {
    return '↩️'; // Redirect
  } else if (statusCode >= 400 && statusCode < 500) {
    return '❌'; // Client error
  } else if (statusCode >= 500) {
    return '💥'; // Server error
  }
  return 'ℹ️'; // Info
}
