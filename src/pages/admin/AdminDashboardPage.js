import { useEffect, useMemo, useState } from 'react';
import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  orderBy,
  query,
} from 'firebase/firestore';
import PlayerTable from '../../components/PlayerTable';
import { useAuth } from '../../context/AuthContext';
import { cloudinaryImageUrl } from '../../lib/cloudinary';
import { db } from '../../lib/firebase';
import { downloadCsv, playersToCsv } from '../../utils/csvExport';

export default function AdminDashboardPage() {
  const { logout } = useAuth();
  const [players, setPlayers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [deletingId, setDeletingId] = useState('');
  const [selectedPlayer, setSelectedPlayer] = useState(null);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setLoading(true);
      setError('');
      try {
        const q = query(collection(db, 'players'), orderBy('createdAt', 'desc'));
        const snap = await getDocs(q);
        if (cancelled) return;

        const rows = snap.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            ...data,
            createdAt: data.createdAt?.toMillis
              ? data.createdAt.toMillis()
              : null,
          };
        });
        setPlayers(rows);
      } catch (err) {
        console.error(err);
        if (!cancelled) {
          setError(err?.message || 'Failed to load players.');
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, []);

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return players;
    return players.filter((p) => {
      return [
        p.fullName,
        p.fatherName,
        p.cnic,
        p.dateOfBirth,
        p.email,
        p.phone,
        p.city,
        p.address,
        p.playingRole,
        p.battingStyle,
        p.bowlingStyle,
        p.yearsOfExperience,
        p.shirtNumber,
        p.uniformSize,
        p.currentClub,
      ].some((value) => (value || '').toLowerCase().includes(term));
    });
  }, [players, search]);

  const photoUrls = useMemo(() => {
    const map = {};
    players.forEach((player) => {
      if (!player.photoPath) return;
      map[player.id] = cloudinaryImageUrl(player.photoPath, 'thumb');
    });
    return map;
  }, [players]);

  useEffect(() => {
    setPage(1);
  }, [search]);

  function handleExport() {
    const csv = playersToCsv(filtered);
    const stamp = new Date().toISOString().slice(0, 10);
    downloadCsv(`csl-s1-players-${stamp}.csv`, csv);
  }

  async function handleDelete(player) {
    const confirmed = window.confirm(
      `Delete ${player.fullName}? This removes the player record. The Cloudinary photo may remain in your media library.`
    );
    if (!confirmed) return;

    setDeletingId(player.id);
    setError('');
    try {
      await deleteDoc(doc(db, 'players', player.id));
      setPlayers((prev) => prev.filter((p) => p.id !== player.id));
      if (selectedPlayer?.id === player.id) setSelectedPlayer(null);
    } catch (err) {
      console.error(err);
      setError(err?.message || 'Failed to delete player.');
    } finally {
      setDeletingId('');
    }
  }

  const detailFields = selectedPlayer
    ? [
        { label: 'Full Name', value: selectedPlayer.fullName },
        { label: 'Father Name', value: selectedPlayer.fatherName },
        { label: 'CNIC', value: selectedPlayer.cnic || '—' },
        { label: 'Date of Birth', value: selectedPlayer.dateOfBirth || '—' },
        { label: 'Mobile', value: selectedPlayer.phone },
        { label: 'Email', value: selectedPlayer.email },
        { label: 'City', value: selectedPlayer.city || '—' },
        { label: 'Playing Role', value: selectedPlayer.playingRole || '—' },
        { label: 'Batting Style', value: selectedPlayer.battingStyle || '—' },
        { label: 'Bowling Style', value: selectedPlayer.bowlingStyle || '—' },
        {
          label: 'Years of Experience',
          value: selectedPlayer.yearsOfExperience || '—',
        },
        {
          label: 'Shirt Number',
          value: selectedPlayer.shirtNumber ? `#${selectedPlayer.shirtNumber}` : '—',
        },
        { label: 'Uniform Size', value: selectedPlayer.uniformSize || '—' },
        { label: 'Current Club', value: selectedPlayer.currentClub || '—' },
        { label: 'Address', value: selectedPlayer.address || '—', full: true },
      ]
    : [];

  return (
    <section className="panel wide">
      <div className="panel-heading row">
        <div>
          <h1>CSL S1 dashboard</h1>
          <p>Manage registered players for Season 1.</p>
        </div>
        <button type="button" className="btn btn-secondary" onClick={() => logout()}>
          Logout
        </button>
      </div>

      {error && (
        <div className="alert alert-error" role="alert">
          {error}
        </div>
      )}

      <div className="toolbar">
        <label className="search-field">
          <span className="sr-only">Search players</span>
          <input
            type="search"
            placeholder="Search by name, CNIC, city, role, email, or phone"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </label>
        <div className="toolbar-meta">
          <span className="count-pill">{filtered.length} players</span>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={handleExport}
            disabled={filtered.length === 0}
          >
            Export CSV
          </button>
        </div>
      </div>

      {loading ? (
        <p className="page-status" role="status">
          Loading players…
        </p>
      ) : (
        <PlayerTable
          players={filtered}
          page={page}
          onPageChange={setPage}
          photoUrls={photoUrls}
          onViewPhoto={(player) =>
            setSelectedPlayer({
              ...player,
              photoUrl: cloudinaryImageUrl(player.photoPath, 'full'),
            })
          }
          onDelete={handleDelete}
          deletingId={deletingId}
        />
      )}

      {selectedPlayer && (
        <div
          className="lightbox"
          role="dialog"
          aria-modal="true"
          aria-label={`Details of ${selectedPlayer.fullName}`}
          onClick={() => setSelectedPlayer(null)}
        >
          <div className="lightbox-inner" onClick={(e) => e.stopPropagation()}>
            {selectedPlayer.photoUrl && (
              <img src={selectedPlayer.photoUrl} alt={selectedPlayer.fullName} />
            )}
            <div className="player-detail-grid">
              {detailFields.map((item) => (
                <div
                  key={item.label}
                  className={`player-detail-item${item.full ? ' full' : ''}`}
                >
                  <span>{item.label}</span>
                  <strong>{item.value}</strong>
                </div>
              ))}
            </div>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => setSelectedPlayer(null)}
            >
              Close
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
