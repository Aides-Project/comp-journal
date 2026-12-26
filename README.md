# Journal

## Overview

Keep a personal journal in an Aides workspace. Write more than one entry a
day, leave unfinished work in Drafts and revisit a day by its original local
date, even after you change time zones.

## Features

- Save entries with a title, text, tags, local time and time zone. Each entry
  has its own ID.
- Search saved entries by title, text, tag or exact date. Browse a week of
  titles or see a Monday-first monthly calendar with a dot on each day you wrote.
- Restore drafts and trashed entries in the Journal view. Both stay out of
  search results, Chat lookups and the widget.
- Ask Chat to propose a new entry or review a selected day. **Journal today**
  shows the day's saved entry count and lets you request up to five titles.

## Getting started

1. Install Journal from the official signed catalog in Aides. Add it to an
   Area and enable it there.
2. Create a dedicated Journal dataset. Bind the Journal connector to it and
   the Journal view to that connector. Use a separate dataset for each private
   collection. Grant the view the operations listed under Permissions.
3. Open **New entry**. Enter the date, 24-hour time, IANA time zone, title
   and text. Optionally add comma-separated tags. If daylight saving time
   skips or repeats the selected time, choose an unambiguous one.
4. Choose **Save entry** or **Save draft** before leaving. Saving a draft
   writes a record. To resume it, turn on **Show drafts and trash**, select
   **Drafts**, refresh and expand the row. Use **Save as entry** when ready.
   The same steps in **Trash** let you restore an entry or save it as a draft.

## Examples

### Find a walk you wrote about

Save “Canal walk” with the tag `birds`, date `2026-03-08`, time `09:30`
and zone `America/New_York`. In **Search or browse older entries**, select
**Tags**, type `birds` and press Return. Or select **Date** and search for
`2026-03-08`. Expand a result to read or edit it.

Turn on **Show monthly calendar**, enter `2026-03` and refresh. Look for
the dot on March 8. **Browse by week** shows individual titles. The month
includes all saved entries, even when the weekly view has more than one page.
Entries, search and private folders show up to 20 matches per page and the
week view up to 500. Increase the skip count and refresh for the next page.
Reset it to zero for a new search.

### Write or review in Chat

Enable **Write or review a journal** for the same connector. Ask “Record
yesterday’s walk in my journal.” Confirm the exact text, title, tags, local
time and destination before approving. Keep attribution when quoting another
source. Each proposal creates one saved entry. Chat cannot edit or trash it.

Try “Review my journal for March 8, 2026.” A lookup starts with metadata for
that day. Ask for a summary or quotation to read the text. Chat uses the
same dataset revision for subsequent pages of results or longer entries.
The read-only Chat card shows the selected local date and the number of
matching saved entries, including zero when nothing matches. A filtered
lookup counts only its matches. The card excludes titles, tags and text,
even when you ask for a quotation in the reply. Opening Journal requires
access to its view on the same connector.
If a review is incomplete, narrow the request or continue in Journal.
An expanded row in the saved list can also share a reference with Chat
containing just the date, time, zone and title.

## Requirements

Journal 1.1 requires Aides 0.8.3 or later. Journal needs no external account or service.
Chat features require a configured model. English is the default and
fallback language. Simplified Chinese is also available.

## Permissions

Aides manages grants, approvals and receipts. Grant only the operations
needed for the features you use.

- **Journal view** uses `list` for saved entries, `search` for searches,
  `days` and `month` for the calendar, and `personal` and `recover` for
  private folders. Grant `add` to create records and `edit` to change,
  move or restore them.
- **Chat** needs `list`, `prepare` and `append` for a proposed entry.
  Grant `list` and `review` for date-specific lookups. A cloud model can
  receive selected journal data during an approved lookup. Choose a local
  model for private text. Revocation stops future access and cannot retract
  messages already shared.
- **Journal today** uses `list` and `today` on the same connector. Automatic
  refresh reads only the local date and count. Grant `titles` and choose
  **Show up to five titles** to see titles and times. The widget never
  requests text or tags. It uses the binding's time zone if configured,
  otherwise the caller's current zone.

Journal requests no network, file, account, notification or automatic
memory access. It does not generate background entries.

### Data and recovery

Moving an entry to Trash preserves its contents. Removing a binding or
uninstalling Journal leaves the dataset in the workspace. Aides data
management can export JSON or CSV, including drafts and trash. Protect
those files separately.

If an edit conflicts, reload the latest version and reconcile your changes.
If the result is uncertain, check the receipt and read the entry before
retrying.

## Development

Use Node 24.12+ and a clean checkout. The check and release workflows share a
tools pin. For Journal 1.1, use a checkout that supports chatSummary version 1
and set AIDES_COMPONENT_CLI to its cli/index.mts. To reproduce the pinned
checks once that version is available, run

~~~sh
git clone https://github.com/Aides-Project/components.git .aides-tools
git -C .aides-tools checkout --detach "$(awk -F@ '/uses: Aides-Project/{print $2}' .github/workflows/check.yml)"
export AIDES_COMPONENT_CLI="$PWD/.aides-tools/cli/index.mts"
~~~

~~~sh
for step in inspect validate locales test
do
  node "$AIDES_COMPONENT_CLI" "$step" component || exit 1
done
node "$AIDES_COMPONENT_CLI" test component test/fixtures/contracts.json
node --test test/*.test.mjs
node "$AIDES_COMPONENT_CLI" package component dist
node "$AIDES_COMPONENT_CLI" verify dist/*.zip dist/*.sha256
~~~

Use only synthetic data and isolated debug builds for local ZIP installation. Production installation requires the official signed catalog. GitHub Releases describe changes only. Never publish a test archive.

Schema 2 adds an empty tags field to the schema 1 development fixture.
Back up the dataset before approving the host's copy migration. Check the
preview, entry count, versions and dates. A changed revision or failed
validation cancels the migration. Keep the old dataset for rollback and
never write a newer schema with an older package.

For an isolated install, set AIDES_DEBUG_SERVER to an absolute debug executable with its adjacent component runner. From a clean package run

~~~sh
node "$(dirname "$AIDES_COMPONENT_CLI")/isolated.mts" dist/*.zip test/fixtures/host.json
node "$(dirname "$AIDES_COMPONENT_CLI")/isolated.mts" dist/*.zip test/fixtures/widget.json
~~~

English is the default and fallback. Preview both surfaces with test/preview.json in English and Simplified Chinese. The runtime requires no external accounts.

## Contributing

Read the [contribution guide](CONTRIBUTING.md) and [development checklist](AGENTS.md).
Use synthetic regression cases. Document permission or compatibility changes
in the [changelog](CHANGELOG.md) and include the verified ZIP digest in your
pull request. Keep generated archives out of Git.

## License

[MIT](LICENSE). Retain the copyright and permission notice in copies.
