import { sendFeatureEmail } from './send-feature-email.ts'

Deno.test('managed feature sends preserve success, suppression and failure audit outcomes', async () => {
  const originalFetch = globalThis.fetch
  const names = ['LOVABLE_API_KEY', 'LOVABLE_SEND_URL', 'SUPABASE_URL', 'SUPABASE_SERVICE_ROLE_KEY']
  const originals = names.map((name) => Deno.env.get(name))
  Deno.env.set('LOVABLE_API_KEY', 'local-test-key')
  Deno.env.set('LOVABLE_SEND_URL', 'http://localhost:9999/send')
  Deno.env.set('SUPABASE_URL', 'http://localhost:9999')
  Deno.env.set('SUPABASE_SERVICE_ROLE_KEY', 'local-test-service-key')
  let sendStatus = 200
  const audits: Record<string, unknown>[] = []
  const sends: Record<string, unknown>[] = []
  globalThis.fetch = async (input, init) => {
    const url = input instanceof Request ? input.url : String(input)
    const body = JSON.parse(String(init && 'body' in init ? init.body : '{}'))
    if (url.includes('/rest/v1/email_send_log')) {
      audits.push(body)
      return new Response(null, { status: 201 })
    }
    sends.push(body)
    return new Response(JSON.stringify(sendStatus === 200
      ? { success: true }
      : { code: sendStatus === 403 ? 'recipient_suppressed' : 'internal_error', message: 'Test result' }),
      { status: sendStatus, headers: { 'Content-Type': 'application/json' } })
  }
  try {
    const options = { idempotencyKey: 'contact-confirm-event-123', templateData: { name: 'Test', reference: 'MSG-123' } }
    const sent = await sendFeatureEmail('contact-confirmation', 'test@example.test', options)
    if (!sent.sent || audits[0]?.status !== 'sent') throw new Error('Success outcome missing')
    if (sends[0]?.idempotency_key !== options.idempotencyKey) throw new Error('Idempotency key changed')
    if (sends[0]?.sender_domain !== 'connect.messiahera.com') throw new Error('Sender domain changed')
    sendStatus = 403
    const suppressed = await sendFeatureEmail('contact-confirmation', 'test@example.test', options)
    if (suppressed.sent || audits[1]?.status !== 'suppressed') throw new Error('Suppression not preserved')
    sendStatus = 500
    let threw = false
    try { await sendFeatureEmail('contact-confirmation', 'test@example.test', options) } catch { threw = true }
    if (!threw || audits[2]?.status !== 'failed') throw new Error('Failure not preserved')
  } finally {
    globalThis.fetch = originalFetch
    names.forEach((name, index) => {
      const value = originals[index]
      if (value === undefined) Deno.env.delete(name)
      else Deno.env.set(name, value)
    })
  }
})