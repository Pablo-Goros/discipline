# 13: Verify the signed APK on the target phone

**Spec:** [Discipline Android first release](../spec.md)
**Status:** ready-for-agent

## What to build

Deliver the private release APK and verify the complete app and its upgrades on the owner’s Android phone.

## Acceptance criteria

- [ ] Build a signed APK, install it directly on the phone, and install an update over it with the same app identity. Existing data remains available.
- [ ] Run live logging and recovery, retrospective edits, both recurrence types and exceptions, both chart views, and due-day reminders in airplane mode.
- [ ] Restore an exported backup into a fresh install and confirm the same history and schedule.
- [ ] Review first-use states, phone keyboard behavior, large text, and TalkBack for the critical paths against the UX spec. Address defects that prevent completing those paths.
- [ ] Record the verified Android version and APK identity. Keep the signing key outside the repository and retain it for future updates.

## Blocked by

- [10: See estimated one-rep max over time](10-see-estimated-one-rep-max-over-time.md)
- [12: Back up and restore the training log](12-back-up-and-restore-the-training-log.md)
