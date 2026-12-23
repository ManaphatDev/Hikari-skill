---
version: alpha
name: Booking Design System
description: Calm booking for Thai spas
colors:
  primary: "#0D74CE"
  neutral: "#FCFCFD"
  on-primary: "#FFFFFF"
typography:
  body-md:
    fontFamily: IBM Plex Sans Thai
    fontSize: 16px
    fontWeight: 400
    lineHeight: 1.6
spacing:
  xs: 4px
  sm: 8px
  md: 16px
  lg: 24px
rounded:
  sm: 6px
  md: 10px
---

## Overview
Owner: Ploy · Last reviewed: 2026-11-01. Personality, audience, the feeling the UI should give; the visual direction chosen and why.

## Colors
Role of each color, with measured contrast: on-primary (#FFFFFF) on primary (#0D74CE) = 4.77:1, measured with uicolor.py.

## Typography
Families and why; Thai: body line-height 1.5–1.7, no letter-spacing.

## Layout
Grid or margins, the 4/8 spacing scale, breakpoints.

## Elevation & Depth
## Shapes
## Components
Buttons, inputs, lists... states: hover, focus-visible, pressed, disabled, loading.

## Do's and Don'ts
- Do keep text contrast ≥ 4.5:1 and focus visible on every control.
- Do size touch targets ≥ 44 pt (iOS) / 48 dp (Android).
- Don't use colors, sizes or radii that are not tokens here.
- Don't put letter-spacing on Thai text.
