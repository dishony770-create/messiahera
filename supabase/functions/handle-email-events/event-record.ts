export type LegacySuppressionReason = 'bounce' | 'complaint' | 'unsubscribe'

export function eventRecord(reason: LegacySuppressionReason) {
  switch (reason) {
    case 'bounce':
      return { status: 'bounced', error_message: 'Permanent bounce — email address is invalid or rejected' } as const
    case 'complaint':
      return { status: 'complained', error_message: 'Spam complaint — recipient marked email as spam' } as const
    case 'unsubscribe':
      return { status: 'suppressed', error_message: 'Recipient unsubscribed' } as const
  }
}