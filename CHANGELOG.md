# Changelog

## Unreleased

- Prevent earlier asynchronous file reads from overwriting a newer file selection, manual edit or reset, including stale read errors.
- Added regression tests for file-loading order and documented a synthetic example.

## 0.2.0

- Added a non-mutating sort selector for original order, longest step first and most reported tokens first. Sorting works with the status filter without changing the original trace order in the JSON export.
- Added focused regression tests and continuous integration.

## 0.1.0

- Initial release.
