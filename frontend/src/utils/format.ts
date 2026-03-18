import dayjs from 'dayjs';

export function formatDate(value?: string | null, pattern = 'YYYY-MM-DD HH:mm') {
  if (!value) {
    return '--';
  }
  return dayjs(value).format(pattern);
}

export function formatShortDate(value?: string | null) {
  return formatDate(value, 'YYYY-MM-DD');
}

export function formatFileSize(size?: number) {
  if (!size) {
    return '0 B';
  }

  const units = ['B', 'KB', 'MB', 'GB'];
  let current = size;
  let unitIndex = 0;

  while (current >= 1024 && unitIndex < units.length - 1) {
    current /= 1024;
    unitIndex += 1;
  }

  return `${current.toFixed(unitIndex === 0 ? 0 : 1)} ${units[unitIndex]}`;
}
