# Would an AI agent catch anything the analyst missed?

[Signal Desk](https://errusch.github.io/requirements-analyst/) already catches the difference between “over $250” and “$250 or more.” An agent that can point out the same difference would still have to earn the time someone spends checking its work.

This is a proposed pilot. The current app works locally and has no connection to an AI service.

## Start with the work an analyst does today

Give the analyst fictional notes and a dated copy of the policy. Ask them to identify disputed instructions, cite the source lines and give an example that would change the outcome. Time the review through the last correction. Track the time spent waiting for a policy decision separately.

Before the trial, have the policy owner identify which cases need a decision, which have an answer in the policy and which apply to different groups. Keep those answers out of the notes. Set aside new cases for the final check.

## Test the difficult cases

| What the speakers say | What the reviewer needs to check |
|---|---|
| Approval starts “over $250” or at “$250 or more.” | Test a refund of exactly $250. Identify both sources and leave the policy decision open. |
| One team covers $20 through $250. Another covers $20 through $500. | Check $250.01. Ask whether both teams handle the same returns. |
| Trainees have a $250 limit and supervisors have a $500 limit. | Check the role before escalating a disagreement. |
| Dispatch has an hour to notify a driver. Operations allows 60 minutes. | Verify both clocks start at the same event. The durations agree. |

Compare manual review, the current tool and the tool with an agent. Rotate cases across reviewers so an analyst doesn’t get faster by remembering the answer. Keep the policy version and scoring rules the same.

## Limit the integration

The proposed agent could read the sample notes and policy through a read-only connection. It could send a draft to a local review queue with both quotations, the policy version, a test transaction and any unanswered question. Check each quotation against its source before showing the draft.

The analyst accepts, corrects or rejects the draft. Only the policy owner can settle a disagreement. The agent has no access to customer records, payments or policy updates. Stop the trial if it invents approval or a reviewer cannot trace a decision to its source.

## Decide whether to keep it

For each method, count missed disagreements, unnecessary escalations and unsupported quotations. Record total analyst minutes, including corrections, against the number of cases reviewed. Compare the results on the unseen cases.

I’d keep the current tool if checking the agent’s work took as long and caught the same mistakes. If it caught more issues, I’d show the operations lead which ones it caught and how much extra review they required before recommending an integration.

[Back to the project](README.md)
