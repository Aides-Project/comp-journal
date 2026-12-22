# Journal

A local journal for Aides 0.8.0 and later. Enable the component in one Area, create a dedicated Journal dataset, and bind its connector. Use a different dataset for each private collection. The connector requests local reads, creates and updates only. No network, file, account, notification or automatic memory access. Aides owns grants, approvals and receipts.

## Data and recovery

The local date, 24-hour time and IANA time zone travel with each entry. Changing zones leaves old entries on their original calendar date. Choose an unambiguous time if a DST transition skips or repeats a clock time. Each entry has its own UUID. Saving a draft writes a record. Trash retains the original content until you restore it. Removal of a binding or package leaves the dataset in the workspace. Use Aides data management to export JSON or CSV, including drafts and trash. Protect those files separately.

Schema 2 adds empty tags to the schema 1 development fixture. There is no prior public release. Back up the dataset before approving the host's copy migration. Check the preview, entry count, versions and dates. A changed revision or failed validation cancels the migration. Keep the old dataset for rollback and never write a newer schema with an older package. On edit conflicts reload the latest version and reconcile changes. If a result is uncertain, check the receipt and read the entry before any retry.

## Development

Use Node 24.12+ and a clean checkout. The GitHub workflows use the same reviewed tools commit. Set AIDES_COMPONENT_CLI to an existing equivalent checkout or run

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

Use only synthetic data and isolated debug builds for local ZIP installation. Production installation requires the official signed catalog. Never publish a test archive.

## Write and review

Bind the Journal view to the same connector. Grant list, search, days, month, personal and recover for reading, add for creating and edit for updates. Open New entry, supply date, time, IANA zone, title and body, then save as an entry or draft. Save before leaving to resume a draft later. To bring back a draft or trashed item, show drafts and trash, select the folder, refresh, expand the item and choose Save draft or Save as entry.

Enable Search or browse older entries. Search by title, body, tag or exact YYYY-MM-DD date. Press Return to apply. Results include saved entries only. Expand a row to read or edit. Show the monthly calendar for a Monday-first grid. Enter YYYY-MM and refresh to change month. Dots mark days with saved entries. Browse by week for individual titles. For incomplete results adjust the skip count and refresh. Entries, search and private lists each show up to 20 matches per page, the weekly view up to 500. Reset skip to zero for a new search.

## Chat and widget

Enable the Journal Skill and grant list, prepare and append to propose a new entry in Chat. Ask “Record yesterday’s walk in my journal.” Review the exact text, local time and destination before approving. For example, preserve attribution when saving a chosen passage from another source. Each request creates at most one new entry. The Agent cannot edit or trash a record.

Grant review for date-specific lookups. Ask “Review my journal for March 8, 2026.” The lookup defaults to metadata and only reads saved entries for the selected day. Longer text and additional entries use revision-pinned pages. If a review is incomplete, narrow the request or continue in the native view. Expanded saved rows can offer a reference to Chat including the date, time, zone and title only. Use a local model for private text. An approved cloud lookup may send selected journal data to the chosen model. Revocation stops future access and cannot retract a message already shared.

Bind Journal today to the same connector. Automatic refresh reads the local day and saved entry count only. Grant list and today for the counter. Grant titles and choose Show up to five titles to request a title summary. The widget never requests bodies or tags. Dates use the binding time zone when configured, otherwise the current caller’s zone. No background generation or long-term memory writes.

For an isolated install, set AIDES_DEBUG_SERVER to an absolute debug executable with its adjacent component runner. From a clean package run

~~~sh
node "$(dirname "$AIDES_COMPONENT_CLI")/isolated.mts" dist/*.zip test/fixtures/host.json
node "$(dirname "$AIDES_COMPONENT_CLI")/isolated.mts" dist/*.zip test/fixtures/widget.json
~~~

English is the default and fallback. Preview both surfaces with test/preview.json in English and Simplified Chinese. The runtime requires no external accounts.
