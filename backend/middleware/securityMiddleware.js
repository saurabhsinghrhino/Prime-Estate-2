import rateLimit from 'express-rate-limit';
import mongoSanitize from 'express-mongo-sanitize';
import helmet from 'helmet';

// Rate limiting middleware
export const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limit each IP to 100 requests per windowMs
  message: {
    success: false,
    message: 'Too many requests from this IP, please try again after 15 minutes',
  },
  standardHeaders: true,
  legacyHeaders: false,
});

// Configure security middleware on the app
export const setupSecurity = (app) => {
  // Set security HTTP headers
  app.use(helmet());

  // Sanitize data (NoSQL injection prevention)
  app.use(mongoSanitize());

  // Prevent XSS attacks (We can also sanitize input values manually or use a library)
  // Express parses JSON request body, we clean inputs. We'll use a custom middleware
  // to strip out script tags just in case xss-clean package has issues.
  app.use((req, res, next) => {
    const sanitize = (data) => {
      if (typeof data === 'string') {
        return data.replace(/<script[^>]*>([\S\s]*?)<\/script>/gi, '');
      }
      if (Array.isArray(data)) {
        return data.map(sanitize);
      }
      if (typeof data === 'object' && data !== null) {
        for (const key in data) {
          data[key] = sanitize(data[key]);
        }
      }
      return data;
    };
    req.body = sanitize(req.body);
    req.query = sanitize(req.query);
    req.params = sanitize(req.params);
    next();
  });
};
