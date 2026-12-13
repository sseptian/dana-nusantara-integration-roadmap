const rupiahFormatter = new Intl.NumberFormat('id-ID', {
  style: 'currency',
  currency: 'IDR',
  maximumFractionDigits: 0,
});

const dateFormatterId = new Intl.DateTimeFormat('id-ID', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
});

export function formatRupiah(value) {
  return rupiahFormatter.format(Number(value) || 0);
}

export function formatPercent(value, decimals = 1) {
  const num = Number(value);
  if (Number.isNaN(num)) return '0%';
  return `${num.toFixed(decimals).replace('.', ',')}%`;
}

export function formatDateId(isoDate) {
  if (!isoDate) return '-';
  const normalized = isoDate.includes('T') ? isoDate : `${isoDate}T00:00:00`;
  const parsed = new Date(normalized);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  return dateFormatterId.format(parsed);
}

export function formatStopwatch(totalSeconds) {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const hours = Math.floor(safe / 3600);
  const minutes = Math.floor((safe % 3600) / 60);
  const seconds = safe % 60;
  const mm = String(minutes).padStart(2, '0');
  const ss = String(seconds).padStart(2, '0');
  if (hours > 0) {
    return `${String(hours).padStart(2, '0')}:${mm}:${ss}`;
  }
  return `${mm}:${ss}`;
}

export function formatNowTimeWib() {
  const now = new Date();
  return `${now.toLocaleTimeString('id-ID', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  })} WIB`;
}
