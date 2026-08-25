# Phase 5 Plan: Cross-Device Reliability and Release Validation

## Goal

Make the complete daily workflow dependable from desktop and phone under normal connectivity, with clear synchronization and recovery behavior.

## Decisions

- Server actions continue to be the mutation source of truth and explicitly revalidate their affected routes.
- Protected screens refresh on window focus/visibility return, so a second device naturally sees changes without persistent sockets or polling.
- A compact Refresh control provides an explicit synchronization action with accessible live status.
- A protected error boundary explains failed mutations and provides Retry and Refresh choices rather than leaving a generic framework error.

## Implementation

1. Add focus-based refresh and a touch-friendly, accessible manual refresh control.
2. Add a protected mutation error recovery boundary.
3. Verify concurrency-sensitive invariants through existing database constraints and unit tests.
4. Run full format, lint, type, unit, build, and desktop/mobile browser validation.
5. Record the required live two-device release acceptance workflow.
