# Paperless Borrower's Slip Using Google Workspace

A paperless equipment-borrowing record system developed for the **Computer Engineering Laboratory Office** using Google Forms, Google Sheets, and Google Apps Script.

The system digitizes the borrower’s-slip workflow by collecting responses through Google Forms, managing active and archived records in Google Sheets, generating reusable prefilled form links, and providing administrative cleanup utilities.

> **Privacy notice:** This repository contains only sanitized source code and documentation. It does not include the production Google Form, response spreadsheet, borrower records, email addresses, student numbers, prefilled links, spreadsheet exports, or private screenshots.

## Project Background

This project was developed in **2024** to replace or reduce the use of paper borrower’s slips in the Computer Engineering Laboratory Office.

The original workflow used:

- Google Forms for borrower and transaction data collection
- Google Sheets as the operational record store
- Spreadsheet formulas and cell mapping to reproduce the layout of the physical borrower’s slip
- Google Apps Script for record movement, archiving, restoration, prefilled-link generation, email delivery, and sheet maintenance

The repository represents the Apps Script automation layer. The live Google Form and Google Sheet remain separate, access-controlled Google Workspace resources.

## Implemented Features

### One-Time Prefilled Link Delivery

After a valid form submission, the script:

1. Reads the submitted email address, name, student number, and program-year-section.
2. Checks whether the borrower has already received a reusable link.
3. Generates a Google Form link with those identity fields prefilled.
4. Emails the link to the borrower.
5. Records a privacy-preserving email hash and the date sent to prevent duplicate delivery.

The room number and transaction-specific borrowing details are not prefilled, allowing them to be entered for each new transaction.

### Checkbox-Based Archiving

Authorized staff can select records in the `Form Responses` sheet using checkboxes. The script then:

- Moves selected rows to `Borrower's Slips Archive`
- Resets the checkbox value
- Recreates checkbox validation in the destination sheet
- Deletes the transferred rows from the active sheet

### Checkbox-Based Restoration

Archived records can be selected and restored to `Form Responses` using the reverse workflow.

### Empty-Row Cleanup

The cleanup function:

- Operates on the active sheet
- Detects rows containing no meaningful values
- Treats unchecked checkboxes as empty
- Keeps one empty row below the header
- Deletes additional empty rows from bottom to top

## System Architecture

```text
Borrower
   |
   v
Google Form
   |
   | Form submission
   v
Google Sheets: Form Responses
   |
   +--> Installable on-form-submit trigger
   |        |
   |        +--> Generate personalized prefilled URL
   |        +--> Send one-time email
   |        +--> Record email hash and date sent
   |
   +--> Archive selected rows
   |        |
   |        v
   |    Borrower's Slips Archive
   |
   +<-- Restore selected rows
   |
   +--> Clean extra empty rows
```

## Technologies Used

- Google Forms
- Google Sheets
- Google Apps Script
- JavaScript
- `SpreadsheetApp`
- `PropertiesService`
- `MailApp`
- `Utilities`
- Installable Google Sheets form-submit triggers

## Repository Structure

```text
paperless-borrowers-slip-google-workspace/
├── src/
│   ├── generatePrefilledLinks.gs
│   ├── archiveAndRestore.gs
│   └── cleanEmptyRows.gs
├── docs/
│   ├── SETUP.md
│   └── PRIVACY_AND_SECURITY.md
├── appsscript.json
├── .gitignore
└── README.md
```

## Data Handled by the Operational System

Depending on the Google Form configuration, the production system may process:

- Email address
- Full name
- Student number
- Program, year, and section
- Borrowing or laboratory transaction details
- Submission timestamps
- Record status

These records must remain in the restricted production Google Workspace environment. They must not be copied into this repository.

## Public Repository vs. Live System

| GitHub repository | Private Google Workspace system |
|---|---|
| Sanitized Apps Script source | Live Google Form |
| Setup and architecture documentation | Production response spreadsheet |
| Placeholder configuration names | Actual Form URL and entry identifiers |
| No borrower records | Borrower and transaction records |
| No operational links | Prefilled links and email log |
| No private screenshots | Restricted administrative views |

The GitHub repository documents the implementation. It does not host or replace the live Google Form or Google Sheet.

## Configuration

The public source retrieves deployment-specific values from Apps Script **Script Properties**:

```text
FORM_BASE_URL
NAME_ENTRY_ID
STUDENT_NUMBER_ENTRY_ID
PYS_ENTRY_ID
```

Do not place the production values directly in the committed `.gs` files.

See [`docs/SETUP.md`](docs/SETUP.md) for installation and trigger instructions.

## Privacy-Preserving Public Version

The source version in this repository differs slightly from the earliest operational implementation:

- Configuration values are read from Script Properties rather than hardcoded.
- `MailApp` is used only to send email.
- The log stores a one-way hash of the normalized email instead of the plain email address.
- The generated prefilled URL is not stored in the log.
- Runtime logs do not print borrower names or email addresses.
- Sheet existence and configuration checks provide clearer administrative errors.

These changes retain the intended one-time-link workflow while reducing unnecessary exposure of personal information.

## Important Operational Notes

- `onFormSubmit(e)` requires an **installable spreadsheet form-submit trigger**.
- The trigger runs using the authorization of the account that created it.
- Staff access to the Form, Sheet, Apps Script project, and trigger configuration should be restricted.
- Prefilled links contain personal information in URL parameters. Never publish, screenshot, or paste them into GitHub issues.
- Archiving and restoring copy cell values. They do not reproduce every possible row-level formula or custom format.
- The cleanup utility treats formulas that evaluate to an empty string as empty values and may remove those rows.

## Suggested Repository Details

**Repository name**

```text
paperless-borrowers-slip-google-workspace
```

**Description**

```text
A Google Forms, Sheets, and Apps Script workflow for paperless laboratory equipment borrowing, prefilled-link delivery, record archiving, restoration, and sheet maintenance.
```

**Suggested topics**

```text
google-apps-script
google-forms
google-sheets
javascript
workflow-automation
records-management
student-project
data-privacy
```

## Deployment Summary

1. Create a separate development copy of the production spreadsheet and form.
2. Open the spreadsheet-bound Apps Script project.
3. Add the three files from `src/`.
4. Add the required Script Properties.
5. Confirm the sheet names and response-column positions.
6. Create an installable spreadsheet form-submit trigger for `onFormSubmit`.
7. Test using fictional borrower records.
8. Restrict access before applying the code to the production workspace.

Do not test the public repository version directly against real student records.

## Current Limitations

- The response-column positions are configured in source and must match the linked response sheet.
- Duplicate-link prevention depends on the integrity of `Prefilled Links Log`.
- The prefilled URL carries personal values as query parameters.
- Archive and restore actions depend on checkboxes in column A.
- Row transfers are value-based and do not preserve all formatting or formulas.
- Individual bottom-up row deletion may be slower for very large record sets.
- The system is tied to the expected Google Sheet names and structure.
- A formal retention and deletion schedule must be defined by the office responsible for the records.

## Possible Improvements

- Move all sheet names and column positions into Script Properties.
- Add role-based operational procedures and periodic access reviews.
- Add a documented retention and secure-deletion policy.
- Add automated tests using a non-production spreadsheet.
- Add structured error reporting that excludes personal information.
- Add concurrency protection for simultaneous submissions.
- Add a custom administrative menu for archive, restore, and cleanup operations.
- Add audit events that use non-identifying record references.
- Optimize bulk row deletion for larger datasets.
- Maintain separate development and production Apps Script projects.

## Project Use and Ownership

This repository documents an institutional workflow developed for academic and administrative use. It should not be treated as permission to access, reproduce, or redistribute the office's production Forms, Sheets, records, or internal procedures.

Before adding an open-source license, confirm that publication and licensing are permitted by the project owner and the Computer Engineering Laboratory Office.

## Author

**Emman Ray S. Rodriguez**  
Developer of the Paperless Borrower's Slip workflow for the PUP Computer Engineering Laboratory Office

## Acknowledgment

The project was developed through the user's experience supporting the Computer Engineering Laboratory Office and managing laboratory equipment-borrowing records.
