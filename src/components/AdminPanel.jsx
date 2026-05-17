import { useState, useRef } from 'react';
import { parseCSV, extractParticipants } from '../utils/csvParser';

export default function AdminPanel({
  participants,
  onCSVData,
  onUpdateParticipant,
  onClearParticipants,
  onAddParticipant,
}) {
  const [fileName, setFileName] = useState('');
  const [parseError, setParseError] = useState('');
  const [newName, setNewName] = useState('');
  const fileInputRef = useRef(null);

  function handleFileUpload(e) {
    const file = e.target.files[0];
    if (!file) return;

    setFileName(file.name);
    setParseError('');

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const text = event.target.result;
        const rows = parseCSV(text);

        if (rows.length < 2) {
          setParseError('CSV file appears to be empty or has no data rows.');
          return;
        }

        const parsed = extractParticipants(rows);

        if (parsed.length === 0) {
          const headerNames = rows[0].slice(0, 8).join(', ');
          setParseError(
            `Could not find participant names. Expected columns like "Nombre completo", "Name", or "First Name" + "Last Name". Found: ${headerNames}${rows[0].length > 8 ? '...' : ''}`
          );
          return;
        }

        onCSVData(parsed);
      } catch (err) {
        setParseError('Error parsing CSV: ' + err.message);
      }
    };

    reader.onerror = () => setParseError('Failed to read file.');
    reader.readAsText(file);
  }

  function handleAdd() {
    const trimmed = newName.trim();
    if (trimmed) {
      onAddParticipant(trimmed);
      setNewName('');
    }
  }

  function handleClear() {
    onClearParticipants();
    setFileName('');
    setParseError('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  }

  const totalAttending = participants.filter((p) => p.attending).length;
  const totalWeight = participants
    .filter((p) => p.attending)
    .reduce((s, p) => s + p.weight, 0);

  return (
    <div className="admin-panel">
      <section className="admin-section">
        <h2>Upload Participant List</h2>
        <p className="section-hint">
          Upload a Meetup RSVP export CSV file
        </p>

        <div className="upload-area">
          <input
            ref={fileInputRef}
            type="file"
            accept=".csv"
            onChange={handleFileUpload}
            id="csv-upload"
            className="file-input"
          />
          <label htmlFor="csv-upload" className="file-label">
            {fileName ? fileName : 'Choose CSV file...'}
          </label>
          {participants.length > 0 && (
            <button className="btn btn-danger" onClick={handleClear}>
              Clear All
            </button>
          )}
        </div>

        {parseError && <p className="error-message">{parseError}</p>}

        {participants.length > 0 && !parseError && (
          <p className="success-message">
            Loaded {participants.length} participant
            {participants.length !== 1 ? 's' : ''} ({totalAttending} attending,
            total weight: {totalWeight})
          </p>
        )}
      </section>

      {participants.length > 0 && (
        <section className="admin-section">
          <h2>Participants</h2>
          <p className="section-hint">
            Toggle attendance and adjust weights (higher weight = higher chance
            of winning)
          </p>

          <div className="add-participant">
            <input
              type="text"
              placeholder="Participant name..."
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleAdd()}
              className="add-participant-input"
            />
            <button className="btn btn-primary" onClick={handleAdd}>
              Add Participant
            </button>
          </div>

          <div className="table-wrapper">
            <table className="participants-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Name</th>
                  <th>RSVP Date</th>
                  <th>Attending</th>
                  <th>Weight</th>
                </tr>
              </thead>
              <tbody>
                {participants.map((p, i) => (
                  <tr key={i} className={!p.attending ? 'row-excluded' : ''}>
                    <td>{i + 1}</td>
                    <td>{p.name}</td>
                    <td className="date-cell">{p.rsvpDate || '\u2014'}</td>
                    <td>
                      <label className="toggle">
                        <input
                          type="checkbox"
                          checked={p.attending}
                          onChange={() =>
                            onUpdateParticipant(i, { attending: !p.attending })
                          }
                        />
                        <span className="toggle-slider" />
                      </label>
                    </td>
                    <td>
                      <input
                        type="number"
                        min={1}
                        max={100}
                        value={p.weight}
                        onChange={(e) => {
                          const val = parseInt(e.target.value, 10);
                          if (val >= 1 && val <= 100) {
                            onUpdateParticipant(i, { weight: val });
                          }
                        }}
                        className="weight-input"
                        disabled={!p.attending}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
}
