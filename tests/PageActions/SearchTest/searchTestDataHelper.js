const {
  readJsonFile,
  readCsvRows,
  readExcelRows,
} = require('../../../BDD/utils/dataReader');

const SEARCH_DATA_FILES = {
  csv: 'SearchTest/search_data.csv',
  json: 'SearchTest/search_data.json',
  excel: 'SearchTest/search_data.xlsx',
};

/**
 * Normalize a raw search_data row from JSON, CSV, or Excel into a uniform shape.
 * @param {Record<string, string>} record
 * @returns {{ dataId: string, scenario: string, inputType: string, searchQuery: string, expectedBehavior: string }}
 */
function normalizeRecord(record) {
  const get = (key) => {
    const match = Object.keys(record).find((k) => k.toLowerCase() === key.toLowerCase());
    return match ? String(record[match] ?? '').trim() : '';
  };

  return {
    dataId: get('Data_ID'),
    scenario: get('Scenario'),
    inputType: get('Input_Type'),
    searchQuery: get('Search_Query'),
    expectedBehavior: get('Expected_Behavior'),
  };
}

/**
 * Load search test data rows for a specific scenario tag (e.g. TS_Search_01) from CSV, JSON, or Excel.
 * @param {'csv' | 'json' | 'excel'} format
 * @param {string} scenarioId
 * @returns {Promise<Array<{ dataId: string, scenario: string, inputType: string, searchQuery: string, expectedBehavior: string }>>}
 */
async function loadSearchDataRows(format, scenarioId) {
  const key = String(format || '').trim().toLowerCase();
  const filePath = SEARCH_DATA_FILES[key];
  if (!filePath) {
    throw new Error(`Unsupported search test data format: "${format}"`);
  }

  let rawRows = [];
  if (key === 'json') {
    rawRows = readJsonFile(filePath);
  } else if (key === 'csv') {
    const { headers, rows } = readCsvRows(filePath);
    rawRows = rows.map((cells) => {
      const obj = {};
      headers.forEach((header, idx) => {
        obj[header] = cells[idx] ?? '';
      });
      return obj;
    });
  } else {
    const { rows } = await readExcelRows(filePath);
    rawRows = rows;
  }

  const normalized = rawRows.map(normalizeRecord);
  return scenarioId
    ? normalized.filter((row) => row.scenario.toUpperCase() === scenarioId.toUpperCase())
    : normalized;
}

/**
 * Resolve special token placeholders in search_data (e.g. "(blank)", "'   '", "300-character string", "[TAB]").
 * @param {string} rawQuery
 * @returns {string}
 */
function resolveQueryToken(rawQuery) {
  if (rawQuery === '(blank)') {
    return '';
  }
  if (rawQuery === '300-character string') {
    return 'a'.repeat(300);
  }
  const stripped = rawQuery.replace(/^'(.*)'$/, '$1');
  return stripped.replace(/\[TAB\]/g, '\t');
}

module.exports = {
  SEARCH_DATA_FILES,
  loadSearchDataRows,
  resolveQueryToken,
};
