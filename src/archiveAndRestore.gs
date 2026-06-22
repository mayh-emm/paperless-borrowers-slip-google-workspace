/**
 * Moves checked records from "Form Responses" to
 * "Borrower's Slips Archive".
 */
function archiveSelectedRows() {
  moveSelectedRows_(
    "Form Responses",
    "Borrower's Slips Archive",
    "Archived"
  );
}

/**
 * Moves checked records from "Borrower's Slips Archive" back to
 * "Form Responses".
 */
function restoreSelectedRows() {
  moveSelectedRows_(
    "Borrower's Slips Archive",
    "Form Responses",
    "Restored"
  );
}

/**
 * Moves rows whose column-A checkbox is TRUE.
 *
 * The operation copies displayed cell values. It does not reproduce every
 * possible source-row formula, note, format, or custom data validation.
 *
 * @param {string} sourceSheetName
 * @param {string} destinationSheetName
 * @param {string} actionLabel
 */
function moveSelectedRows_(
  sourceSheetName,
  destinationSheetName,
  actionLabel
) {
  const spreadsheet = SpreadsheetApp.getActiveSpreadsheet();
  const sourceSheet = spreadsheet.getSheetByName(sourceSheetName);
  const destinationSheet = spreadsheet.getSheetByName(destinationSheetName);

  if (!sourceSheet || !destinationSheet) {
    throw new Error(
      `Required sheet missing. Source: ${sourceSheetName}; ` +
      `Destination: ${destinationSheetName}`
    );
  }

  const lastRow = sourceSheet.getLastRow();
  const lastColumn = sourceSheet.getLastColumn();

  if (lastRow < 2 || lastColumn < 1) {
    spreadsheet.toast(
      `No records available in "${sourceSheetName}".`,
      actionLabel,
      4
    );
    return;
  }

  const data = sourceSheet
    .getRange(2, 1, lastRow - 1, lastColumn)
    .getValues();

  const rowsToMove = [];
  const sourceRowsToDelete = [];

  data.forEach((row, index) => {
    if (row[0] === true) {
      const copiedRow = [...row];
      copiedRow[0] = false;

      rowsToMove.push(copiedRow);
      sourceRowsToDelete.push(index + 2);
    }
  });

  if (rowsToMove.length === 0) {
    spreadsheet.toast(
      `No checked records were found in "${sourceSheetName}".`,
      actionLabel,
      4
    );
    return;
  }

  if (destinationSheet.getMaxColumns() < lastColumn) {
    destinationSheet.insertColumnsAfter(
      destinationSheet.getMaxColumns(),
      lastColumn - destinationSheet.getMaxColumns()
    );
  }

  destinationSheet.insertRowsAfter(1, rowsToMove.length);
  destinationSheet
    .getRange(2, 1, rowsToMove.length, lastColumn)
    .setValues(rowsToMove);

  destinationSheet
    .getRange(2, 1, rowsToMove.length, 1)
    .insertCheckboxes();

  sourceRowsToDelete
    .sort((a, b) => b - a)
    .forEach(rowNumber => sourceSheet.deleteRow(rowNumber));

  spreadsheet.toast(
    `${actionLabel} ${rowsToMove.length} record(s).`,
    actionLabel,
    5
  );
}
