const PAGE_SIZE = 10;

function DetailRow({ label, value }) {
  return (
    <div className="cell-kv">
      <span className="cell-key">{label}</span>
      <span className="cell-val">{value || '—'}</span>
    </div>
  );
}

export default function PlayerTable({
  players,
  page,
  onPageChange,
  photoUrls,
  onViewPhoto,
  onDelete,
  deletingId,
}) {
  const totalPages = Math.max(1, Math.ceil(players.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const start = (safePage - 1) * PAGE_SIZE;
  const pageRows = players.slice(start, start + PAGE_SIZE);

  if (players.length === 0) {
    return <p className="empty-state">No players match your search.</p>;
  }

  return (
    <div className="table-wrap">
      <table className="players-table">
        <thead>
          <tr>
            <th>Photo</th>
            <th>Player</th>
            <th>Identity &amp; Location</th>
            <th>Contact</th>
            <th>Cricket Profile &amp; Kit</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {pageRows.map((player) => (
            <tr key={player.id}>
              <td className="td-photo">
                {photoUrls[player.id] ? (
                  <button
                    type="button"
                    className="thumb-btn"
                    onClick={() => onViewPhoto(player)}
                    aria-label={`View details for ${player.fullName}`}
                  >
                    <img
                      src={photoUrls[player.id]}
                      alt=""
                      className="thumb"
                    />
                  </button>
                ) : (
                  <span className="thumb placeholder">…</span>
                )}
              </td>

              <td data-label="Player">
                <div className="cell-stack">
                  <strong className="player-name">{player.fullName || '—'}</strong>
                  <DetailRow label="Father" value={player.fatherName} />
                  <DetailRow label="DOB" value={player.dateOfBirth} />
                </div>
              </td>

              <td data-label="Identity & Location">
                <div className="cell-stack">
                  <DetailRow label="CNIC" value={player.cnic} />
                  <DetailRow label="City" value={player.city} />
                  <DetailRow label="Address" value={player.address} />
                </div>
              </td>

              <td data-label="Contact">
                <div className="cell-stack">
                  <DetailRow label="Mobile" value={player.phone} />
                  <DetailRow label="Email" value={player.email} />
                </div>
              </td>

              <td data-label="Cricket Profile & Kit">
                <div className="cell-stack">
                  <div className="badge-row">
                    <span className="role-badge">
                      {player.playingRole || '—'}
                    </span>
                    <span className="kit-badge">
                      {player.shirtNumber ? `#${player.shirtNumber}` : '#—'}
                    </span>
                    <span className="kit-badge">
                      {player.uniformSize || '—'}
                    </span>
                  </div>
                  <DetailRow label="Batting" value={player.battingStyle} />
                  <DetailRow label="Bowling" value={player.bowlingStyle} />
                  <DetailRow
                    label="Experience"
                    value={player.yearsOfExperience}
                  />
                  <DetailRow
                    label="Club"
                    value={player.currentClub || 'Independent'}
                  />
                </div>
              </td>

              <td className="td-actions">
                <div className="actions">
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    onClick={() => onViewPhoto(player)}
                  >
                    View
                  </button>
                  <button
                    type="button"
                    className="btn btn-danger btn-sm"
                    onClick={() => onDelete(player)}
                    disabled={deletingId === player.id}
                  >
                    {deletingId === player.id ? 'Deleting…' : 'Delete'}
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="pagination">
        <button
          type="button"
          className="btn btn-ghost"
          disabled={safePage <= 1}
          onClick={() => onPageChange(safePage - 1)}
        >
          Previous
        </button>
        <span>
          Page {safePage} of {totalPages}
        </span>
        <button
          type="button"
          className="btn btn-ghost"
          disabled={safePage >= totalPages}
          onClick={() => onPageChange(safePage + 1)}
        >
          Next
        </button>
      </div>
    </div>
  );
}

export { PAGE_SIZE };
