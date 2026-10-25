import { EmailAPIError } from 'npm:@lovable.dev/email-js@0.4.0'
import { TEMPLATES } from './transactional-email-templates/registry.ts'
import { sendTemplateEmail, type SendTemplateEmailOptions } from './transactional-email-templates/send-email.ts'
import { recordEmailOutcome } from './email-audit.ts'

// Server-only wrapper preserving the existing feature's audit records.
export async function sendFeatureEmail(
  templateName: string,
  to: string,
  options: SendTemplateEmailOptions & { waitOnRateLimit?: boolean } = {},
) {
  const recipient = TEMPLATES[templateName]?.to || to
  for (;;) {
    try {
      const result = await sendTemplateEmail(templateName, to, options)
      await recordEmailOutcome(templateName, recipient, result.sent ? 'sent' : 'suppressed', options.idempotencyKey)
      return result
    } catch (error) {
      if (options.waitOnRateLimit && error instanceof EmailAPIError && error.status === 429) {
        await new Promise((resolve) => setTimeout(resolve, (error.retryAfterSeconds ?? 60) * 1000))
        continue
      }
      await recordEmailOutcome(templateName, recipient, 'failed', options.idempotencyKey,
        error instanceof Error ? error.message : String(error))
      throw error
    }
  }
}