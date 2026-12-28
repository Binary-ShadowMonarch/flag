# Nepal

## Sources

- **Constitution of Nepal, Schedule-1** — secondary transcription, <https://nepallaws.com/Laws/constitution-of-nepal-2072/schedule-1-relating-to-clause-2-of-article-8-national-flag-of-nepal/>. Note: transcription of the legal text.
- **Nepal Law Commission** — primary citation, <https://lawcommission.gov.np/en/archives/821/>. Note: link already used in the app; not opened during this check.

The flag geometry and the 24 construction steps already in the app are retained. `flag-data/flags/nepal.json` is used as a golden check against the rendered final flag and `reference-nepal.svg`; it does not replace the step script.

## Ambiguities (from `flag-data/flags/nepal.json`)

- Rotation of the eight moon rays is an interpretation.
- Unit here is AB = 1, not hoist height = 1.
- Steps already exist in the app (flags/nepal/steps.ts); use this file as a golden check only.

The app's ratio is derived from the constructed border as 1 : 1.2190103 because the data file gives only the note “derived by construction”.
