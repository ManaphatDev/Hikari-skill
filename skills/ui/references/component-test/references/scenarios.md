# Scenario axes

Adapted from `break/scenarios.md` by Jakub Krehel (MIT); see the plugin's NOTICE.md. The Thai, mobile and measurement columns are Hikari additions.

Each axis carries a **cue**: the property of the component that makes the axis worth running. Cue matches, the axis stays; cue fails, it goes. Add any value the component's own data makes obviously worse, such as the longest option in a real dataset.

## Content length

**Cue: the component renders text it does not author** (user input, CMS, API data, translations).

| Scenario | Catches | Measured by |
|---|---|---|
| Empty string | Collapsed boxes, floating labels over nothing, placeholder-only inputs | look |
| One word | Buttons and badges sized to the longest expected content | look |
| Typical content | The baseline | — |
| Several sentences | Wrapping, multi-line line-height, one-line assumptions | clip, escape |
| One unbreakable string (a long URL, `Donaudampfschiffahrtsgesellschaft`) | Overflow with no wrap opportunity | escape, 1.4.10 |

## Thai and mixed scripts *(Hikari)*

**Cue: the product ships Thai, or renders text from users who may write it.**

| Scenario | Sample | Catches | Measured by |
|---|---|---|---|
| Stacked marks in a fixed-height slot | `ปั๊ม ผู้ใหญ่ ญี่ปุ่น` | Clipped upper and lower marks in tight line boxes | clip, look |
| Unspaced Thai run | `การประชุมผู้ถือหุ้นสามัญประจำปีสองพันห้าร้อยหกสิบเก้า` | Thai has no spaces between words: no wrap, or a mid-word break from `break-all` | escape, 1.4.10 |
| Multi-line Thai body | 3+ lines of real copy | Line-height copied from Latin | locale-th ≥ 1.5× |
| Mixed Thai + English + digits | `ชำระ 1,290 บาท via PromptPay` | Baseline jumps, font fallback mismatch | look |
| Thai digits and Buddhist-era dates | `๑๒ ต.ค. ๒๕๖๙`, `12 ต.ค. 2569` | Date parsing and column widths | look |
| Text spacing on Thai | (automatic) | Clipping under 1.4.12 overrides | 1.4.12 |

## Content shape

**Cue: text can come from users or locales the team does not write in.**

| Scenario | Catches | Measured by |
|---|---|---|
| Emoji, alone and mixed into text | Line-height jumps, broken centering, truncation splitting a character | look, clip |
| RTL and mixed-direction text | Direction handling, punctuation on the wrong side | look |
| Tall scripts and diacritics (Vietnamese, Devanagari) | Clipped ascenders and descenders | clip |
| Numbers in aligned columns | Proportional figures wobbling | look (`tabular-nums`) |

## Quantity

**Cue: the component repeats over items** (lists, tables, grids, tag rows, avatar stacks).

| Scenario | Catches | Measured by |
|---|---|---|
| Zero items | Blank region, missing empty state (core §6) | look |
| One item | Layouts designed around plural content | look |
| Realistic count | Baseline | — |
| Ten times realistic | Missing scroll or pagination, sticky elements unsticking, slow render | look, escape |

## Container

**Cue: always.** Widths are fixed containers on the page, never a resized viewport.

| Scenario | Catches | Measured by |
|---|---|---|
| 320 px | Clipping, sideways scroll, controls escaping | escape, 1.4.10 (`--widths 320`) |
| Squeezed by a flex or grid sibling | Min-content blowout, refusing to shrink (`min-width: 0`) | escape |
| Very wide | Unbounded measure, controls pinned to opposite edges | look |

## Text size *(measured)*

**Cue: always for text.** Run automatically by `uimeasure.mjs`.

| Scenario | Standard |
|---|---|
| Text at 200 % (rem / em sizes) | WCAG 1.4.4: nothing clipped or escaping |
| Text spacing overrides | WCAG 1.4.12: line-height 1.5, letter .12em, word .16em, paragraph 2em, nothing lost |
| iOS Dynamic Type XXXL / Android font scale 2.0 | mobile: native previews, checked by eye and the platform scanner |

## State

**Cue: the component has the state, arriving as a prop.** A static component fails the cue.

| Scenario | Catches | Measured by |
|---|---|---|
| Loading | Layout shift when content arrives, spinner without an accessible name | look, axe |
| Error | Messages that overflow, color as the only signal | clip, 1.4.3 |
| Disabled | Contrast collapse (exempt from 1.4.3, but must still be recognizable), focus on disabled controls | look, 2.4.7 |

## Environment

**Cue: the project supports the mode.** Viewing modes, not page content, so the page renders nothing for them. Name them in the report for the user to toggle: OS dark mode, browser zoom 400 % (1.4.10 reflow), reduced motion, iOS Bold Text, Android high-contrast text. Re-declaring dark tokens under a class observes a different component.
