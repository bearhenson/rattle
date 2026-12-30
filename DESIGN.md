# Rattle design baseline

## Status and authority

The onboarding baseline was established on 22 December 2026. A rendered interaction, visual and responsive design audit is now recorded in docs/DESIGN-AUDIT.md. Scott approved publication of the responsive update on 22 December 2026 after reviewing it on his iPhone mini and Mac mini. iPad verification remains pending, and dedicated accessibility work remains deferred at his request. Notion Project Docs, Project = Pass and Roll, Path = DESIGN.md is the master; this file is its mirror.

Follow the shared DESIGN-STANDARD.md master (Project = All projects, same data source `collection://438f3e50-5ea3-81b5-bf59-000bbbfe8aa9`), mirrored at `~/Projects/DESIGN-STANDARD.md`. Consult relevant Apple Human Interface Guidelines and WCAG 2.2 when changing interactions.

## Players and personality

Family members of different ages share one phone, tablet or computer, with one to four human or computer players. Primary goals are to start quickly, understand whose turn it is, hold dice confidently, choose a score without accidental commitment, and resume offline without losing progress.

Keep the warm game-night identity: felt table, dice cup, tumbling dice, chosen emoji avatars, expressive colors, optional jazz and score celebrations. Delight must support readable controls and clear feedback.

## Key flows

- Setup: choose Classic or Rainbow, optional Duplicate, players, emojis, cups and turn order; start with Let's roll.
- Cups: tap a cup during setup, Decorate my cup on the player handoff, or Decorate the cups in Settings, to pick its color and stickers. The Emoji button opens a categorized, searchable modal using the device's emoji font; no keyboard opens until search is chosen. The current player's cup shows on the table and the next player's on the handoff.
- Turn: roll using the button or cup, holding either to keep the cup rattling; optionally use flick or shake; hold dice; select a score and confirm. Preserve button alternatives to gestures.
- Recovery: cancel a score selection before confirming, confirm before ending a game, resume a saved game after closing the app.
- Handoff and completion: clearly identify the next human, allow computer turns, then show final standings and device-local records.
- Offline: show readiness after caching; saved play must remain usable without a connection. Explain unavailable browser capabilities through accessible feedback.

## Responsive acceptance

Support 375px phone width through tablet and desktop, portrait and landscape, safe areas and changing browser height. Phone landscape places the table and Roll control beside the scorecard. Larger sheets should use available width; long scorecards and enlarged text must leave essential actions reachable.

Scott confirmed the primary review devices: iPhone 13 mini, iPad mini 6 and MacBook Air. Check phone and tablet in portrait and landscape; check the Mac in normal and smaller windows. Laptop model year and display scaling remain unconfirmed. Browser viewport tests supplement actual device review.

## Accessibility acceptance and known gaps

- Aim for 44 CSS px touch targets, readable labels, sufficient text and control contrast, visible keyboard focus and meaningful screen-reader names. Measure them during rendered review rather than relying on README claims.
- Dialogs need sensible focus entry, contained navigation, Escape dismissal where appropriate and focus restoration. Existing overlay code rebuilds HTML without explicit focus management; keyboard and screen-reader behavior needs review.
- Essential feedback must work with sound muted and calmer animation. Rainbow offers an optional Color-blind dice shapes setting (off by default).
- Current implementation intentionally uses the game's Calm motion switch and ignores the system Reduce Motion preference. This predates the shared standard's reduced-motion expectation and remains an unresolved design exception; do not silently change it or claim accessibility conformance.
- Test larger text, zoom, long labels, reduced transparency, muted audio and browser capability failures. Saving failures are currently caught silently; the recovery experience needs review.

## Onboarding evidence and remaining work

- Code and documentation reviewed: pure scoring and turn engine, seeded Duplicate dice, bots and coach, records, persistence, UI event flow, dice rendering and physics, sound/music, service worker and manifest.
- `npm test`: 31 tests passed on 22 December 2026, covering scoring, turns, Duplicate, bot games, records, coach and physics.
- Local baseline `main` at d6eb410 matches GitHub main. GitHub reports no open issues or pull requests; Pages deployment for that commit succeeded. The committed workflow checks CHANGELOG coverage; it does not run the Node tests.
- The four app icons were replaced with the Rattle cup icons in December 2026. BRAND.md covers the logo, icons, colors and lettering.
- Notion rule answers confirm Color Full House = 15 and five matching colors score a flush, not Color Full House. Joker applicability to color boxes is answered yes; combined number/color bonuses and original scorecard order still require investigation.
- The subsequent local design audit checked rendered phone/tablet/desktop layouts, long names, 200% root text, contrast reference colors, keyboard behavior, core turn/recovery flows and synthetic completion with badges. Cached reload with the local server stopped retained the held die and remaining roll count. Physical-device Safari/VoiceOver, installation/update behavior, hardware shake/flick/audio and full human playthrough remain unverified.

Before a meaningful interface release, record sizes, orientations, states, measured observations and defects here and in TESTING.md, and obtain family play review before merging.

## Local iteration 1

The responsive iteration is approved for GitHub main and publication. Scott reported that it looks good on his iPhone mini and Mac mini on 22 December 2026. Setup/save protection, stable scoring, a readable short-landscape play area, compact handoff, wider sheets, persistent return controls, compact results and useful capability/storage messages are covered in docs/DESIGN-AUDIT.md.

At Scott's request, dedicated accessibility work is deferred: findings 2/3, the focus/screen-reader/keyboard portion of 1/12 and OS motion/transparency work in 13 remain open. Background game-action guards from finding 1 are fixed. No accessibility or release sign-off is claimed.

The current preview is https://Scotts-MacBook-Air-2.local:8444/ using the existing trusted Mac development certificate. See docs/LOCAL-HTTPS.md. Automated and Mac rendering checks pass. Scott confirmed the iPhone mini and Mac mini experience; iPad, detailed Safari behavior and hardware checks beyond his report remain unverified. Release is authorized with the documented accessibility deferral.

## Family review iteration — 29 December 2026 (local, unreleased)

Approved Celebration Lab v6 visuals/audio integrated. Eligible flush and Fivezee roll celebrations block scoring/rolling until completion or Skip; queued multiple matches announce separately, never on resume or hold. Large Straight and the two house cues wait for the matching positive score to be confirmed, not previewed. Upper Bonus appears only on first confirmed threshold crossing. The traditional board labels, scoring rules and persistence are unchanged. Settings is a labeled gear control; Decorate my cup is a secondary button below I've got it! on the player handoff, edits only the incoming player's cup, and returns to the handoff on close; solo players can still use Settings; color shapes are optional; score confirmation replaces Undo. Cup-editor emoji iframe has been replaced by a modal picker. The optional search is blurred on dismissal. Acceptance: check 375px phone, short landscape, iPad mini portrait/landscape and Mac layouts; sound/mute/Calm, keyboard focus, matching filled/Joker-blocked boxes, overflow meter and iPad keyboard behavior. Scott's iPad mini screenshots guided the handoff-only placement. Source inspection covers the existing centered portrait/tablet/desktop layout and six-row short-landscape grid, with a 52px secondary target and scroll fallback. Automated checks passed; the managed session blocked browser launch and local network access, so post-change rendered and physical device checks remain pending. This records the initial local review; later checks and release approval are recorded below.

## Emoji picker follow-up — 29 December 2026 (local, unreleased)

The user's Mac, iPhone and iPad should all have the same tap-to-open interaction. Browsers cannot invoke Apple's native emoji palette, so Rattle offers a curated offline picker (628 entries), device-rendered emoji, eight categories, search and direct placement. The modal starts focus on Close, supports Escape and returns focus to Emoji; optional search follows the visual viewport. Photo and paste remain available. Actual local preview review: 375 × 635, 812 × 295, 744 × 1133, 1133 × 744, and 1440 × 800. Modal bounds fit each viewport, choice targets measured 47–49 × 48 CSS px, and short landscape retains an 85px scrollable grid. Searched black cat and placed its sticker; Escape returned focus; removed test sticker. Physical iPhone/iPad Safari keyboard behavior and VoiceOver remain pending.

## Player setup follow-up — 29 December 2026 (local, unreleased)

Human avatar buttons open the shared picker with the current emoji selected; computer players retain their personality icons. Defaults remain available for quick starts. A 44 × 52px dotted handle moves the entire player record; turn order follows the list, while intentional cup decorations stay attached to each player. Touch or mouse drag previews movement and commits on release; tap offers Move earlier/later and focused handles accept Up/Down. The name field remains editable and separate. At 320px a two-row layout gives names room. Verified in the local preview at 375 × 635, 812 × 295, 744 × 1133, 1133 × 744, 1440 × 800 and 320 × 568. At 375px the name field is 117px and at corrected 320px it is 158px, with no horizontal overflow. Actual browser avatar selection, mouse drag, keyboard reorder, tap-menu reorder and focus return passed. Physical touch drag and VoiceOver remain pending. Scott approved publication on 29 December 2026; see TESTING.md for final release checks.
