# Setup Guide

This guide explains how to deploy the sanitized source code to a Google Sheets-bound Apps Script project without placing production identifiers in GitHub.

## 1. Create a Safe Development Copy

Before changing the live workflow:

1. Create a copy of the Google Form.
2. Create or link a separate response spreadsheet.
3. Use fictional names, student numbers, email addresses, and borrowing records.
4. Confirm that no production responses were copied into the development files.

## 2. Prepare the Spreadsheet

The default scripts expect these sheet names:

```text
Form Responses
Borrower's Slips Archive
Prefilled Links Log
```

The active and archive sheets must contain:

- A header row in row 1
- Checkboxes in column A for records that can be archived or restored
- Compatible column structures for transferred rows

The prefilled-link script currently expects the form response event values to use these positions:

| Column | Purpose |
|---:|---|
| 2 | Email address |
| 3 | Name |
| 4 | Student number |
| 5 | Program-year-section |

Update the constants in `src/generatePrefilledLinks.gs` when the development sheet uses different positions.

## 3. Add the Source Files

From the response spreadsheet:

1. Select **Extensions → Apps Script**.
2. Create or rename script files as:
   - `generatePrefilledLinks.gs`
   - `archiveAndRestore.gs`
   - `cleanEmptyRows.gs`
3. Copy the corresponding source from this repository.
4. Save the project.

## 4. Add Script Properties

Open the Apps Script project and select **Project Settings**.

Under **Script Properties**, create:

| Property | Example format |
|---|---|
| `FORM_BASE_URL` | `https://docs.google.com/forms/d/e/FORM_ID/viewform?usp=pp_url` |
| `NAME_ENTRY_ID` | `entry.000000001` |
| `STUDENT_NUMBER_ENTRY_ID` | `entry.000000002` |
| `PYS_ENTRY_ID` | `entry.000000003` |

Use the development Form's actual values in Apps Script settings. Do not save them in GitHub.

## 5. Create the Installable Trigger

In Apps Script:

1. Select **Triggers**.
2. Select **Add Trigger**.
3. Configure:
   - Function: `onFormSubmit`
   - Deployment: `Head`
   - Event source: `From spreadsheet`
   - Event type: `On form submit`
4. Save and authorize the required access.

The account that creates this trigger is the account under which the email-sending action runs.

## 6. Test the Workflow

Submit the development form using fictional data and verify:

- The form response appears in `Form Responses`.
- One email containing the prefilled link is sent.
- `Prefilled Links Log` contains an email hash and date, not a plain email or complete URL.
- A second submission using the same normalized email does not send another link.
- Selected rows archive correctly.
- Selected archive rows restore correctly.
- Cleanup retains one empty row beneath the header.

## 7. Optional: Use `clasp`

Google's `clasp` command-line tool can synchronize a local Git repository with an Apps Script project.

Typical commands are:

```bash
npm install @google/clasp -g
clasp login
clasp clone YOUR_SCRIPT_ID
clasp pull
clasp push
```

Files containing authentication credentials or project identifiers must remain ignored by Git.

This repository excludes:

```text
.clasp.json
.clasprc.json
.clasprc.json.*
```

Do not commit a local OAuth credential file.

## 8. Production Deployment

After testing:

1. Review the source for accidental development identifiers.
2. Confirm the production Sheet's column order and sheet names.
3. Set the production configuration only through Script Properties.
4. Restrict access to authorized office personnel.
5. Create the production trigger using the correct authorized account.
6. Monitor Apps Script executions for failures without copying personal data into public issue reports.

## Updating GitHub

Make source changes locally or in a sanitized development Apps Script project. Before every commit:

```bash
git status
git diff --staged
```

Review every staged file for:

- Personal data
- Production URLs
- Form entry identifiers
- Spreadsheet IDs
- Script IDs
- OAuth tokens
- Exported responses
- Screenshots
