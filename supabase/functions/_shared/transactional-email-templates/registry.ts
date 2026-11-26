/// <reference types="npm:@types/react@18.3.1" />
import * as React from 'npm:react@18.3.1'

export interface TemplateEntry {
  component: React.ComponentType<any>
  subject: string | ((data: Record<string, any>) => string)
  to?: string
  displayName?: string
  previewData?: Record<string, any>
}

import { template as contactConfirmation } from './contact-confirmation.tsx'
import { template as contactAdminNotification } from './contact-admin-notification.tsx'
import { template as newsletterWelcome } from './newsletter-welcome.tsx'
import { template as newsletterWeeklyDigest } from './newsletter-weekly-digest.tsx'
import { template as newsletterCustom } from './newsletter-custom.tsx'
import { template as communityMembershipCertificate } from './community-membership-certificate.tsx'
import { template as communityAdminNotification } from './community-admin-notification.tsx'
import { template as qaAnswer } from './qa-answer.tsx'
import { template as qaReceived } from './qa-received.tsx'

export const TEMPLATES: Record<string, TemplateEntry> = {
  'qa-answer': qaAnswer,
  'qa-received': qaReceived,
  'contact-confirmation': contactConfirmation,
  'contact-admin-notification': contactAdminNotification,
  'newsletter-welcome': newsletterWelcome,
  'newsletter-weekly-digest': newsletterWeeklyDigest,
  'newsletter-custom': newsletterCustom,
  'community-membership-certificate': communityMembershipCertificate,
  'community-admin-notification': communityAdminNotification,
}
