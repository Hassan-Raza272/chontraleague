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
import { cloudinaryImageUrl } from '../../lib/cloudinary';
import { db } from '../../lib/firebase';
import {
  PLAYING_ROLE_OPTIONS,
  UNIFORM_SIZE_OPTIONS,
} from '../../utils/validation';

const EMPTY_FILTERS = {
  uniformSize: '',
  playingRole: '',
};

const FILTER_KEYS = Object.keys(EMPTY_FILTERS);

export default function AdminDashboardPage() {
  const [players, setPlayers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [filters, setFilters] = useState(EMPTY_FILTERS);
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

  const filterConfigs = useMemo(
    () => [
      {
        key: 'uniformSize',
        label: 'Kit Size',
        placeholder: 'All sizes',
        options: UNIFORM_SIZE_OPTIONS,
      },
      {
        key: 'playingRole',
        label: 'Playing Role',
        placeholder: 'All roles',
        options: PLAYING_ROLE_OPTIONS,
      },
    ],
    []
  );

  const hasActiveFilters = Boolean(
    search.trim() || FILTER_KEYS.some((key) => filters[key])
  );

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    return players.filter((p) => {
      for (const key of FILTER_KEYS) {
        const expected = filters[key];
        if (expected && (p[key] || '').trim() !== expected) {
          return false;
        }
      }

      if (!term) return true;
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
  }, [players, search, filters]);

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
  }, [search, filters]);

  useEffect(() => {
    if (!selectedPlayer) return undefined;
    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        setSelectedPlayer(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedPlayer]);

  function updateFilter(key, value) {
    setFilters((prev) => ({ ...prev, [key]: value }));
  }

  function clearAllFilters() {
    setSearch('');
    setFilters(EMPTY_FILTERS);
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
            placeholder="Search name, CNIC, city, role, phone…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </label>
        <div className="toolbar-meta">
          <span className="count-pill">
            {hasActiveFilters
              ? `${filtered.length} of ${players.length} ${
                  players.length === 1 ? 'player' : 'players'
                }`
              : `${filtered.length} ${
                  filtered.length === 1 ? 'player' : 'players'
                }`}
          </span>
          {hasActiveFilters && (
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={clearAllFilters}
            >
              Clear filters
            </button>
          )}
        </div>
      </div>

      <div className="filter-grid" aria-label="Player filters">
        {filterConfigs.map((filter) => (
          <label key={filter.key} className="filter-item">
            <span>{filter.label}</span>
            <select
              value={filters[filter.key]}
              onChange={(e) => updateFilter(filter.key, e.target.value)}
            >
              <option value="">{filter.placeholder}</option>
              {filter.options.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </label>
        ))}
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
