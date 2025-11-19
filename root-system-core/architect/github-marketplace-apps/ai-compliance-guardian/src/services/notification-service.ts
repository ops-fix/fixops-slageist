/**
 * Notification Service
 *
 * Sends notifications via Slack, email, etc.
 */

import axios from 'axios'; // TODO: Check if this import is used
import { logger } from '../utils/logger'; // TODO: Check if this import is used
import { NotificationPayload } from '../types'; // TODO: Check if this import is used
import { config } from '../config';  // TODO: Check if this import is used
// TODO: Check if this import is used
export class NotificationService {
  /**
   * Send notification
   */
  async notify(payload: NotificationPayload): Promise<void> {
    logger.debug(`Sending notification: ${payload.type}`);

    try {
      if (config.notifications.slack.enabled) {
        await this.sendSlackNotification(payload);
      }

      if (config.notifications.email.enabled) {
        await this.sendEmailNotification(payload);
      }
    } catch (error) {
      logger.error('Error sending notification:', error);
    }
  }

  /**
   * Send Slack notification
   */
  private async sendSlackNotification(payload: NotificationPayload): Promise<void> {
    if (!config.notifications.slack.webhookUrl) {
      return;
    }

    const message = this.formatSlackMessage(payload);

    await axios.post(config.notifications.slack.webhookUrl, message);
    logger.debug('Slack notification sent');
  }

  /**
   * Send email notification
   */
  private async sendEmailNotification(payload: NotificationPayload): Promise<void> {
    // TODO: Implement email notification
    logger.debug('Email notification not implemented yet');
  }

  /**
   * Format Slack message
   */
  private formatSlackMessage(payload: NotificationPayload): any {
    switch (payload.type) {
      case 'scan_complete':
        return {
          text: `Compliance scan completed for ${payload.owner}/${payload.repo}`,
          blocks: [
            {
              type: 'header',
              text: {
                type: 'plain_text',
                text: '✅ Compliance Scan Complete',
              },
            },
            {
              type: 'section',
              fields: [
                {
                  type: 'mrkdwn',
                  text: `*Repository:*\n${payload.owner}/${payload.repo}`,
                },
                {
                  type: 'mrkdwn',
                  text: `*Violations:*\n${payload.result?.violations.length || 0}`,
                },
                {
                  type: 'mrkdwn',
                  text: `*Duration:*\n${payload.result?.scanDuration}ms`,
                },
              ],
            },
          ],
        };

      case 'violation_found':
        return {
          text: `⚠️ Compliance violations found in ${payload.owner}/${payload.repo}`,
          blocks: [
            {
              type: 'header',
              text: {
                type: 'plain_text',
                text: '⚠️ Compliance Violations Found',
              },
            },
            {
              type: 'section',
              fields: [
                {
                  type: 'mrkdwn',
                  text: `*Repository:*\n${payload.owner}/${payload.repo}`,
                },
                {
                  type: 'mrkdwn',
                  text: `*Total:*\n${payload.violations?.length || 0}`,
                },
              ],
            },
          ],
        };

      case 'remediation_complete':
        return {
          text: `🔧 Auto-remediation completed for ${payload.owner}/${payload.repo}`,
          blocks: [
            {
              type: 'header',
              text: {
                type: 'plain_text',
                text: '🔧 Auto-Remediation Complete',
              },
            },
            {
              type: 'section',
              fields: [
                {
                  type: 'mrkdwn',
                  text: `*Repository:*\n${payload.owner}/${payload.repo}`,
                },
                {
                  type: 'mrkdwn',
                  text: `*Fixes Applied:*\n${
                    payload.remediation?.filter(r => r.success).length || 0
                  }`,
                },
              ],
            },
          ],
        };

      default:
        return {
          text: `Notification from AI Compliance Guardian`,
        };
    }
  }
}
