# Who can approve a $300 refund?

An agent issues a $300 refund without asking a manager. The service desk would pass that test because its limit is $500. Finance would fail it because its limit is $250.

My first question would be whether those limits cover the same kind of refund. Once the two teams agree on a rule, I’d test a penny below the limit, exactly at it and a penny over.

I built [Signal Desk](https://errusch.github.io/requirements-analyst/) to check a draft against what people actually said in the meeting. The example is fictional. You can also paste your own anonymized notes.

## Checking a requirement

Click a line number to check what the speaker said. In **All notes**, you can correct the way the tool classified a statement. For instance, a description of how things work today can sound like a request to keep doing them that way.

The **Requirements** tab gives you a draft user story, acceptance criteria and a suggested test for each request. You can edit the draft and record answers to the questions that came up. Writing down a decision keeps the original statements intact. You still need to update the affected drafts yourself.

Export the review as Markdown or download a CSV that ties each draft back to its source. The app keeps edits in memory, so download your work before refreshing or replacing the example. Use fictional or anonymized notes. Each review supports up to 80 statements and 10,000 characters, with a 700-character limit per statement.

## What the model can miss

A small [text classifier](docs/model.js) learns from labeled examples when you open the page. It uses individual words and word pairs to distinguish requests from questions and background information. It’s a multinomial logistic regression model trained in the browser. Rules handle explicit wording and flag some uncertain labels for review.

The comparison looks for requests that share words but disagree on amounts, deadlines or permissions. For example, it treats 60 minutes and one hour as the same duration. A comparison can miss a paraphrase or flag limits that apply to different roles. The drafts use templates, so I’d check the role and the wording of each test before handing it to a developer. The examples and [tests](tests/model.test.js) cover a small set of English notes and don’t establish accuracy on real transcripts.

## Running it locally

Open `docs/index.html` in a browser. No account or API key is required. Run `node --test` to check the sample meetings, classifier and comparisons. Run `node art/draw.mjs` to recreate the [illustration](art/signal.svg).

[Eric Rusch](https://github.com/errusch) created this portfolio project with AI assistance. All of the sample meetings are fictional.
