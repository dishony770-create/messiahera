# Questions log — stage 2

## Data and access

The existing 80 search rows and one rabbi submission were backfilled into 81 log entries, initially grouped into 25 groups. The original private submission workflow remains separate, including its email recipient and private-answer access token.

- `questions_log`: redacted question text, normalized text, topic, language, source, group, status, answer/library link, source record IDs, timestamps and soft-deletion timestamp. No IP/name/email columns.
- `question_groups`: representative text, normalized wording, topic, language and linked Q&A draft.
- `questions_log_settings`: retention days; owner chose 0 (keep until manually deleted).
- Existing search/submission tables gained source/language metadata. Triggers capture new entries and update answer status.
- New tables enable RLS and grant authenticated callers SELECT only under `inbox` permission. Anonymous roles have no table or RPC privileges. Changes use authorized RPCs; privileged draft creation is service-only behind verified inbox access in `qa-service`.

Grouping uses normalized wording and trigram similarity ≥0.72 for questions at least 20 characters long, restricted to the same detected language. It is not semantic cross-language grouping. Administrators can merge or split groups and override topics. Email/phone patterns in question text are redacted in the log; free-form text should still be reviewed for other personal information.

## Admin flow

Existing `/admin/qa` now contains Questions log alongside private rabbi submissions, Library, Comments and existing Statistics. URL-backed filters cover date, source, topic, status, sorting, grouped/all asks and Trash. RPC pagination avoids the old 1,000-search limit. CSV preparation paginates the whole filtered result, with UTF-8 BOM, quotes and spreadsheet-formula neutralization; downloading is a separate direct-click action.

Per-row and bulk archive/delete/restore/draft actions are available. Merge chooses the first selected ask's group; split creates individual groups. Delete offers an eight-second quick undo; restoration remains available in Trash for thirty days. Nightly cleanup at 02:45 UTC removes expired Trash, without removing Q&A pages. Age-based deletion is disabled as the owner chose. Publication is a separate explicit Library action.

## Checks

- Full unit suite: 49 tests passed, including URL filter validation, bulk ask selection, CSV BOM/escaping/formula protection, empty-draft/public-answer rule, language tagging, existing Q&A behavior.
- Live admin browser: grouped capture, source filtering, all asks, archive/reopen, delete/quick undo, Trash restore, manual split/merge, actual CSV download and content, prefilled empty private draft, saving/reopening that draft, mobile no-horizontal-scroll, retention value, dashboard unanswered link.
- Live public browser: suggested-question request includes source, returns published answer and is captured privately. Anonymous table/list/manage requests are rejected. Simulated log loading error renders an alert instead of fake zero counts.
- Database inspection: new schema and functions exist, RLS enabled, anonymous grants absent, publication constraint rejects empty published answers.
- Additional live checks: private Ask-the-Rabbi capture, Hebrew tag, email redaction, answer-status synchronization, concurrent draft requests reuse one item, empty-publication rejection, 768px no-horizontal-scroll. Known seeded asks, private submission and draft were removed by their creation IDs.

## Limitations

The first scheduled 02:45 UTC Trash cleanup awaits its scheduled time; no age-based cleanup is enabled. Similar wording is grouped, not different paraphrases with equal intent. English/Hebrew/French language tagging is heuristic and may need review for mixed-language questions. Existing Statistics intentionally remains its prior latest-1,000-search report; it is not the unified log. The pre-existing private-submission spam-delete workflow remains separate and permanently deletes recipient data, while the log's delete actions are recoverable.
