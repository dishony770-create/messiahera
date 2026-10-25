import { createEmailWebhookHandler } from 'npm:@lovable.dev/email-js@0.4.0'
import { createClient } from 'npm:@supabase/supabase-js@2'
import { eventRecord, type LegacySuppressionReason } from './event-record.ts'

async function recordEvent(event: { event_id: string; data: { recipient: string; message_id?: string | null } }, reason: LegacySuppressionReason) {
  const url = Deno.env.get('SUPABASE_URL')
  const key = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')
  if (!url || !key) throw new Error('Email event configuration missing')
  const client = createClient(url, key)
  const email = event.data.recipient.toLowerCase()
  const outcome = eventRecord(reason)
  const check = (error: { code: string; message: string } | null) => {
    if (error) {
      console.error('Email event write failed', { code: error.code, message: error.message, event_id: event.event_id })
      throw new Error('Email event write failed')
    }
  }
  const { error: suppressError } = await client.from('suppressed_emails').upsert({
    email, reason, metadata: null,
  }, { onConflict: 'email' })
  check(suppressError)
  // A retried notification must not append the same outcome twice.
  const messageId = event.data.message_id ?? event.event_id
  const { data: existing, error: readError } = await client.from('email_send_log')
    .select('id').eq('message_id', messageId).eq('recipient_email', email)
    .eq('template_name', 'system').eq('status', outcome.status).limit(1)
  check(readError)
  if (existing?.length) return
  const { error: logError } = await client.from('email_send_log').insert({
    message_id: messageId, template_name: 'system', recipient_email: email,
    ...outcome, metadata: null,
  })
  check(logError)
}

const handler = createEmailWebhookHandler({
  apiKey: Deno.env.get('LOVABLE_API_KEY') ?? '',
  on: {
    'email.bounced': async (event) => {
      await recordEvent(event, 'bounce')
    },
    'email.complaint': async (event) => {
      await recordEvent(event, 'complaint')
    },
    'email.unsubscribed': async (event) => {
      await recordEvent(event, 'unsubscribe')
    },
  },
})

Deno.serve((req) => handler(req))
