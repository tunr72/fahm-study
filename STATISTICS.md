# Study statistics and pinned CE341 lectures

The sidebar entry **إحصائياتي** shows completed/remaining pages and per-file percentages, completed-file totals, folder/status/search filters, and lesson/source-entry counts for the built-in books. Custom generated interactive books also contribute source-page coverage.

Completion is explicit: a page is included after **أنهيت هذه الصفحة** in the reader or after revealing a related lesson/example explanation. Opening a page, lastPage, touched, or visiting scene nodes alone does not imply completion. Coverage is a set of valid 1-based source pages, so overlapping lessons/examples are counted once. A manual undo overrides automatic page coverage. Percentages use one decimal, with nonempty/incomplete progress bounded away from displayed 0/100. Progress does not claim mastery.

Manual progress lives in the existing file records as bounded `completedPages` and `uncompletedPages`, and therefore goes through the existing export/import format. Built-in progress retains its existing localStorage keys. Statistics are local to this browser, as disclosed in the UI. Existing progress is reused without inventing historical page completion.

The course folder is pinned first in the library and protected from rename/delete. An existing matching Water Resources folder is reused without moving or deleting its files; otherwise the stable `fahm-wre-fixed` folder is created. The thirteen original PDFs are bundled under `dist/content/lectures/`, verified against the source hashes already present in the book catalogue. They appear even on a fresh browser. PDF/text extraction and local caching happen only when opening a lecture; opening an interactive book does not require downloading all PDFs. Cached lectures do not expose a delete control. Verified matching uploaded copies are reused and deduplicated in statistics. Additional user uploads remain supported.

The original PDF reader is now reachable from built-in book source links, including before a lecture was cached. File identity is checked before assigning an uploaded file to a built-in course row. Files with a similar name and different content retain their own statistics.

Validation:

- `node scripts/check-statistics.mjs`: visits vs completion, source-page unions/overrides, generated books, bounded input, weighted totals, verified-copy deduplication, percentages and invalid/empty progress.
- `node scripts/check-lecture-assets.mjs`: all thirteen PDFs match their original SHA-256 identities (64,836,521 bytes total).
- Existing source-example verification passes.
- Real Chromium QA: pinned folder protection, thirteen lectures, real PDF worker/rendering, example explanation + manual page completion, no cached-PDF double counting, filters, reload persistence, light/dark and 834×1112 layouts, and progress in generated backup content. The iPad check is viewport emulation, not a physical device test.
