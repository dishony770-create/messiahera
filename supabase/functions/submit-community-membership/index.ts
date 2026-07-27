import { createClient } from 'npm:@supabase/supabase-js@2'
import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors'

interface Body {
  fullName: string
  fatherName: string
  email: string
  country?: string
  city?: string
  phone?: string
  signatureDataUrl: string
  acceptDeclaration: boolean
}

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

  try {
    const body = await req.json() as Body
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
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
    )

    // Suppression check
    const { data: suppressed } = await supabase
      .from('suppressed_emails')
      .select('email')
      .eq('email', email)
      .maybeSingle()

    const ip = req.headers.get('x-forwarded-for')?.split(',')[0].trim() ?? null
    const ua = req.headers.get('user-agent') ?? null

    const baseUrl = Deno.env.get('SUPABASE_URL')!

    // Try insert. On unique-violation, treat as "already registered" and re-send certificate.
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
        ip_address: ip,
        user_agent: ua,
      })
      .select('id, certificate_number, download_token')
      .single()

    if (error) {
      if ((error as any).code === '23505') {
        console.info('duplicate email — resending certificate', emailTag)
        const { data: existing } = await supabase
          .from('community_members')
          .select('id, certificate_number, download_token, full_name')
          .eq('email', email)
          .maybeSingle()

        if (!existing) {
          console.error('duplicate but lookup failed', emailTag)
          return err('server_error', 'Registration failed', 500)
        }

        const certificateUrl = `${baseUrl}/functions/v1/generate-community-certificate?id=${existing.id}&token=${existing.download_token}`

        if (!suppressed) {
          try {
            await supabase.functions.invoke('send-transactional-email', {
              body: {
                templateName: 'community-membership-certificate',
                recipientEmail: email,
                idempotencyKey: `community-cert-resend-${existing.id}-${Date.now()}`,
                templateData: {
                  fullName: existing.full_name,
                  certificateNumber: existing.certificate_number,
                  certificateUrl,
                },
              },
            })
          } catch (e) {
            console.error('resend email failed', e)
          }
        }

        return j({
          success: true,
          resent: true,
          code: 'email_already_registered',
          error: 'This email is already registered. We resent your certificate.',
          certificateNumber: existing.certificate_number,
          certificateUrl,
        }, 200)
      }

      console.error('insert error', (error as any).code, error.message)
      return err('server_error', 'Failed to register', 500)
    }

    const certificateUrl = `${baseUrl}/functions/v1/generate-community-certificate?id=${inserted.id}&token=${inserted.download_token}`

    if (!suppressed) {
      try {
        await supabase.functions.invoke('send-transactional-email', {
          body: {
            templateName: 'community-membership-certificate',
            recipientEmail: email,
            idempotencyKey: `community-cert-${inserted.id}`,
            templateData: {
              fullName,
              certificateNumber: inserted.certificate_number,
              certificateUrl,
            },
          },
        })
      } catch (e) {
        console.error('email send failed', e)
      }
    }

    // Admin notification (always send, independent of recipient suppression)
    try {
      await supabase.functions.invoke('send-transactional-email', {
        body: {
          templateName: 'community-admin-notification',
          recipientEmail: 'connect@messiahera.com',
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
        },
      })
    } catch (e) {
      console.error('admin notification failed', e)
    }

    const { data: countData } = await supabase.rpc('get_community_members_count')

    console.info('registration success', emailTag, inserted.certificate_number)
    return j({
      success: true,
      certificateNumber: inserted.certificate_number,
      certificateUrl,
      totalCount: countData ?? null,
    }, 200)
  } catch (e) {
    console.error('server error', e)
    return err('server_error', 'Server error', 500)
  }
})
