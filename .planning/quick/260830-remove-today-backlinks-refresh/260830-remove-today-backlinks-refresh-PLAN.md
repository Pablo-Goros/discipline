---
quick_id: 260830-remove-today-backlinks-refresh
status: complete
created: 2026-08-30
---

# Remove redundant Today backlinks and manual refresh control

## Objective

Simplify protected-page navigation by removing the redundant “Today” backlink from secondary pages and removing the sidebar's manual Refresh button while preserving automatic refresh-on-focus behavior.

## Tasks

1. Remove the “Today” backlink from the Tasks, Plan, and Habits pages.
2. Remove the visible manual refresh control without changing automatic synchronization behavior.
3. Run formatting, type checking, and relevant tests.

## Verification

- Tasks, Plan, and Habits no longer render a “Today” backlink.
- The desktop sidebar no longer renders a Refresh button.
- Returning focus to the app still refreshes server-rendered data.
