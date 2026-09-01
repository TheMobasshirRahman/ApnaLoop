import { formatDistanceToNow, parseISO } from 'date-fns';

/**
 * Formats a date or ISO string to relative time (e.g., "5 mins ago", "2 hours ago")
 */
export function formatRelativeTime(dateInput: string | Date | undefined): string {
  if (!dateInput) return 'Recently';
  try {
    const date = typeof dateInput === 'string' ? parseISO(dateInput) : dateInput;
    return formatDistanceToNow(date, { addSuffix: true });
  } catch {
    return 'Recently';
  }
}

/**
 * Formats an auction remaining time into countdown string (e.g. "01h 45m 20s" or "Ended")
 */
export function formatAuctionCountdown(endTimeIso: string): { formatted: string; isEnded: boolean; minutesLeft: number } {
  try {
    const end = new Date(endTimeIso).getTime();
    const now = Date.now();
    const diff = end - now;

    if (diff <= 0) {
      return { formatted: 'Auction Ended', isEnded: true, minutesLeft: 0 };
    }

    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((diff % (1000 * 60)) / 1000);

    if (hours > 24) {
      const days = Math.floor(hours / 24);
      return { formatted: `${days}d ${hours % 24}h left`, isEnded: false, minutesLeft: Math.floor(diff / 60000) };
    }

    const formatted = `${String(hours).padStart(2, '0')}h ${String(minutes).padStart(2, '0')}m ${String(seconds).padStart(2, '0')}s`;
    return { formatted, isEnded: false, minutesLeft: Math.floor(diff / 60000) };
  } catch {
    return { formatted: 'Time Expired', isEnded: true, minutesLeft: 0 };
  }
}
