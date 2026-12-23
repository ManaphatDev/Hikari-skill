# Third-party notices

skills/ui/references/core/references/tokens.css contains color values from Radix Colors v3.0.0 (https://github.com/radix-ui/colors), used under the MIT License:

```
MIT License

Copyright (c) 2021 Radix

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

Web rules in skills/ui/references/web/references/web-interface-rules.md are paraphrased from Vercel's Web Interface Guidelines (https://vercel.com/design/guidelines); no text is reproduced.

skills/ui/references/spec-sheet (GUIDE.md, references/drawing-kit.md, references/motion.md, examples/dialog-sheet.html, examples/card-sheet.html, motion/templates/*, motion/headless/*) is adapted from dimensional-drawing (https://github.com/enesozturk/dimensional-drawing), used under the MIT License. examples/button-sheet.html reuses its drawing kit. Changes: merged the drawing and motion skills into one ui-craft skill, added ui-craft checks and codes, a button example and scripts/sheetcheck.mjs, fixed a label overlap in the dialog example, and updated paths.

```
MIT License

Copyright (c) 2026 Enes Ozturk

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

skills/ui/references/core/references/ai-tells.md and skills/ui/references/core/references/hero-visuals.md are adapted from unslop by Damir Sokolovsky (@heydamir, https://x.com/heydamir), https://github.com/heydamir/unslop, licensed under Creative Commons Attribution 4.0 International (CC BY 4.0, https://creativecommons.org/licenses/by/4.0/). Changes: condensed `references/signs.md` and `references/visuals.md` into two references; changed the spacing fix to the ui-craft 4/8 scale and weights to 400–600; added mobile, accessibility, reduced-motion and Thai lines (marked "ui-craft"); toned the stat-card and chart rules to defer to the dataviz skill; the polish change-level gate (heavy / light / none) and the template swap test in fix follow unslop's process. No warranties are given; see the license.

skills/ui/references/component-test (GUIDE.md, references/switcher.md, references/scenarios.md), skills/ui/references/examples-research/GUIDE.md (explain-a-site mode, from explain-interface) and skills/ui/references/review/references/change-review.md, scope-resolution.md and removed-signals.md are adapted from skills by Jakub Krehel (https://github.com/jakubkrehel/skills): state-machine, break, interface-review and explain-interface, used under the MIT License. Changes: state-machine and break merged into one skill with two modes, interface-review folded into review; ui-craft rule owners, severity and report formats; Thai, mobile and native-preview scenarios; measured results through review/scripts/uimeasure.mjs; review/scripts/scan_diff.py (new) for the base-vs-head scan. switcher.md, scope-resolution.md and removed-signals.md keep most of the original text.

```
MIT License

Copyright (c) 2026 Jakub Krehel

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

The levels table, the repeatable 0-100 score and the impact tags in skills/ui follow ideas from educlopez/ui-craft (https://github.com/educlopez/ui-craft, MIT, Copyright (c) 2026 Eduardo Calvo). No text or code was copied.
