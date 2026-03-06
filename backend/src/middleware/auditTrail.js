import AuditLog from '../models/AuditLog.js';

export const logAuditTrail = (action) => {
  return async (req, res, next) => {
    // Store audit details in response locals
    res.locals.auditAction = action;
    res.locals.userId = req.user?.id;
    res.locals.ipAddress = req.ip || req.connection.remoteAddress;
    res.locals.userAgent = req.headers['user-agent'];

    // Intercept res.json to log audit after response
    const originalJson = res.json;
    res.json = function (data) {
      if (res.statusCode < 400 && res.locals.auditAction) {
        AuditLog.create({
          action: res.locals.auditAction,
          userId: res.locals.userId,
          documentId: req.params.documentId || req.body.documentId,
          ipAddress: res.locals.ipAddress,
          userAgent: res.locals.userAgent,
          description: `${action} by ${req.user?.email || 'anonymous'}`,
        }).catch((err) => console.error('Audit log error:', err));
      }
      return originalJson.call(this, data);
    };

    next();
  };
};
