# Security Policy

## Supported versions

Security fixes are evaluated against the active BINER v1.1 source on the default branch. Historical and retired runtime features are not reactivated as part of a security fix.

## Reporting a vulnerability

Please do not publish exploit details, credentials, tokens, personal data, or a proof of concept in a public issue.

Use GitHub's private vulnerability reporting workflow from the repository **Security** tab when it is available. If private reporting is unavailable, contact the repository maintainers privately through their GitHub account before disclosing technical details publicly.

A useful report includes the affected component or route, the impact, a safe reproduction summary, and the commit or deployment version where the issue was observed. Redact all secrets and personal data.

## Handling

The maintainers should acknowledge a report, validate the issue in an isolated environment, assess impact, prepare a minimal fix and regression test, and coordinate disclosure with the reporter. Production credentials, D1 records, sessions, and Worker traffic must not be changed during investigation without separate authorization and a verified recovery plan.
