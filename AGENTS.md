# Project rules
- App email triggers run in feature-specific Edge Functions through the managed send helper; existing composed newsletters use a direct managed SDK call to preserve their content.
- Keep legacy email data tables as notification/audit records only, never as send-gating authority; preserve their constrained status and reason values.
- Keep the scaffolded authentication email hook unchanged and customize only its templates so SDK verification and dispatch remain authoritative.
- The Gmail assistant uses the connected workspace mailbox only behind server-validated super-admin access; replies are saved as Gmail drafts, never sent, to keep review mandatory.