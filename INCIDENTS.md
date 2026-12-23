# Incidents

## 1. Late night leads missing from the summary

How I found it: I read server/lib/digest.js and saw that the start of the day had no time zone but the end had +05:30. The test sets TZ to UTC and fails.

Cause: The README says the server clock is in IST because it runs in Mumbai. AWS Lambda uses UTC in every region by default. So "midnight" meant 05:30 IST, and leads between 00:00 and 05:30 IST were left out.

Fix: Added +05:30 to the start time. The README line about the server clock is wrong and should be corrected.
