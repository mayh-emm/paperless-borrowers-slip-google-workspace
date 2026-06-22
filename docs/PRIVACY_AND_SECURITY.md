# Privacy and Security Guidelines

The operational system may contain educational and personally identifiable information. The GitHub repository must contain source code and documentation only.

## Never Commit

Do not commit any of the following:

- Google Form response exports
- Spreadsheet downloads
- Borrower names
- Student numbers
- Email addresses
- Program-year-section records tied to an individual
- Borrowed-item or transaction records tied to an individual
- Prefilled URLs
- Production Form URLs
- Form entry identifiers
- Spreadsheet IDs
- Apps Script project IDs
- `.clasp.json`
- `.clasprc.json` or OAuth refresh tokens
- Trigger screenshots containing account information
- Apps Script execution logs containing personal values
- Screenshots of production sheets or forms
- Backup files containing real records

## Access Controls

Keep the live Google Form, response spreadsheet, archive sheet, and Apps Script project restricted to authorized personnel.

Review:

- Owners
- Editors
- Viewers
- Shared folders
- Link-sharing settings
- Apps Script trigger owners
- Accounts with permission to send operational email

Avoid placing the live spreadsheet inside a broadly shared folder.

## Data Minimization

Only process information necessary for the borrowing workflow.

The public script:

- Uses an email hash for duplicate-link checks
- Does not store the generated prefilled link
- Avoids writing borrower identifiers to runtime logs
- Keeps deployment configuration outside committed source code

A hash reduces exposure but does not replace access control, retention limits, or secure handling.

## Prefilled Link Risk

A prefilled Google Form URL contains the prefilled values in its query string. Anyone who obtains the complete URL may be able to read those values.

Therefore:

- Send the URL only to the intended borrower.
- Do not place it in GitHub.
- Do not include it in public documentation.
- Do not store it in public logs.
- Do not use real prefilled links in screenshots.
- Advise borrowers not to forward the link.

## Screenshots and Demonstrations

Use a separate demonstration Form and Sheet with fictional records.

Before publishing an image, inspect:

- Browser address bar
- Account avatar and email
- Form and spreadsheet URLs
- Sheet tabs
- Names and student numbers
- Email addresses
- Timestamps
- Borrowed-item details
- Comments and notes
- Hidden rows or columns
- Formula bar

Cropping or blurring is less reliable than creating the screenshot from a fictional development environment.

## Retention and Deletion

The responsible office should document:

- Purpose of collection
- Authorized users
- Retention period
- Archive period
- Conditions for restoration
- Secure deletion procedure
- Handling of accidental disclosures
- Process for access correction or record review, when applicable

The GitHub repository must not define an institutional retention period without formal office approval.

## Accidental GitHub Exposure

If sensitive information is committed:

1. Stop sharing the repository if necessary.
2. Revoke or replace any exposed credentials or tokens.
3. Remove the material from Git history, not only from the latest file version.
4. Review forks, clones, pull requests, Actions logs, releases, and cached artifacts.
5. Document the incident through the institution's approved process.
6. Add preventive `.gitignore` rules and repository checks.

Deleting a file in a later commit does not remove it from earlier Git history.
