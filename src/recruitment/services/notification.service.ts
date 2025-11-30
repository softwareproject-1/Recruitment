/**
 * NotificationService (Stub Implementation)
 * 
 * ONB-005: As a New Hire, I want to receive reminders and notifications,
 *          so that I don't miss important onboarding tasks.
 * 
 * BR 12: The system must support sending reminders and task assignments
 *        to responsible parties, and track delivery and status accordingly.
 * 
 * This is a stub service that logs notifications to console.
 * In production, this would integrate with email, SMS, or push notification services.
 */

import { Injectable } from '@nestjs/common';

/**
 * Notification types supported by the system
 */
export type NotificationType = 
  | 'TASK_REMINDER'
  | 'TASK_ASSIGNED'
  | 'TASK_OVERDUE'
  | 'DOCUMENT_REQUIRED'
  | 'ONBOARDING_STARTED'
  | 'ONBOARDING_COMPLETED'
  | 'OFFER_SENT'
  | 'OFFER_SIGNED'
  | 'CONTRACT_READY';

/**
 * Notification channel types
 */
export type NotificationChannel = 'EMAIL' | 'SMS' | 'IN_APP' | 'CONSOLE';

/**
 * Interface for notification payload
 */
export interface NotificationPayload {
  recipientId: string;
  recipientEmail?: string;
  type: NotificationType;
  subject: string;
  message: string;
  channel?: NotificationChannel;
  metadata?: Record<string, any>;
}

/**
 * Interface for notification record
 */
export interface NotificationRecord {
  notificationId: string;
  recipientId: string;
  type: NotificationType;
  subject: string;
  message: string;
  channel: NotificationChannel;
  sentAt: Date;
  status: 'SENT' | 'DELIVERED' | 'FAILED' | 'PENDING';
  metadata?: Record<string, any>;
}

@Injectable()
export class NotificationService {
  // In-memory storage for notification logs (stub)
  private notificationLog: NotificationRecord[] = [];
  private notificationCounter = 0;

  /**
   * Send a notification (stub - logs to console)
   * 
   * @param payload - The notification payload
   * @returns NotificationRecord - The sent notification record
   */
  async sendNotification(payload: NotificationPayload): Promise<NotificationRecord> {
    this.notificationCounter++;
    const notificationId = `NOTIF-${Date.now()}-${this.notificationCounter}`;

    const record: NotificationRecord = {
      notificationId,
      recipientId: payload.recipientId,
      type: payload.type,
      subject: payload.subject,
      message: payload.message,
      channel: payload.channel || 'CONSOLE',
      sentAt: new Date(),
      status: 'SENT',
      metadata: payload.metadata,
    };

    // Log to console (stub behavior)
    console.log('========================================');
    console.log('📧 NOTIFICATION SENT (Stub)');
    console.log('========================================');
    console.log(`ID: ${record.notificationId}`);
    console.log(`To: ${payload.recipientId}${payload.recipientEmail ? ` (${payload.recipientEmail})` : ''}`);
    console.log(`Type: ${payload.type}`);
    console.log(`Subject: ${payload.subject}`);
    console.log(`Message: ${payload.message}`);
    console.log(`Channel: ${record.channel}`);
    console.log(`Time: ${record.sentAt.toISOString()}`);
    if (payload.metadata) {
      console.log(`Metadata: ${JSON.stringify(payload.metadata)}`);
    }
    console.log('========================================');

    // Store in memory
    this.notificationLog.push(record);

    return record;
  }

  /**
   * Send a task reminder notification
   */
  async sendTaskReminder(
    recipientId: string,
    taskName: string,
    deadline: Date,
    isOverdue: boolean,
    recipientEmail?: string,
  ): Promise<NotificationRecord> {
    const daysUntil = Math.ceil((deadline.getTime() - Date.now()) / (1000 * 60 * 60 * 24));
    
    return this.sendNotification({
      recipientId,
      recipientEmail,
      type: isOverdue ? 'TASK_OVERDUE' : 'TASK_REMINDER',
      subject: isOverdue 
        ? `⚠️ Overdue Task: ${taskName}` 
        : `📋 Task Reminder: ${taskName}`,
      message: isOverdue
        ? `Your task "${taskName}" is overdue by ${Math.abs(daysUntil)} days. Please complete it as soon as possible.`
        : `Your task "${taskName}" is due in ${daysUntil} days (${deadline.toDateString()}). Please ensure it's completed on time.`,
      metadata: { taskName, deadline: deadline.toISOString(), daysUntil, isOverdue },
    });
  }

  /**
   * Send onboarding started notification
   */
  async sendOnboardingStartedNotification(
    recipientId: string,
    employeeName: string,
    startDate: Date,
    recipientEmail?: string,
  ): Promise<NotificationRecord> {
    return this.sendNotification({
      recipientId,
      recipientEmail,
      type: 'ONBOARDING_STARTED',
      subject: `🎉 Welcome! Your Onboarding Has Begun`,
      message: `Welcome ${employeeName}! Your onboarding process has started. Your start date is ${startDate.toDateString()}. Please check your onboarding tracker for tasks to complete.`,
      metadata: { employeeName, startDate: startDate.toISOString() },
    });
  }

  /**
   * Send offer letter notification
   */
  async sendOfferLetterNotification(
    recipientId: string,
    candidateName: string,
    position: string,
    recipientEmail?: string,
    personalMessage?: string,
  ): Promise<NotificationRecord> {
    return this.sendNotification({
      recipientId,
      recipientEmail,
      type: 'OFFER_SENT',
      subject: `📄 Job Offer: ${position}`,
      message: `Dear ${candidateName}, we are pleased to extend you an offer for the position of ${position}. ${personalMessage || 'Please review and sign the attached offer letter.'}`,
      metadata: { candidateName, position },
    });
  }

  /**
   * Send document required notification
   */
  async sendDocumentRequiredNotification(
    recipientId: string,
    documentType: string,
    deadline: Date,
    recipientEmail?: string,
  ): Promise<NotificationRecord> {
    return this.sendNotification({
      recipientId,
      recipientEmail,
      type: 'DOCUMENT_REQUIRED',
      subject: `📎 Document Required: ${documentType}`,
      message: `Please upload your ${documentType} by ${deadline.toDateString()}. This document is required to complete your onboarding process.`,
      metadata: { documentType, deadline: deadline.toISOString() },
    });
  }

  /**
   * Get all notifications for a recipient
   */
  async getNotificationsForRecipient(recipientId: string): Promise<NotificationRecord[]> {
    return this.notificationLog.filter((n) => n.recipientId === recipientId);
  }

  /**
   * Get all notification logs (for admin/debugging)
   */
  async getAllNotifications(): Promise<NotificationRecord[]> {
    return [...this.notificationLog];
  }

  /**
   * Clear notification log (for testing)
   */
  clearLog(): void {
    this.notificationLog = [];
    this.notificationCounter = 0;
  }
}
