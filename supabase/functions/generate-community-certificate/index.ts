import { createClient } from 'npm:@supabase/supabase-js@2'
import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors'
import { PDFDocument, StandardFonts, rgb } from 'npm:pdf-lib@1.17.1'

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
const TOKEN_RE = /^[0-9a-f]{32,128}$/i

const DECLARATION = `I accept before Almighty God and the Rabbinical Court of the Bnei Noach Community, which represents Him, the Seven Commandments of the Children of Noah. I renounce every form of idolatry and commit myself to striving each day to improve my observance of God's laws, as an expression of both my material and spiritual growth. I also believe in the coming of the true Moshiach according to the Holy Torah, and I accept upon myself the kingship of the Lubavitcher Rebbe as King Moshiach.`

const COMMANDMENTS = [
  'Not to worship idols',
  "Not to blaspheme the Divine Name",
  'Not to murder',
  'Not to steal',
  'Not to commit sexual immorality',
  'Not to eat flesh taken from a living animal',
  'To establish systems of justice',
]

// Constant-time string comparison to prevent timing attacks on the download token.
function safeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false
  let diff = 0
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i)
  return diff === 0
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders })

  const url = new URL(req.url)
  const id = url.searchParams.get('id') ?? ''
  const token = url.searchParams.get('token') ?? ''
  if (!UUID_RE.test(id)) {
    return new Response('Invalid certificate id', { status: 400, headers: corsHeaders })
  }
  if (!TOKEN_RE.test(token)) {
    return new Response('Missing or invalid download token', { status: 401, headers: corsHeaders })
  }

  const supabase = createClient(
    Deno.env.get('SUPABASE_URL')!,
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
  )

  const { data: member, error } = await supabase
    .from('community_members')
    .select('full_name, father_name, certificate_number, accepted_at, signature_data_url, download_token')
    .eq('id', id)
    .maybeSingle()

  if (error || !member) {
    return new Response('Certificate not found', { status: 404, headers: corsHeaders })
  }

  if (!safeEqual(member.download_token ?? '', token)) {
    return new Response('Invalid download token', { status: 401, headers: corsHeaders })
  }

  // Build PDF
  const pdf = await PDFDocument.create()
  const page = pdf.addPage([612, 792]) // US Letter
  const { width, height } = page.getSize()
  const helv = await pdf.embedFont(StandardFonts.HelveticaBold)
  const helvR = await pdf.embedFont(StandardFonts.Helvetica)
  const helvI = await pdf.embedFont(StandardFonts.HelveticaOblique)

  const burgundy = rgb(0.357, 0.102, 0.102)
  const gold = rgb(0.788, 0.659, 0.298)
  const ink = rgb(0.15, 0.15, 0.15)

  // Border
  page.drawRectangle({ x: 24, y: 24, width: width - 48, height: height - 48, borderColor: gold, borderWidth: 2 })
  page.drawRectangle({ x: 30, y: 30, width: width - 60, height: height - 60, borderColor: burgundy, borderWidth: 0.7 })

  // Header
  drawCentered(page, 'CERTIFICATE OF MEMBERSHIP', width, height - 80, helv, 20, burgundy)
  drawCentered(page, 'Bnei Noach Community', width, height - 105, helvI, 14, gold)

  // Names
  drawCentered(page, 'This is to certify that', width, height - 160, helvR, 11, ink)
  drawCentered(page, member.full_name, width, height - 195, helv, 22, burgundy)
  drawCentered(page, `son/daughter of ${member.father_name}`, width, height - 220, helvI, 12, ink)

  drawCentered(page, 'has accepted upon himself/herself the', width, height - 260, helvR, 11, ink)
  drawCentered(page, 'Seven Universal Commandments of the Children of Noah', width, height - 280, helv, 13, burgundy)

  // Commandments box
  let y = height - 320
  for (const c of COMMANDMENTS) {
    page.drawText(`•  ${c}`, { x: 110, y, size: 10, font: helvR, color: ink })
    y -= 16
  }

  // Declaration excerpt (wrapped)
  y -= 14
  const lines = wrapText(DECLARATION, helvR, 9, width - 160)
  for (const line of lines) {
    page.drawText(line, { x: 80, y, size: 9, font: helvR, color: ink })
    y -= 12
  }

  // Signature
  y -= 30
  page.drawText('Signature:', { x: 80, y, size: 10, font: helv, color: ink })
  // Try to embed signature
  try {
    const m = member.signature_data_url.match(/^data:image\/(png|jpeg);base64,(.+)$/)
    if (m) {
      const bytes = Uint8Array.from(atob(m[2]), c => c.charCodeAt(0))
      const img = m[1] === 'png' ? await pdf.embedPng(bytes) : await pdf.embedJpg(bytes)
      const sigW = 180
      const sigH = (img.height / img.width) * sigW
      page.drawImage(img, { x: 150, y: y - sigH + 8, width: sigW, height: Math.min(sigH, 50) })
    }
  } catch (_) { /* ignore */ }

  // Bottom: cert number and date
  const dateStr = new Date(member.accepted_at).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })
  page.drawText(`Certificate №  ${member.certificate_number}`, { x: 60, y: 60, size: 10, font: helv, color: burgundy })
  const dateLabel = `Issued: ${dateStr}`
  const dw = helvR.widthOfTextAtSize(dateLabel, 10)
  page.drawText(dateLabel, { x: width - 60 - dw, y: 60, size: 10, font: helvR, color: ink })

  drawCentered(page, 'MoshiachLife · moshiachlife.com', width, 40, helvI, 9, gold)

  const bytes = await pdf.save()

  return new Response(bytes, {
    status: 200,
    headers: {
      ...corsHeaders,
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="bnei-noach-${member.certificate_number}.pdf"`,
      'Cache-Control': 'private, max-age=3600',
    },
  })
})

function drawCentered(page: any, text: string, width: number, y: number, font: any, size: number, color: any) {
  const w = font.widthOfTextAtSize(text, size)
  page.drawText(text, { x: (width - w) / 2, y, size, font, color })
}

function wrapText(text: string, font: any, size: number, maxWidth: number): string[] {
  const words = text.split(/\s+/)
  const lines: string[] = []
  let line = ''
  for (const w of words) {
    const test = line ? `${line} ${w}` : w
    if (font.widthOfTextAtSize(test, size) > maxWidth) {
      if (line) lines.push(line)
      line = w
    } else {
      line = test
    }
  }
  if (line) lines.push(line)
  return lines
}
