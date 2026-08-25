# Phase 2 Research

## Data contract

An occurrence is identified by `habitId + localDate`, where `localDate` is calculated in the habit owner's confirmed timezone. This permits the database, rather than a device request, to enforce the one-per-scheduled-day rule.

## UI contract

The home page is today's habit list. A user can complete or undo in one tap, create a habit, open habit management, and see the latest ninety days of dated history. Mutations redirect back to a stable URL, so normal navigation/refetching naturally sees another device's changes.
