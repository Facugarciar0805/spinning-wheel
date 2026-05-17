function detectDelimiter(text) {
  const firstLine = text.split('\n')[0];
  const commaCount = (firstLine.match(/,/g) || []).length;
  const semiCount = (firstLine.match(/;/g) || []).length;
  return semiCount > commaCount ? ';' : ',';
}

export function parseCSV(text) {
  if (text.charCodeAt(0) === 0xFEFF) {
    text = text.slice(1);
  }

  const delimiter = detectDelimiter(text);
  const rows = [];
  let currentRow = [];
  let field = '';
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    const next = text[i + 1];

    if (inQuotes) {
      if (char === '"' && next === '"') {
        field += '"';
        i++;
      } else if (char === '"') {
        inQuotes = false;
      } else {
        field += char;
      }
    } else {
      if (char === '"') {
        inQuotes = true;
      } else if (char === delimiter) {
        currentRow.push(field.trim());
        field = '';
      } else if (char === '\n') {
        currentRow.push(field.trim());
        field = '';
        if (currentRow.length > 0 && currentRow.some((f) => f)) {
          rows.push(currentRow);
        }
        currentRow = [];
      } else if (char === '\r') {
        if (next === '\n') i++;
        currentRow.push(field.trim());
        field = '';
        if (currentRow.length > 0 && currentRow.some((f) => f)) {
          rows.push(currentRow);
        }
        currentRow = [];
      } else {
        field += char;
      }
    }
  }

  if (field || currentRow.length > 0) {
    currentRow.push(field.trim());
    if (currentRow.some((f) => f)) {
      rows.push(currentRow);
    }
  }

  return rows;
}

function findColumnIndex(headers, patterns) {
  for (const pattern of patterns) {
    const idx = headers.findIndex((h) => pattern.test(h.trim()));
    if (idx !== -1) return idx;
  }
  return -1;
}

export function extractParticipants(rows) {
  if (rows.length < 2) return [];

  const headers = rows[0].map((h) => h.trim());

  const nameCol = findColumnIndex(headers, [
    /^nombre\s+completo$/i,
    /^(full\s+)?name$/i,
    /^participant/i,
    /^member\s+name$/i,
    /^display\s+name$/i,
    /^attendee/i,
  ]);

  const firstNameCol = findColumnIndex(headers, [
    /^first\s+name$/i,
    /^firstname$/i,
    /^given\s+name$/i,
  ]);

  const lastNameCol = findColumnIndex(headers, [
    /^last\s+name$/i,
    /^lastname$/i,
    /^surname$/i,
    /^family\s+name$/i,
  ]);

  const rsvpCol = findColumnIndex(headers, [
    /^rsvp/i,
    /^registered/i,
    /^joined/i,
    /^sign.?up/i,
    /^created/i,
    /^response/i,
    /^status/i,
  ]);

  const dataRows = rows.slice(1).filter((row) => row.some((f) => f.trim()));
  const useCombined = nameCol === -1 && firstNameCol !== -1 && lastNameCol !== -1;

  return dataRows
    .map((row) => {
      let name = '';
      if (useCombined) {
        const first = (row[firstNameCol] || '').trim();
        const last = (row[lastNameCol] || '').trim();
        name = `${first} ${last}`.trim();
      } else if (nameCol !== -1) {
        name = (row[nameCol] || '').trim();
      }

      const rsvpDate = rsvpCol !== -1 ? (row[rsvpCol] || '').trim() : '';

      return { name, rsvpDate, attending: true, weight: 1 };
    })
    .filter((p) => p.name.length > 0);
}
