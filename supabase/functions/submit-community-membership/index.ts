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

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders })

  try {
    const body = await req.json() as Body
    const fullName = (body.fullName ?? '').trim()
    const fatherName = (body.fatherName ?? '').trim()
    const email = (body.email ?? '').trim().toLowerCase()
    const sig = body.signatureDataUrl ?? ''

    if (!body.acceptDeclaration) {
      return new Response(JSON.stringify({ error: 'You must accept the declaration' }), { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
    }
    if (fullName.length < 2 || fullName.length > 150) return j({ error: 'Invalid full name' }, 400)
    if (fatherName.length < 2 || fatherName.length > 150) return j({ error: "Invalid father's name" }, 400)
    if (!isEmail(email) || email.length > 255) return j({ error: 'Invalid email' }, 400)
    if (!sig.startsWith('data:image/') || sig.length < 100 || sig.length > 500000) return j({ error: 'Invalid signature' }, 400)

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
    )

    // Suppression check
    const { data: suppressed } = await supabase.from('suppressed_emails').select('email').eq('email', email).maybeSingle()
    // (we still allow joining even if suppressed, but skip email send)

    const ip = req.headers.get('x-forwarded-for')?.split(',')[0].trim() ?? null
    const ua = req.headers.get('user-agent') ?? null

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
      const isDup = error.code === '23505'
      return j({ error: isDup ? 'This email is already registered' : 'Failed to register' }, isDup ? 409 : 500)
    }

    const baseUrl = Deno.env.get('SUPABASE_URL')!
    const certificateUrl = `${baseUrl}/functions/v1/generate-community-certificate?id=${inserted.id}&token=${inserted.download_token}`

    if (!suppressed) {
      // Trigger transactional email (fire and forget)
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

    return j({
      success: true,
      certificateNumber: inserted.certificate_number,
      certificateUrl,
      totalCount: countData ?? null,
    }, 200)
  } catch (e) {
    console.error(e)
    return j({ error: 'Server error' }, 500)
  }
})

function j(body: unknown, status: number) {
  return new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
}
