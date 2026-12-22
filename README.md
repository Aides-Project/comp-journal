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
