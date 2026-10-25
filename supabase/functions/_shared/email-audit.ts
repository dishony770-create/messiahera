import { createClient } from 'npm:@supabase/supabase-js@2'

// Kept legacy records are an audit view only, not delivery authority.
export async function recordEmailOutcome(
  templateName: string,
  recipient: string,
  status: 'sent' | 'suppressed' | 'failed',
  messageId?: string,
  errorMessage?: string,
): Promise<void> {
  try {
    const url = Deno.env.get('SUPABASE_URL')
    const key = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')
    if (!url || !key) throw new Error('Email audit configuration missing')
    const { error } = await createClient(url, key, {
      auth: { autoRefreshToken: false, persistSession: false },
    }).from('email_send_log').insert({
      message_id: messageId ?? null,
      template_name: templateName,
      recipient_email: recipient,
      status,
      ...(errorMessage ? { error_message: errorMessage.slice(0, 1000) } : {}),
    })
    if (error) console.error('Email audit write failed', { code: error.code, message: error.message })
  } catch (error) {
    console.error('Email audit unavailable', { message: error instanceof Error ? error.message : String(error) })
  }
}