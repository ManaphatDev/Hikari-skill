# Explore directions

Offer three visual directions and let the person pick before building.

1. Take candidates from `references/core/references/visual-directions.md` and `references/core/scripts/industry.py "<industry>"`.
2. Make three that differ in layout, type and mood. Each card: category, name, one sentence, picture.
3. Pictures, in this order:
   - the agent's own image tool, if it has one;
   - `python3 scripts/imagine.py "<prompt>" --out <file.png>` (Antigravity CLI, images only). Exit 2 means unavailable: go on to the next way;
   - a real HTML first screen for each direction. No image quota, and closest to what can be built.
4. Show the three, offer more, wait for the pick. A picture is a direction, not a spec: text, states and accessibility are still built and checked.

Keep secrets and personal data out of image prompts.
