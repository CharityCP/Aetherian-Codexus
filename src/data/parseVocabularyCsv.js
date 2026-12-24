const requiredHeaders = ['word', 'meaning', 'category']

function parseRows(csvText) {
  const text = csvText.replace(/^\uFEFF/, '')
  const rows = []
  let row = []
  let field = ''
  let inQuotedField = false
  let afterQuotedField = false

  function finishField() {
    row.push(field.trim())
    field = ''
    afterQuotedField = false
  }

  function finishRow() {
    finishField()
    if (row.some((value) => value.length > 0)) {
      rows.push(row)
    }
    row = []
  }

  for (let index = 0; index < text.length; index += 1) {
    const character = text[index]

    if (inQuotedField) {
      if (character === '"') {
        if (text[index + 1] === '"') {
          field += '"'
          index += 1
        } else {
          inQuotedField = false
          afterQuotedField = true
        }
      } else {
        field += character
      }
      continue
    }

    if (afterQuotedField) {
      if (character === ',') {
        finishField()
      } else if (character === '\r' || character === '\n') {
        finishRow()
        if (character === '\r' && text[index + 1] === '\n') {
          index += 1
        }
      } else if (!/\s/.test(character)) {
        throw new Error(`Unexpected character after quoted CSV field: ${character}`)
      }
      continue
    }

    if (character === '"') {
      if (field.trim().length > 0) {
        throw new Error('Unexpected quote in unquoted CSV field.')
      }
      field = ''
      inQuotedField = true
    } else if (character === ',') {
      finishField()
    } else if (character === '\r' || character === '\n') {
      finishRow()
      if (character === '\r' && text[index + 1] === '\n') {
        index += 1
      }
    } else {
      field += character
    }
  }

  if (inQuotedField) {
    throw new Error('Unterminated quoted CSV field.')
  }
  if (row.length > 0 || field.length > 0 || afterQuotedField) {
    finishRow()
  }

  return rows
}

export function parseVocabularyCsv(csvText) {
  const [rawHeaders, ...records] = parseRows(csvText)
  if (!rawHeaders) {
    throw new Error('Vocabulary CSV is empty.')
  }

  const headers = rawHeaders.map((header) => header.toLowerCase())
  const duplicateHeaders = headers.filter(
    (header, index) => headers.indexOf(header) !== index
  )
  if (duplicateHeaders.length > 0) {
    throw new Error(`Vocabulary CSV has duplicate headers: ${duplicateHeaders.join(', ')}`)
  }

  const missingHeaders = requiredHeaders.filter((header) => !headers.includes(header))
  if (missingHeaders.length > 0) {
    throw new Error(`Vocabulary CSV is missing required headers: ${missingHeaders.join(', ')}`)
  }

  const indexes = Object.fromEntries(
    requiredHeaders.map((header) => [header, headers.indexOf(header)])
  )

  return records.map((record, index) => {
    if (record.length !== headers.length) {
      throw new Error(
        `Vocabulary CSV record ${index + 2} has ${record.length} fields; expected ${headers.length}.`
      )
    }

    const entry = Object.fromEntries(
      requiredHeaders.map((header) => [header, record[indexes[header]].trim()])
    )
    const emptyFields = requiredHeaders.filter((header) => !entry[header])
    if (emptyFields.length > 0) {
      throw new Error(
        `Vocabulary CSV record ${index + 2} has empty fields: ${emptyFields.join(', ')}`
      )
    }

    return entry
  })
}
