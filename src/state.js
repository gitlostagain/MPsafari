/**
 * Global State Management
 */

export const state = {
    selectedReserves: [],
    selectedDate: null,
    selectedZoneType: 'all',  // 'all' | 'core' | 'buffer'
    selectedShift: 'morning',
    ticketType: 'N',
    vehicleType: 'Jeep',
    nationality: 'indian',
    calendarMonth: new Date().getMonth(),
    calendarYear: new Date().getFullYear(),
    currentAvailabilityData: null,
    viewMode: 'single', // 'single' | 'calendar'
    hasSearched: false,
};
