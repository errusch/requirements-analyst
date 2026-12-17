# Does a $250 refund need a manager’s approval?

The service desk says agents need approval for refunds **over $250**. Finance says **$250 or more**. Both teams would give you the same answer at $249.99 and $250.01. A test at exactly $250 catches the disagreement.

[Try the refund in Signal Desk](https://errusch.github.io/requirements-analyst/)

I’d ask the two teams whether they’re talking about the same type of refund. If they are, who owns the rule? When does it take effect? Those answers change what I’d give a developer and what I’d ask the service desk to test.

## Working through a meeting

The notes are fictional. Select a highlighted sentence to see where the two accounts differ. Choose an amount in the table or enter your own. The table shows what each statement would require on its own. A rule that doesn’t cover a transaction tells you nothing about other approvals that might apply.

<a id="who-can-approve-a-300-refund"></a>

**Refund limits** covers a different case. An agent issues a $300 refund without asking a manager. The service desk would pass that test because its limit is $500. Finance would fail it because its limit is $250.

Select a line number to check the source. Under **All notes**, you can correct a label if someone described the current process and the tool treated it as a request. Under **Requirements**, you can edit each draft, its acceptance criteria and the suggested test.

A comment alone leaves a comparison open. Record the decision, owner and effective date, then confirm the owner agreed. Changing any of those fields reopens the comparison. You still need to revise the affected drafts yourself. The original notes stay intact.

Download the review as Markdown or export a CSV that ties each draft to its source. Both include the decision record and the sample transactions for supported comparisons. The app keeps your edits in memory. Export before refreshing or switching examples. Use fictional or anonymized notes only. Each review supports up to 80 statements and 10,000 characters, with a limit of 700 characters per statement.

## What the model can miss

A [text classifier](docs/model.js) trains in the browser on fictional statements. It uses individual words and word pairs in a multinomial logistic regression model. Rules handle explicit requests and flag some uncertain labels for review. Templates turn requests into draft requirements.

The comparison looks for shared words and differences in limits, deadlines or permissions. It treats 60 minutes and one hour as the same duration. It compares common dollar expressions in cents and provisionally includes both ends of a range like “from $20 to $250.” Check the endpoints with the owner.

A paraphrase can slip through. Two roles may legitimately have different limits. A longer statement with several conditions may need to be split up. The [tests](tests/model.test.js) cover a small set of English notes. They don’t establish accuracy on real meetings.

[How I’d test whether an AI agent would improve the review](pilot.md)

## Running it locally

Open `docs/index.html` in a browser. No account or API key is required. Run `node --test` to check the sample meetings, classifier and comparisons. Run `node art/draw.mjs` to recreate the [original illustration](art/signal.svg).

[Eric Rusch](https://github.com/errusch) created this portfolio project with AI assistance. All of the sample meetings are fictional.
