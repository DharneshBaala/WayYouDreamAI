import { env } from '../../config/env.js';
import { logger } from '../../utils/logger.js';

export interface PasswordResetEmailParams {
  to: string;
  name: string;
  resetUrl: string;
}

export async function sendPasswordResetEmail(params: PasswordResetEmailParams): Promise<void> {
  if (env.EMAIL_PROVIDER === 'console') {
    logger.info('Password reset email (console dev provider)', {
      to: params.to,
      recipientName: params.name,
      resetUrl: env.NODE_ENV === 'production' ? '[redacted]' : params.resetUrl,
    });
    return;
  }

  // SMTP provider hook ready for production transactional email integration
  logger.warn('SMTP email provider selected but transport is not yet configured', {
    to: params.to,
  });
}
