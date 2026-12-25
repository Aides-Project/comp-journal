# Changelog

## 1.0.0

### Added

- Store independent journal entries with validated local times, tags, drafts and recoverable trash.
- Check dataset and record versions on edits.
- Add the English and Simplified Chinese editor, calendar, search and private recovery folder.
- Add approval-gated Chat creation, date-scoped review, optional metadata references and the private daily counter.
- Count the whole month independently of weekly pagination and mark dates with saved entries.

### Upgrade

- For schema 1 development datasets, migrate a copy to schema 2 to add empty tags. Keep the original dataset for rollback.
