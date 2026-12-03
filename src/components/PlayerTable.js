import { useEffect, useState } from 'react';

const PAGE_SIZE = 10;
const MOBILE_QUERY = '(max-width: 960px)';

function getIsMobileView() {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia(MOBILE_QUERY).matches;
}

function DetailRow({ label, value }) {
  return (
    <div className="cell-kv">
      <span className="cell-key">{label}</span>
      <span className="cell-val">{value || '—'}</span>
    </div>
  );
}

function CardField({ label, value, full = false }) {
  return (
    <div className={`player-card-field${full ? ' full' : ''}`}>
      <span className="player-card-label">{label}</span>
      <span className="player-card-value">{value || '—'}</span>
    </div>
  );
}

function PlayerCard({ player, photoUrl, onViewPhoto, onDelete, deletingId }) {
  return (
    <article className="player-card">
      <div className="player-card-head">
        {photoUrl ? (
          <button
            type="button"
            className="thumb-btn"
            onClick={() => onViewPhoto(player)}
            aria-label={`View details for ${player.fullName}`}
          >
            <img src={photoUrl} alt="" className="player-card-avatar" />
          </button>
        ) : (
          <span className="player-card-avatar placeholder">…</span>
        )}

        <div className="player-card-summary">
          <strong className="player-card-name">{player.fullName || '—'}</strong>
          <div className="player-card-sub">
            S/O {player.fatherName || '—'}
          </div>
          <div className="badge-row">
            <span className="role-badge">{player.playingRole || '—'}</span>
            <span className="kit-badge">
              {player.shirtNumber ? `#${player.shirtNumber}` : '#—'}
            </span>
            <span className="kit-badge">{player.uniformSize || '—'}</span>
          </div>
        </div>
      </div>

      <div className="player-card-grid">
        <CardField label="CNIC" value={player.cnic} />
        <CardField label="Date of Birth" value={player.dateOfBirth} />
        <CardField label="Mobile" value={player.phone} />
        <CardField label="City" value={player.city} />
        <CardField label="Email" value={player.email} full />
        <CardField label="Address" value={player.address} full />
        <CardField label="Batting Style" value={player.battingStyle} />
        <CardField label="Bowling Style" value={player.bowlingStyle} />
        <CardField label="Experience" value={player.yearsOfExperience} />
        <CardField
          label="Current Club"
          value={player.currentClub || 'Independent'}
        />
      </div>

      <div className="player-card-actions">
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
    </article>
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
  const [isMobile, setIsMobile] = useState(getIsMobileView);

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return undefined;
    }

    const mediaQuery = window.matchMedia(MOBILE_QUERY);
    const onChange = (event) => setIsMobile(event.matches);
    setIsMobile(mediaQuery.matches);

    if (typeof mediaQuery.addEventListener === 'function') {
      mediaQuery.addEventListener('change', onChange);
      return () => mediaQuery.removeEventListener('change', onChange);
    }

    mediaQuery.addListener(onChange);
    return () => mediaQuery.removeListener(onChange);
  }, []);

  if (players.length === 0) {
    return <p className="empty-state">No players match your search.</p>;
  }

  if (isMobile) {
    return (
      <div className="player-cards">
        {players.map((player) => (
          <PlayerCard
            key={player.id}
            player={player}
            photoUrl={photoUrls[player.id]}
            onViewPhoto={onViewPhoto}
            onDelete={onDelete}
            deletingId={deletingId}
          />
        ))}
      </div>
    );
  }

  const totalPages = Math.max(1, Math.ceil(players.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const start = (safePage - 1) * PAGE_SIZE;
  const pageRows = players.slice(start, start + PAGE_SIZE);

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
