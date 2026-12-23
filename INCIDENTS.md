# Incidents

## 1. Late night leads missing from the summary

How I found it: I read server/lib/digest.js and saw that the start of the day had no time zone but the end had +05:30. The test sets TZ to UTC and fails.

Cause: The README says the server clock is in IST because it runs in Mumbai. AWS Lambda uses UTC in every region by default. So "midnight" meant 05:30 IST, and leads between 00:00 and 05:30 IST were left out.

Fix: Added +05:30 to the start time. The README line about the server clock is wrong and should be corrected.

## 2. Leads today counter drops to zero

How I found it: The problem only happens on the live site, so I compared it with the production notes in the README. The counter was a variable in app.js.

Cause: Lambda runs several copies of the API and shuts idle ones down. Each copy had its own counter, and a new copy started at 0. A laptop runs only one copy.

Fix: /api/stats now counts today's leads (IST) from the database.

## 3. Leads list is slow

How I found it: I read the GET /api/leads route and counted the queries.

Cause: After loading the leads, it ran one query per lead for the owner name and one for the note count. With 400 leads that is several hundred queries. At 10 ms each it takes several seconds.

Fix: Replaced them with one query using LEFT JOIN and GROUP BY.

## 4. Sales manager can see Accounts leads

How I found it: I checked server/lib/access.js against the rules written in its own comment, then checked every route that reads a lead.

Cause: Managers got the same filter as admins (everything). Also, opening a lead or adding a note by id did not check access at all.

Fix: Managers are now filtered by team. Both id routes use the same rule and return 404 for leads the user cannot see.

## 5. Notes are empty after the migration

How I found it: The app reads notes.content, so I read the migration that added that column.

Cause: 003_notes_content.sql updates rows WHERE content IS NOT NULL. The column was new, so every row was NULL and nothing was copied. The old text is still safe in body.

Fix: Added migration 004 to copy body into content where it is empty. I did not edit 003 because it has already run in production. The seed script also only filled body, so I updated it.

## 6. Duplicate leads and thank-you emails

How I found it: The README says mobile users often tap Send twice. The form already sends a submission_id, but the server never checked it.

Cause: Every request sent an email and inserted a new row. A check-then-insert would not be enough either, because two requests can run at the same time on different copies.

Fix: Added a unique index on submission_id (migration 005). The server saves the lead first and sends the email only if a new row was created. If the email fails, the lead is kept and the error is logged, with no automatic retry.

## Other things I noticed, not changed

- The app trusts the x-user-id header, so anyone can act as any user. It needs a real login.
- POST /api/internal/digest has no authentication and returns lead names and emails. The scheduler and the API should share a secret.
- npm test failed on Node 22 before any change, because of `node --test test/`. I changed it to `node --test test/*.test.js`.
