export const STATUS = {
  ontime: { label: 'A tiempo', tone: 'ok' },
  boarding: { label: 'Embarcando', tone: 'go' },
  delayed: { label: 'Demorado', tone: 'warn' },
  gate: { label: 'Puerta nueva', tone: 'info' },
}

export const DEPARTURES = [
  { id: 1, time: '06:40', city: 'Bariloche', code: 'BRC', flight: 'RB 204', gate: 'A3', status: 'boarding' },
  { id: 2, time: '07:25', city: 'Madrid', code: 'MAD', flight: 'RB 710', gate: 'B1', status: 'ontime' },
  { id: 3, time: '08:10', city: 'Río de Janeiro', code: 'GIG', flight: 'RB 332', gate: 'A5', status: 'ontime' },
  { id: 4, time: '09:05', city: 'Ushuaia', code: 'USH', flight: 'RB 118', gate: 'A2', status: 'delayed' },
  { id: 5, time: '09:50', city: 'Nueva York', code: 'JFK', flight: 'RB 905', gate: 'C4', status: 'ontime' },
  { id: 6, time: '10:30', city: 'Mendoza', code: 'MDZ', flight: 'RB 241', gate: 'A1', status: 'ontime' },
]