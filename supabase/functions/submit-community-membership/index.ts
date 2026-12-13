import { z } from 'npm:zod@3'
import { acceptsAllCommandments, COMMUNITY_DECLARATION_VERSION } from '../_shared/community-acceptance.ts'
import { recordVerifiedSignup } from '../_shared/qualified-signup.ts'
import { sendFeatureEmail } from '../_shared/send-feature-email.ts'
import { createClient } from 'npm:@supabase/supabase-js@2'
import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors'

const bodySchema = z.object({
  analytics: z.object({ticket: z.unknown().optional()}).optional(),
  fullName: z.string(), fatherName: z.string(), email: z.string(),
  country: z.string().max(100).optional(), city: z.string().max(100).optional(),
  phone: z.string().max(40).optional(), signatureDataUrl: z.string(),
  acceptDeclaration: z.boolean(), acceptedCommandments: z.unknown().optional(),
  website: z.string().max(200).optional(),
})

const isEmail = (s: string) => /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(s)

function j(body: unknown, status: number) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  })
}

function err(code: string, message: string, status: number) {
  return j({ error: message, code }, status)
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders })
  if (req.method !== 'POST') return err('method_not_allowed', 'Method not allowed', 405)

  try {
    const parsed = bodySchema.safeParse(await req.json().catch(() => null))
    if (!parsed.success) return err('invalid_request', 'Please check your form details', 400)
    const body = parsed.data
    if (body.website) return err('invalid_request', 'Invalid submission', 400)
    if (!acceptsAllCommandments(body.acceptedCommandments)) {
      return err('commandments_required', 'You must explicitly accept all seven commandments to join the community', 400)
    }
    const fullName = (body.fullName ?? '').trim()
    const fatherName = (body.fatherName ?? '').trim()
    const email = (body.email ?? '').trim().toLowerCase()
    const sig = body.signatureDataUrl ?? ''
    const emailTag = email ? email.slice(0, 2) + '***' : '(none)'

    if (!body.acceptDeclaration) {
      console.info('reject: declaration not accepted', emailTag)
      return err('declaration_required', 'You must accept the declaration', 400)
    }
    if (fullName.length < 2 || fullName.length > 150) {
      console.info('reject: invalid full name len', fullName.length)
      return err('invalid_name', 'Invalid full name', 400)
    }
    if (fatherName.length < 2 || fatherName.length > 150) {
      console.info('reject: invalid father name len', fatherName.length)
      return err('invalid_name', "Invalid father's name", 400)
    }
    if (!isEmail(email) || email.length > 255) {
      console.info('reject: invalid email', emailTag)
      return err('invalid_email', 'Invalid email', 400)
    }
    if (!sig.startsWith('data:image/')) {
      console.info('reject: signature missing/invalid prefix', emailTag)
      return err('signature_missing', 'Invalid signature', 400)
    }
    if (sig.length < 100) {
      console.info('reject: signature too short', sig.length)
      return err('signature_missing', 'Signature too short', 400)
    }
    if (sig.length > 800000) {
      console.info('reject: signature too large', sig.length)
      return err('signature_too_large', 'Signature image too large', 400)
    }

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
    )

    const ip = req.headers.get('cf-connecting-ip') ?? req.headers.get('x-forwarded-for')?.split(',').pop()?.trim() ?? null
    const ua = req.headers.get('user-agent') ?? null

    // The existing service-only hourly limiter keeps repeated submissions bounded.
    const fingerprint = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(ip || email))
    const key = 'community:' + Array.from(new Uint8Array(fingerprint)).map(byte => byte.toString(16).padStart(2, '0')).join('')
    const {data: allowed, error: rateError} = await supabase.rpc('qa_allow_request', {_key: key, _limit: 10})
    if (rateError) return err('server_error', 'Please try again later', 503)
    if (!allowed) return err('rate_limited', 'Too many attempts. Please try again later', 429)

    const baseUrl = Deno.env.get('SUPABASE_URL') ?? ''

    // Try insert. Repeat submissions must remain indistinguishable and send no email.
    const { data: inserted, error } = await supabase
      .from('community_members')
      .insert({
        full_name: fullName,
        father_name: fatherName,
        email,
        country: body.country?.trim() || null,
        city: body.city?.trim() || null,
        phone: body.phone?.trim() || null,
        signature_data_url: sig,
        accepted_commandments: body.acceptedCommandments,
        declaration_version: COMMUNITY_DECLARATION_VERSION,
        ip_address: ip,
        user_agent: ua,
      })
      .select('id, certificate_number, download_token')
      .single()

    if (error) {
      if ((error as any).code === '23505') {
        // Already a member: send nothing, so this form cannot be used to email existing members.
        console.info('duplicate email — no email sent', emailTag)
        // Same response as a new registration so the form never reveals membership.
        return j({ success: true }, 200)
      }

      console.error('insert error', (error as any).code, error.message)
      return err('server_error', 'Failed to register', 500)
    }

    await recordVerifiedSignup(supabase, req, body.analytics?.ticket, "community", inserted.id)

    const certificateUrl = `${baseUrl}/functions/v1/generate-community-certificate?id=${inserted.id}&token=${inserted.download_token}`

      try {
        await sendFeatureEmail('community-membership-certificate', email, {
            idempotencyKey: `community-cert-${inserted.id}`,
            templateData: {
              fullName,
              certificateNumber: inserted.certificate_number,
              certificateUrl,
            },
          })
      } catch (e) {
        console.error('email send failed', e)
      }

    // Admin notification (always send, independent of recipient suppression)
    try {
      await sendFeatureEmail('community-admin-notification', 'connect@messiahera.com', {
            idempotencyKey: `community-admin-${inserted.id}`,
          replyTo: `${fullName} <${email}>`,
          templateData: {
            fullName,
            fatherName,
            email,
            country: body.country?.trim() || null,
            city: body.city?.trim() || null,
            phone: body.phone?.trim() || null,
            certificateNumber: inserted.certificate_number,
            submittedAt: new Date().toUTCString(),
          },
          })
    } catch (e) {
      console.error('admin notification failed', e)
    }


    console.info('registration success', emailTag, inserted.certificate_number)
    return j({ success: true }, 200)
  } catch (e) {
    console.error('server error', e)
    return err('server_error', 'Server error', 500)
  }
})
