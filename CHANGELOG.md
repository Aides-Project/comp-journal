# Changelog

## 1.1.0

### Added

- Show a read-only Journal card with the selected local date and matching saved entry count. Keep entry text, titles, tags, drafts and trash out of the card.

### Changed

- Stop a review if a returned entry falls outside the selected day, folder, ID or pinned revision.

### Upgrade

- Requires Aides 0.8.3 or later. Existing datasets and grants stay unchanged.

## 1.0.0

### Added

- Store independent journal entries with validated local times, tags, drafts and recoverable trash.
- Check dataset and record versions on edits.
- Add the English and Simplified Chinese editor, calendar, search and private recovery folder.
- Add approval-gated Chat creation, date-scoped review, optional metadata references and the private daily counter.
- Count the whole month independently of weekly pagination and mark dates with saved entries.

### Upgrade

- For schema 1 development datasets, migrate a copy to schema 2 to add empty tags. Keep the original dataset for rollback.
