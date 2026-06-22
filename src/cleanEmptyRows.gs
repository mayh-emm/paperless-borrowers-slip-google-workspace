/**
 * Deletes excess empty rows from the active sheet while keeping one empty
 * row below the header.
 *
 * An empty row contains only null values, blank or whitespace-only strings,
 * formulas displaying an empty string, or unchecked checkboxes.
 */
function cleanEmptyRowsActiveSheet() {
  const spreadsheet = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = spreadsheet.getActiveSheet();
  const sheetName = sheet.getName();

  const headerRow = 1;
  const startRow = headerRow + 1;
  const lastRow = sheet.getLastRow();
  const lastColumn = sheet.getLastColumn();

  if (lastRow < startRow || lastColumn < 1) {
    spreadsheet.toast(
      `No data to clean in "${sheetName}".`,
      "Cleanup",
      4
    );
    return;
  }

  const data = sheet
    .getRange(startRow, 1, lastRow - headerRow, lastColumn)
    .getValues();

  const emptyRowIndices = [];

  data.forEach((row, index) => {
    if (isEmptySheetRow_(row)) {
      emptyRowIndices.push(index + startRow);
    }
  });

  if (emptyRowIndices.length <= 1) {
    spreadsheet.toast(
      `Deleted 0 empty rows in "${sheetName}".`,
      "Cleanup Complete",
      4
    );
    return;
  }

  // Keep the last empty row and delete the others from bottom to top.
  const rowsToDelete = emptyRowIndices.slice(0, -1).reverse();

  rowsToDelete.forEach(rowNumber => {
    if (rowNumber > headerRow && sheet.getLastRow() > headerRow) {
      sheet.deleteRow(rowNumber);
    }
  });

  if (sheet.getLastRow() < startRow) {
    sheet.insertRowAfter(headerRow);
  }

  spreadsheet.toast(
    `Deleted ${rowsToDelete.length} empty row(s) in "${sheetName}".`,
    "Cleanup Complete",
    5
  );
}

/**
 * Determines whether a row contains no meaningful value.
 *
 * @param {Array<*>} row
 * @return {boolean}
 */
function isEmptySheetRow_(row) {
  return row.every(cell => {
    if (cell === null) {
      return true;
    }

    if (typeof cell === "boolean") {
      return cell === false;
    }

    if (typeof cell === "string") {
      return cell.trim() === "";
    }

    // Numbers, dates, objects, and other values count as content.
    return false;
  });
}
