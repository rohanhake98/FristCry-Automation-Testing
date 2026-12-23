const fs = require('fs');
const path = require('path');
const ExcelJS = require('exceljs');

const TEST_DATA_DIR = path.resolve(process.cwd(), 'BDD', 'TestData');

/**
 * Resolve a test data file path from project root, BDD/TestData, or story subfolders under BDD/TestData.
 * @param {string} filePath
 * @returns {string}
 */
function resolveDataFilePath(filePath) {
  const candidates = path.isAbsolute(filePath)
    ? [filePath]
    : [path.resolve(process.cwd(), filePath), path.resolve(TEST_DATA_DIR, filePath)];

  if (!path.isAbsolute(filePath) && fs.existsSync(TEST_DATA_DIR)) {
    for (const entry of fs.readdirSync(TEST_DATA_DIR, { withFileTypes: true })) {
      if (entry.isDirectory()) {
        candidates.push(path.join(TEST_DATA_DIR, entry.name, filePath));
      }
    }
  }

  const match = candidates.find((candidate) => fs.existsSync(candidate));
  if (!match) {
    throw new Error(`Test data file not found: "${filePath}" (checked: ${candidates.join(', ')})`);
  }
  return match;
}

/**
 * Extract normalized string text from an ExcelJS cell (handles primitives, rich text, formulas, hyperlinks).
 * @param {import('exceljs').Cell | null | undefined} cell
 * @returns {string}
 */
function extractCellText(cell) {
  if (!cell || cell.value === null || cell.value === undefined) {
    return '';
  }
  const val = cell.value;
  if (typeof val === 'object') {
    if (Array.isArray(val.richText)) {
      return val.richText.map((part) => part.text || '').join('').trim();
    }
    if ('result' in val && val.result !== undefined && val.result !== null) {
      return String(val.result).trim();
    }
    if ('text' in val && val.text !== undefined && val.text !== null) {
      return String(val.text).trim();
    }
    if (val instanceof Date) {
      return val.toISOString();
    }
  }
  return String(val).trim();
}

/**
 * Extract normalized lowercase header names from row 1 of a worksheet.
 * @param {import('exceljs').Worksheet} worksheet
 * @returns {string[]}
 */
function getWorksheetHeaders(worksheet) {
  const headers = [];
  const headerRow = worksheet.getRow(1);
  headerRow.eachCell({ includeEmpty: true }, (cell, colNumber) => {
    headers[colNumber] = extractCellText(cell).toLowerCase();
  });
  return headers;
}

/**
 * Map a single worksheet row into an object keyed by column headers.
 * @param {import('exceljs').Row} row
 * @param {string[]} headers
 * @returns {Record<string, string>}
 */
function mapRowByHeaders(row, headers) {
  const record = {};
  headers.forEach((header, colNumber) => {
    if (header) {
      record[header] = extractCellText(row.getCell(colNumber));
    }
  });
  return record;
}

/**
 * Load an Excel workbook from disk.
 * @param {string} filePath
 * @returns {Promise<{ fullPath: string, workbook: import('exceljs').Workbook }>}
 */
async function loadWorkbook(filePath) {
  const fullPath = resolveDataFilePath(filePath);
  const workbook = new ExcelJS.Workbook();
  await workbook.xlsx.readFile(fullPath);
  return { fullPath, workbook };
}

/**
 * Get a worksheet by name (or the first worksheet if omitted) with a descriptive error if missing.
 * @param {import('exceljs').Workbook} workbook
 * @param {string} [sheetName]
 * @param {string} [sourceLabel]
 * @returns {import('exceljs').Worksheet}
 */
function getRequiredWorksheet(workbook, sheetName, sourceLabel = 'workbook') {
  const worksheet = sheetName ? workbook.getWorksheet(sheetName) : workbook.worksheets[0];
  if (!worksheet) {
    const available = workbook.worksheets.map((ws) => ws.name).join(', ');
    throw new Error(
      `Worksheet "${sheetName}" not found in ${sourceLabel}. Available sheets: [${available}]`
    );
  }
  return worksheet;
}

/**
 * Read and parse a JSON file relative to the project root.
 * @param {string} relativePath
 * @returns {any}
 */
function readJsonFile(relativePath) {
  const fullPath = resolveDataFilePath(relativePath);
  return JSON.parse(fs.readFileSync(fullPath, 'utf-8'));
}

/**
 * Split a single CSV line respecting double-quoted fields containing commas.
 * @param {string} line
 * @returns {string[]}
 */
function parseCsvLine(line) {
  const cells = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === ',' && !inQuotes) {
      cells.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }
  cells.push(current.trim());
  return cells;
}

/**
 * Read a CSV file relative to the project root and return trimmed non-empty lines.
 * @param {string} relativePath
 * @returns {{ headers: string[], rows: string[][] }}
 */
function readCsvRows(relativePath) {
  const fullPath = resolveDataFilePath(relativePath);
  const lines = fs
    .readFileSync(fullPath, 'utf-8')
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  if (lines.length === 0) {
    return { headers: [], rows: [] };
  }

  const [headerLine, ...dataLines] = lines;
  return {
    headers: parseCsvLine(headerLine),
    rows: dataLines.map((line) => parseCsvLine(line)),
  };
}

/**
 * Read all data rows from an Excel worksheet mapped by row-1 headers.
 * @param {string} filePath
 * @param {string} [sheetName]
 * @returns {Promise<{ sheetName: string, headers: string[], rows: Record<string, string>[] }>}
 */
async function readExcelRows(filePath, sheetName) {
  const { workbook } = await loadWorkbook(filePath);
  const worksheet = getRequiredWorksheet(workbook, sheetName, filePath);
  const headers = getWorksheetHeaders(worksheet);
  const rows = [];

  for (let rowIndex = 2; rowIndex <= worksheet.rowCount; rowIndex++) {
    const row = worksheet.getRow(rowIndex);
    const record = mapRowByHeaders(row, headers);
    const hasContent = Object.values(record).some((val) => val !== '');
    if (hasContent) {
      rows.push(record);
    }
  }

  return {
    sheetName: worksheet.name,
    headers: headers.filter(Boolean),
    rows,
  };
}

/**
 * Read a single dynamic Excel cell reference along with its row metadata.
 * @param {import('exceljs').Workbook} workbook
 * @param {{ excelFile: string, sheetName: string, cellRef: string }} target
 * @returns {{ excelFile: string, sheetName: string, cellRef: string, value: string, expectResults: string, run: string, rowData: Record<string, string> }}
 */
function readCellFromWorkbook(workbook, { excelFile, sheetName, cellRef }) {
  const normalizedRef = String(cellRef || '').trim().toUpperCase();
  if (!/^[A-Z]+\d+$/.test(normalizedRef)) {
    throw new Error(`Invalid Excel cell reference "${cellRef}" for ${excelFile} -> ${sheetName}`);
  }

  const worksheet = getRequiredWorksheet(workbook, sheetName, excelFile);
  const cell = worksheet.getCell(normalizedRef);
  const value = extractCellText(cell);
  if (!value) {
    throw new Error(
      `Empty value at cell "${normalizedRef}" in "${excelFile}" (sheet "${worksheet.name}")`
    );
  }

  const headers = getWorksheetHeaders(worksheet);
  const rowData = mapRowByHeaders(worksheet.getRow(cell.row), headers);
  return {
    excelFile,
    sheetName: worksheet.name,
    cellRef: normalizedRef,
    value,
    expectResults: (rowData.expect_results || 'yes').toLowerCase(),
    run: (rowData.run || 'yes').toLowerCase(),
    rowData,
  };
}

/**
 * Resolve multiple dynamic Excel targets ({ excelFile, sheetName, cellRef }), caching workbooks per file.
 * @param {Array<{ excelFile: string, sheetName: string, cellRef: string }>} targets
 * @returns {Promise<Array<{ excelFile: string, sheetName: string, cellRef: string, value: string, expectResults: string, run: string, rowData: Record<string, string> }>>}
 */
async function readDynamicExcelTargets(targets) {
  const workbookCache = new Map();
  const entries = [];

  for (const target of targets) {
    const fullPath = resolveDataFilePath(target.excelFile);
    if (!workbookCache.has(fullPath)) {
      const workbook = new ExcelJS.Workbook();
      await workbook.xlsx.readFile(fullPath);
      workbookCache.set(fullPath, workbook);
    }
    const workbook = workbookCache.get(fullPath);
    entries.push(readCellFromWorkbook(workbook, target));
  }

  return entries;
}

module.exports = {
  readJsonFile,
  readCsvRows,
  readExcelRows,
  readDynamicExcelTargets,
  resolveDataFilePath,
  extractCellText,
};
