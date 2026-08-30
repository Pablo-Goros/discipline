---
quick_id: 260830-shared-account-menu
status: complete
created: 2026-08-30
---

# Add a shared responsive account menu

## Objective

Replace direct desktop and mobile account actions with one consistent account menu that exposes Settings and Sign out.

## Tasks

1. Pass the signed-in user's display information from the protected layout into the app shell.
2. Build an accessible account menu with desktop and mobile trigger variants.
3. Replace the sidebar footer actions and mobile Settings icon with the shared menu.
4. Run formatting, lint, type checking, and tests.

## Verification

- Desktop shows a user account row at the bottom of the sidebar.
- Mobile shows an account trigger in the app header.
- Both menus contain Settings and Sign out.
- Signing out retains its existing pending state and redirect behavior.
