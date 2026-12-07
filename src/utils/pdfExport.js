import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { cloudinaryImageUrl } from '../lib/cloudinary';

const AVATAR_CANVAS_SIZE = 128;
const IMAGE_LOAD_TIMEOUT_MS = 5000;

function slugifySegment(value) {
  return String(value || '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function calculateAge(dateOfBirth, referenceDate = new Date()) {
  if (!dateOfBirth || typeof dateOfBirth !== 'string') return '—';
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateOfBirth.trim());
  if (!match) return '—';

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);

  const birthCheck = new Date(Date.UTC(year, month - 1, day));
  if (
    birthCheck.getUTCFullYear() !== year ||
    birthCheck.getUTCMonth() !== month - 1 ||
    birthCheck.getUTCDate() !== day
  ) {
    return '—';
  }

  let age = referenceDate.getFullYear() - year;
  const monthDiff = referenceDate.getMonth() + 1 - month;
  if (monthDiff < 0 || (monthDiff === 0 && referenceDate.getDate() < day)) {
    age -= 1;
  }

  return age >= 0 ? String(age) : '—';
}

export function buildPdfFilterSummary({ search = '', filters = {} } = {}) {
  const parts = [];
  if (filters.uniformSize) parts.push(`Kit Size: ${filters.uniformSize}`);
  if (filters.playingRole) parts.push(`Playing Role: ${filters.playingRole}`);
  if ((search || '').trim()) parts.push(`Search: "${search.trim()}"`);
  return parts.length > 0 ? parts.join('  |  ') : 'All registered players';
}

export function buildPdfFilename({ search = '', filters = {} } = {}, dateStamp) {
  const stamp = dateStamp || new Date().toISOString().slice(0, 10);
  const tags = [
    slugifySegment(filters.uniformSize),
    slugifySegment(filters.playingRole),
    slugifySegment(search),
  ].filter(Boolean);

  const suffix = tags.length > 0 ? `-${tags.join('-')}` : '';
  return `csl-s1-players${suffix}-${stamp}.pdf`;
}

export function loadRoundedAvatarDataUrl(url, { fillColor = '' } = {}) {
  if (!url || typeof document === 'undefined' || typeof Image === 'undefined') {
    return Promise.resolve(null);
  }

  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    let settled = false;

    const finish = (result) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      resolve(result);
    };

    const timer = setTimeout(() => finish(null), IMAGE_LOAD_TIMEOUT_MS);

    img.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        canvas.width = AVATAR_CANVAS_SIZE;
        canvas.height = AVATAR_CANVAS_SIZE;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          finish(null);
          return;
        }

        const radius = AVATAR_CANVAS_SIZE / 2;
        const borderWidth = 4;

        ctx.save();
        ctx.beginPath();
        ctx.arc(radius, radius, radius - borderWidth / 2, 0, Math.PI * 2);
        ctx.closePath();
        ctx.clip();

        if (fillColor) {
          ctx.fillStyle = fillColor;
          ctx.fillRect(0, 0, AVATAR_CANVAS_SIZE, AVATAR_CANVAS_SIZE);
        }

        // Cover-crop center square in case source image is non-square
        const srcSize = Math.min(img.naturalWidth || img.width, img.naturalHeight || img.height);
        const sx = ((img.naturalWidth || img.width) - srcSize) / 2;
        const sy = ((img.naturalHeight || img.height) - srcSize) / 2;
        ctx.drawImage(
          img,
          sx,
          sy,
          srcSize,
          srcSize,
          0,
          0,
          AVATAR_CANVAS_SIZE,
          AVATAR_CANVAS_SIZE
        );
        ctx.restore();

        // Gold circular border
        ctx.beginPath();
        ctx.arc(radius, radius, radius - borderWidth / 2, 0, Math.PI * 2);
        ctx.lineWidth = borderWidth;
        ctx.strokeStyle = '#d4af37';
        ctx.stroke();

        finish(canvas.toDataURL('image/png'));
      } catch {
        finish(null);
      }
    };

    img.onerror = () => finish(null);
    img.src = url;
  });
}

function drawInitialsCircle(doc, fullName, cx, cy, radius) {
  const initial = (fullName || '?').trim().charAt(0).toUpperCase() || '?';
  doc.setFillColor(18, 35, 61);
  doc.setDrawColor(212, 175, 55);
  doc.setLineWidth(1);
  doc.circle(cx, cy, radius, 'FD');

  doc.setTextColor(240, 214, 122);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.text(initial, cx, cy + 3, { align: 'center' });
}

export async function downloadPlayersPdf(players, options = {}) {
  const leagueLogoUrl = `${process.env.PUBLIC_URL || ''}/csl-logo.jpg`;
  const [leagueLogoDataUrl, avatarDataUrls] = await Promise.all([
    loadRoundedAvatarDataUrl(leagueLogoUrl, { fillColor: '#ffffff' }),
    Promise.all(
      players.map((player) => {
        const url = cloudinaryImageUrl(player.photoPath, 'pdf');
        return loadRoundedAvatarDataUrl(url);
      })
    ),
  ]);

  const doc = new jsPDF({
    orientation: 'landscape',
    unit: 'pt',
    format: 'a4',
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const marginX = 24;
  const generatedDate = new Date().toLocaleDateString();
  const filterSummary = buildPdfFilterSummary(options);

  // Header band
  doc.setFillColor(10, 22, 40);
  doc.rect(0, 0, pageWidth, 64, 'F');

  const logoSize = 40;
  const titleX = leagueLogoDataUrl ? marginX + logoSize + 12 : marginX;
  if (leagueLogoDataUrl) {
    doc.addImage(
      leagueLogoDataUrl,
      'PNG',
      marginX,
      (64 - logoSize) / 2,
      logoSize,
      logoSize
    );
  }

  doc.setTextColor(240, 214, 122);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16);
  doc.text('Chountra Super League — Season 1', titleX, 26);

  doc.setTextColor(246, 241, 228);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.text(
    `Registered Players Report (${players.length} ${
      players.length === 1 ? 'player' : 'players'
    })`,
    titleX,
    44
  );

  doc.setTextColor(158, 176, 200);
  doc.setFontSize(9);
  doc.text(`Generated: ${generatedDate}`, pageWidth - marginX, 26, {
    align: 'right',
  });

  doc.setTextColor(40, 48, 64);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.text(`Filter: ${filterSummary}`, marginX, 82, {
    maxWidth: pageWidth - marginX * 2,
  });

  const head = [
    [
      '#',
      'Photo',
      'Full Name',
      'Age',
      'Mobile',
      'City',
      'Address',
      'Role',
      'Batting',
      'Bowling',
      'Exp',
      'Shirt #',
      'Size',
      'Club',
    ],
  ];

  const body = players.map((player, index) => [
    String(index + 1),
    '',
    player.fullName || '—',
    calculateAge(player.dateOfBirth),
    player.phone || '—',
    player.city || '—',
    player.address || '—',
    player.playingRole || '—',
    player.battingStyle || '—',
    player.bowlingStyle || '—',
    player.yearsOfExperience || '—',
    player.shirtNumber ? `#${player.shirtNumber}` : '—',
    player.uniformSize || '—',
    player.currentClub || 'Independent',
  ]);

  autoTable(doc, {
    head,
    body,
    startY: 94,
    margin: { left: marginX, right: marginX, bottom: 32 },
    theme: 'striped',
    styles: {
      fontSize: 7.8,
      cellPadding: 4,
      minCellHeight: 32,
      overflow: 'linebreak',
      textColor: [25, 32, 46],
      valign: 'middle',
    },
    headStyles: {
      fillColor: [18, 35, 61],
      textColor: [240, 214, 122],
      fontStyle: 'bold',
      fontSize: 8,
      minCellHeight: 24,
    },
    alternateRowStyles: {
      fillColor: [244, 246, 250],
    },
    columnStyles: {
      0: { cellWidth: 20, halign: 'center' },
      1: { cellWidth: 34, halign: 'center' },
      3: { cellWidth: 28, halign: 'center' },
      4: { cellWidth: 64 },
      6: { cellWidth: 108 },
      11: { cellWidth: 36, halign: 'center' },
      12: { cellWidth: 30, halign: 'center' },
    },
    didDrawCell: (data) => {
      if (data.section !== 'body' || data.column.index !== 1) return;
      const avatar = avatarDataUrls[data.row.index];
      const size = 24;
      const x = data.cell.x + (data.cell.width - size) / 2;
      const y = data.cell.y + (data.cell.height - size) / 2;

      if (avatar) {
        doc.addImage(avatar, 'PNG', x, y, size, size);
      } else {
        const player = players[data.row.index];
        drawInitialsCircle(
          doc,
          player?.fullName,
          data.cell.x + data.cell.width / 2,
          data.cell.y + data.cell.height / 2,
          size / 2
        );
      }
    },
    didDrawPage: (data) => {
      doc.setFontSize(8);
      doc.setTextColor(110, 122, 140);
      doc.text(
        `CSL S1 · Page ${data.pageNumber}`,
        pageWidth - marginX,
        pageHeight - 14,
        { align: 'right' }
      );
    },
  });

  const filename = buildPdfFilename(options);
  doc.save(filename);
  return filename;
}
