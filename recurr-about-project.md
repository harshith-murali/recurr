## Inspiration

We started with a simple problem: recurring payments are easy to lose track of when evidence is spread across bank transactions, payment mandates, emails, and app usage. A price increase or a subscription someone rarely uses can go unnoticed, and figuring out how to stop future payments can be confusing.

We wanted to help people see not only what was flagged, but also the evidence behind it and what they can do next.

## What it does

Recurr brings together payment records, user-authorized email evidence, mandates, and app usage to help identify recurring payments and flag charges for review. Email can provide receipts, renewal notices, and price-change messages. Those signals can be matched with payment records to explain why a charge was flagged.

With the user’s permission, the Android companion also reports screen-time summaries for known paid apps: when an app was last opened and how many minutes it was used in the past 30 days. If recurring charges continue while recent app use is very low or absent, Recurr can flag the payment as **potentially unused**. Screen time is supporting evidence for review; it does not prove that a subscription should be cancelled.

The dashboard includes All payments, Issues, Cancel paths, Annual, and Evidence graph views. It also supports simulated autopay and what-if scenarios. The prototype uses synthetic records for its demo, and its cancellation guidance does not cancel payments.

## How we built it

We built the web dashboard with Next.js, React, and TypeScript. Neo4j and Cypher connect payments with merchants, mandates, notices, and usage records so a finding can be explored alongside its evidence.

The project also includes a read-only Gmail connection for payment-related messages and an Android companion that can send bank SMS and app-usage summaries with the user’s permission. The dashboard prototype can run on synthetic CSV data, so it can be demonstrated without connecting real accounts.

## Challenges we ran into

Each data source tells only part of the story. An email receipt may show that a purchase or renewal was announced, but it does not by itself confirm that a bank debit settled. App usage can suggest that a paid service is rarely used, but it cannot establish the user’s intent. We had to treat these as signals to review and connect them carefully to payment evidence.

We also had to account for the fact that stopping an automatic payment does not necessarily end the underlying bill, loan, or insurance obligation. Recurr provides guidance and records a user’s report; it does not perform cancellations.

## Accomplishments that we're proud of

We’re proud that Recurr connects a flagged payment to the records that help explain it, rather than showing an unexplained warning. The evidence graph, payment details, and what-if flow make it possible to inspect why a charge needs attention.

We also brought email, payment, and app-usage evidence into the same product story, while keeping the demo usable with synthetic data.

## What we learned

We learned that recurring-payment insights are more useful when people can inspect the evidence behind them. We also learned to keep different signals in context: an email can indicate a renewal, a bank record can confirm a debit, and screen time can help show whether an app appears to be used. Each signal has limits, so the product should make uncertainty clear.

## What's next for Recurr

Our next step is to make payment detection more complete and easier to correct. We plan to link an SMS and a bank-statement entry when they refer to the same debit, so it’s counted only once. When a merchant name is unknown or a match is uncertain, Recurr should show that uncertainty and let the user supply or confirm a name. We’ll expand the hand-curated merchant dictionary to cover more payment descriptions.

We also want to catch more situations that can be missed by simple recurring-charge checks: gradual price increases, introductory prices ending, failed debits followed by retries, overlapping subscriptions, and charges that continue after someone reports a payment stopped. Renewal dates and an upcoming-debits calendar would help people review what’s due before the next charge. The repository tracks these as future improvements in its [feature backlog](https://github.com/AdithyaPatil-1609/paytrace/blob/main/data/raw/future-features.csv).

For follow-up, we plan to add a watch period after a reported cancellation, checkable guidance, and a copyable complaint message for cases where charges continue. Recurr will keep the user in control: it provides evidence and guidance, but does not revoke a live bank mandate.
