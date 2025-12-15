/**
 * Date and time utility functions for handling UTC conversions
 * and slot management validations
 */

/**
 * Convert local date and time to UTC ISO 8601 format
 * @param date - The date object (local)
 * @param time - Time string in HH:MM format
 * @returns ISO 8601 UTC string (e.g., "2024-11-21T10:00:00Z")
 */
export function convertToUTC(date: Date, time: string): string {
    const [hours, minutes] = time.split(':').map(Number);
    const localDate = new Date(date);
    localDate.setHours(hours, minutes, 0, 0);
    return localDate.toISOString();
}

/**
 * Parse UTC ISO string to local date and time components
 * @param isoString - UTC ISO 8601 string
 * @returns Object with date and time in local timezone
 */
export function formatLocalDateTime(isoString: string): { date: Date; time: string } {
    const date = new Date(isoString);
    const hours = date.getHours().toString().padStart(2, '0');
    const minutes = date.getMinutes().toString().padStart(2, '0');
    return {
        date: date,
        time: `${hours}:${minutes}`
    };
}

/**
 * Validate that end time is after start time
 * @param startTime - Start time in HH:MM format
 * @param endTime - End time in HH:MM format
 * @returns true if valid, false otherwise
 */
export function isValidTimeSlot(startTime: string, endTime: string): boolean {
    const [startHours, startMinutes] = startTime.split(':').map(Number);
    const [endHours, endMinutes] = endTime.split(':').map(Number);

    const startTotalMinutes = startHours * 60 + startMinutes;
    const endTotalMinutes = endHours * 60 + endMinutes;

    return endTotalMinutes > startTotalMinutes;
}

/**
 * Check if a date is in the future
 * @param date - Date to check
 * @returns true if date is in the future
 */
export function isFutureDate(date: Date): boolean {
    const now = new Date();
    now.setHours(0, 0, 0, 0);
    const checkDate = new Date(date);
    checkDate.setHours(0, 0, 0, 0);
    return checkDate >= now;
}

/**
 * Format date for display
 * @param isoString - UTC ISO 8601 string
 * @returns Formatted date string
 */
export function formatDisplayDate(isoString: string): string {
    const date = new Date(isoString);
    return date.toLocaleDateString('en-US', {
        weekday: 'short',
        year: 'numeric',
        month: 'short',
        day: 'numeric'
    });
}

/**
 * Format time for display
 * @param isoString - UTC ISO 8601 string
 * @returns Formatted time string
 */
export function formatDisplayTime(isoString: string): string {
    const date = new Date(isoString);
    return date.toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: true
    });
}

/**
 * Get current timezone offset string
 * @returns Timezone string (e.g., "GMT+5:30")
 */
export function getTimezoneString(): string {
    const offset = -new Date().getTimezoneOffset();
    const hours = Math.floor(Math.abs(offset) / 60);
    const minutes = Math.abs(offset) % 60;
    const sign = offset >= 0 ? '+' : '-';
    return `GMT${sign}${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`;
}

/**
 * Generate time options in 30-minute intervals
 * @returns Array of time objects { value: "HH:mm", label: "HH:mm AM/PM" }
 */
export function generateTimeOptions(): { value: string; label: string }[] {
    const options = [];
    for (let i = 0; i < 24; i++) {
        for (let j = 0; j < 60; j += 30) {
            const hour = i.toString().padStart(2, '0');
            const minute = j.toString().padStart(2, '0');
            const time = new Date();
            time.setHours(i, j);
            const label = time.toLocaleTimeString('en-US', {
                hour: 'numeric',
                minute: '2-digit',
                hour12: true
            });
            options.push({
                value: `${hour}:${minute}`,
                label: label
            });
        }
    }
    return options;
}
