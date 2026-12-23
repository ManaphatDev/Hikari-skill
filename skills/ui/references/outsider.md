# Outsider walkthrough (a simulation, not user research)

An AI plays someone who has never seen the product and tries its main task. It finds confusing spots early. It does not replace testing with real people.

1. Write the goal the way that person would say it, with no button or screen names. One main task, one persona in one line.
2. Use fresh eyes: a separate agent that gets only the goal, the persona and the running page, not the code, the plan or this conversation. With no sub-agent, do it yourself and say that you already knew the design.
3. Run it in a real browser (the agent's browser tool or Playwright), at phone and desktop width. Act only on what is visible on screen; do not read the source to find the way.
4. With no real browser, a scripted DOM run that reads only visible text may stand in, labelled "no real browser: layout, visibility and touch not checked". If neither works, report "outsider walkthrough: not run". Never describe a run that did not happen.
5. At each step note what the persona tried, what they expected, what happened, where they hesitated and which words they did not understand.
6. Report under the heading "Outsider walkthrough (simulated, not real users)": finished or not, then stuck points ranked blocks / slows / minor, each with the screen and a fix.
7. For decisions that matter, suggest testing with 3 to 5 real people (`references/user-testing/GUIDE.md`).
