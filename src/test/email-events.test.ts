import { describe, expect, it } from 'vitest'
import { eventRecord } from '../../supabase/functions/handle-email-events/event-record'

describe('kept email notification contract', () => {
  it('records bounce as bounced, not an invalid suppression reason', () => {
    expect(eventRecord('bounce')).toEqual({
      status: 'bounced', error_message: 'Permanent bounce — email address is invalid or rejected',
    })
  })
  it('records a complaint with the existing constrained status', () => {
    expect(eventRecord('complaint')).toEqual({
      status: 'complained', error_message: 'Spam complaint — recipient marked email as spam',
    })
  })
  it('records unsubscribe as suppressed', () => {
    expect(eventRecord('unsubscribe')).toEqual({
      status: 'suppressed', error_message: 'Recipient unsubscribed',
    })
  })
})