/**
 * Sends a one-time prefilled borrower-slip link after a valid
 * Google Sheets form submission.
 *
 * Deployment-specific values are stored in Apps Script Script Properties:
 * - FORM_BASE_URL
 * - NAME_ENTRY_ID
 * - STUDENT_NUMBER_ENTRY_ID
 * - PYS_ENTRY_ID
 *
 * Create an installable "From spreadsheet" -> "On form submit" trigger
 * for this function.
 *
 * @param {GoogleAppsScript.Events.SheetsOnFormSubmit} e Form-submit event.
 */
function onFormSubmit(e) {
  const responseSheetName = "Form Responses";
  const logSheetName = "Prefilled Links Log";

  // One-based positions in e.values, matching the linked response sheet.
  const emailCol = 2;
  const nameCol = 3;
  const studentNumberCol = 4;
  const pysCol = 5;

  if (!e || !Array.isArray(e.values)) {
    console.log("Form-submit event data was unavailable; no action was taken.");
    return;
  }

  try {
    const rowValues = e.values;
    const email = normalizeEmail_(rowValues[emailCol - 1]);
    const name = String(rowValues[nameCol - 1] || "").trim();
    const studentNumber = String(rowValues[studentNumberCol - 1] || "").trim();
    const pys = String(rowValues[pysCol - 1] || "").trim();

    if (!email || !name || !studentNumber || !pys) {
      console.log("A required form value was missing; no link was sent.");
      return;
    }

    const config = getPrefillConfig_();
    const spreadsheet = SpreadsheetApp.getActiveSpreadsheet();
    const responseSheet = spreadsheet.getSheetByName(responseSheetName);

    if (!responseSheet) {
      throw new Error(`Required sheet not found: ${responseSheetName}`);
    }

    let logSheet = spreadsheet.getSheetByName(logSheetName);
    if (!logSheet) {
      logSheet = spreadsheet.insertSheet(logSheetName);
      logSheet.appendRow(["Email Hash", "Date Sent"]);
    }

    const emailHash = sha256Hex_(email);
    const existingHashes = readExistingHashes_(logSheet);

    if (existingHashes.has(emailHash)) {
      console.log("A prefilled link was already issued for this borrower.");
      return;
    }

    const prefilledLink = buildPrefilledLink_(
      config,
      name,
      studentNumber,
      pys
    );

    const subject = "Your Permanent Pre-Filled Borrower's Slip Link";
    const body = [
      `Hello ${name},`,
      "",
      "We generated a reusable pre-filled link for your Borrower's Slip form.",
      "Use this link for future borrowing transactions. It contains your",
      "Name, Student Number, and Program-Year-Section.",
      "",
      prefilledLink,
      "",
      "Please keep this link private and do not forward it.",
      "",
      "- Computer Engineering Laboratory Office"
    ].join("\n");

    MailApp.sendEmail(email, subject, body);
    logSheet.appendRow([emailHash, new Date()]);

    console.log("A prefilled borrower-slip link was sent successfully.");
  } catch (error) {
    // Do not include submitted personal values in logs.
    console.error(`Prefilled-link workflow failed: ${error.message}`);
    throw error;
  }
}

/**
 * Reads public-deployment configuration from Script Properties.
 *
 * @return {{
 *   formBaseUrl: string,
 *   nameEntryId: string,
 *   studentNumberEntryId: string,
 *   pysEntryId: string
 * }}
 */
function getPrefillConfig_() {
  const properties = PropertiesService.getScriptProperties();

  const config = {
    formBaseUrl: properties.getProperty("FORM_BASE_URL"),
    nameEntryId: properties.getProperty("NAME_ENTRY_ID"),
    studentNumberEntryId: properties.getProperty("STUDENT_NUMBER_ENTRY_ID"),
    pysEntryId: properties.getProperty("PYS_ENTRY_ID")
  };

  const missing = Object.entries(config)
    .filter(([, value]) => !value)
    .map(([key]) => key);

  if (missing.length > 0) {
    throw new Error(
      `Missing required Script Properties: ${missing.join(", ")}`
    );
  }

  return config;
}

/**
 * Builds the Google Form prefilled URL.
 */
function buildPrefilledLink_(config, name, studentNumber, pys) {
  const separator = config.formBaseUrl.includes("?") ? "&" : "?";

  const parameters = [
    `${encodeURIComponent(config.nameEntryId)}=${encodeURIComponent(name)}`,
    `${encodeURIComponent(config.studentNumberEntryId)}=${encodeURIComponent(studentNumber)}`,
    `${encodeURIComponent(config.pysEntryId)}=${encodeURIComponent(pys)}`
  ];

  return `${config.formBaseUrl}${separator}${parameters.join("&")}`;
}

/**
 * Returns hashes already stored in the log sheet.
 */
function readExistingHashes_(logSheet) {
  if (logSheet.getLastRow() < 2) {
    return new Set();
  }

  const values = logSheet
    .getRange(2, 1, logSheet.getLastRow() - 1, 1)
    .getDisplayValues()
    .flat()
    .map(value => value.trim())
    .filter(Boolean);

  return new Set(values);
}

/**
 * Normalizes an email address before hashing and comparison.
 */
function normalizeEmail_(value) {
  return String(value || "").trim().toLowerCase();
}

/**
 * Returns a lowercase SHA-256 hexadecimal digest.
 */
function sha256Hex_(value) {
  const digest = Utilities.computeDigest(
    Utilities.DigestAlgorithm.SHA_256,
    value,
    Utilities.Charset.UTF_8
  );

  return digest
    .map(byte => {
      const unsignedByte = byte < 0 ? byte + 256 : byte;
      return unsignedByte.toString(16).padStart(2, "0");
    })
    .join("");
}
