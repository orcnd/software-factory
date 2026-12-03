# Verification

Read this before you write or change a test, a verify step or a checklist row. Writing code is cheap now; knowing it
is correct is the work.

## One command

`verify/run` is the one command that says whether the product works. It prints nothing when everything passes and a
short, specific line for each failure. Seconds, not minutes, for the core loop; the slow WordPress flows run after it
and before a release.

- The same result every time: fixed seeds, fixed dates, no live network, its own data. A test that sometimes fails
  is moved out of `verify/run` the day it is seen, then fixed or deleted. Retrying is not a fix.
- Write the check before the code. Say what done means as something `verify/run` or one checklist command can show.

## Three kinds of checks

| Kind | States | Use it for |
|---|---|---|
| A user flow on a running WordPress | what should happen | the two or three things a site owner does with the plugin |
| A property | what must never happen, for any input | pure functions: parsing, sorting, formatting, pricing |
| A comparison with the old behaviour | new result equals old result | a rewrite, a cache, a faster path |

A property is one sentence first ("sorting keeps the number of rows and their content"), then many generated inputs.
Keep each input that broke it as a fixed test. For a comparison, normalise what does not matter (order, whitespace)
and keep a list of approved differences with the reason for each.

## What an agent may not do to get a pass

- Delete, skip or weaken a test.
- Add, remove or reword a checklist row in the change that closes it.
- Call a step done on a successful edit alone. Done is the output of the check.

The factory desk compares tests and checklist rows after each agent turn and reports these to the owner.

## A rule comes from a failure

When something goes wrong, fix it in this order: the code or its structure, then a test or a hook that refuses it,
and only last a sentence in a rules file. A sentence added to these files names the failure it came from. A rule the
agent can find by reading the code does not belong here.
