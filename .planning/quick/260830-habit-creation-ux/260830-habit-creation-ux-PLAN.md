---
quick_id: 260830-habit-creation-ux
status: complete
created: 2026-08-30
---

# Improve habit creation and management UX

## Objective

Make habit creation self-contained and context-aware, and keep existing habits compact until the user chooses to edit one.

## Tasks

1. Replace the free-text icon field with an in-app searchable icon picker containing a broad curated set of icons.
2. Show weekday or month-day controls only when their matching schedule is selected.
3. Keep the user on `/habits` after creating a habit.
4. Move each habit's edit and delete controls behind a three-dot action button.
5. Add focused component coverage and run formatting, lint, type checking, and tests.

## Verification

- New and existing habit forms expose a searchable icon grid without requiring an external icon lookup.
- Daily schedules show no extra recurrence controls; weekly and monthly schedules show only their relevant control.
- Creating a habit revalidates `/habits` without redirecting to `/home`.
- Habit cards render compactly and expose editing through the three-dot action.
