// Shared brand styles for MESSIAHERA auth emails.
// Burgundy + antique gold on ivory, serif typography.

export const BRAND = {
  burgundy: '#7a3a45',
  burgundyDeep: '#5a2630',
  gold: '#c69a3d',
  goldShine: '#e8c069',
  ink: '#1a1a1a',
  muted: '#666666',
  rule: '#ecdfc4',
  serif: 'Georgia, "Cormorant Garamond", "Times New Roman", serif',
}

export const styles = {
  main: {
    backgroundColor: '#ffffff',
    fontFamily: BRAND.serif,
    color: BRAND.ink,
    margin: 0,
    padding: 0,
  } as React.CSSProperties,
  container: {
    maxWidth: '600px',
    margin: '0 auto',
    padding: '40px 32px',
    backgroundColor: '#ffffff',
  } as React.CSSProperties,
  crown: { textAlign: 'center', marginBottom: '32px' } as React.CSSProperties,
  crownText: {
    fontFamily: BRAND.serif,
    fontSize: '14px',
    letterSpacing: '0.4em',
    color: BRAND.burgundy,
    textTransform: 'uppercase',
    margin: 0,
    fontWeight: 600,
  } as React.CSSProperties,
  goldRule: {
    width: '64px',
    height: '2px',
    background: `linear-gradient(90deg, transparent, ${BRAND.gold}, transparent)`,
    margin: '12px auto 0',
  } as React.CSSProperties,
  h1: {
    fontFamily: BRAND.serif,
    fontSize: '30px',
    fontWeight: 400,
    color: BRAND.ink,
    textAlign: 'center',
    margin: '0 0 20px',
  } as React.CSSProperties,
  lead: {
    fontFamily: BRAND.serif,
    fontSize: '16px',
    fontStyle: 'italic',
    lineHeight: 1.7,
    color: '#3a3a3a',
    textAlign: 'center',
    margin: '0 0 24px',
  } as React.CSSProperties,
  text: {
    fontFamily: BRAND.serif,
    fontSize: '15px',
    lineHeight: 1.7,
    color: '#3a3a3a',
    textAlign: 'center',
    margin: '0 0 20px',
  } as React.CSSProperties,
  buttonWrap: { textAlign: 'center', margin: '28px 0' } as React.CSSProperties,
  button: {
    background: `linear-gradient(135deg, ${BRAND.burgundyDeep} 0%, ${BRAND.burgundy} 100%)`,
    backgroundColor: BRAND.burgundy,
    color: '#fdf6e3',
    fontFamily: BRAND.serif,
    fontSize: '14px',
    letterSpacing: '0.15em',
    textTransform: 'uppercase' as const,
    borderRadius: '4px',
    padding: '14px 32px',
    textDecoration: 'none',
    display: 'inline-block',
    border: `1px solid ${BRAND.gold}`,
  } as React.CSSProperties,
  link: { color: BRAND.burgundy, textDecoration: 'underline' } as React.CSSProperties,
  otpWrap: { textAlign: 'center', margin: '28px 0' } as React.CSSProperties,
  otp: {
    fontFamily: BRAND.serif,
    fontSize: '34px',
    letterSpacing: '0.4em',
    color: BRAND.burgundy,
    fontWeight: 600,
    padding: '16px 24px',
    border: `1px solid ${BRAND.gold}`,
    borderRadius: '4px',
    display: 'inline-block',
    background: '#fdf8ed',
  } as React.CSSProperties,
  hr: {
    border: 'none',
    borderTop: `1px solid ${BRAND.rule}`,
    margin: '32px 0 20px',
  } as React.CSSProperties,
  footer: {
    fontFamily: BRAND.serif,
    fontSize: '13px',
    fontStyle: 'italic',
    color: BRAND.muted,
    textAlign: 'center',
    margin: 0,
  } as React.CSSProperties,
}

// Type-only shim for CSSProperties (avoids importing react in a .ts file)
declare global {
  namespace React {
    interface CSSProperties extends Record<string, any> {}
  }
}
