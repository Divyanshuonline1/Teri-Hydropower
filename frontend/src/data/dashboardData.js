// ---------------- KPI CARDS (5) ----------------
// ---------------- KPI CARDS (5) ----------------
export const kpiCards = [
  {
    id: 'reservoir', label: 'Reservoir Water Level', value: '121', unit: 'MASL', trend: '1.4%',
    sub: 'last 24 hour', pointer: 60, scale: ['Safe', 'Warn', 'Danger'], variant: 'water', icon: '🌊',
    info: {
      body: [
        'Current reservoir surface elevation in metres above mean sea level (MASL).',
        'Compared against the Full Reservoir Level (FRL) and the operational rule curve.',
      ],
      source: 'Dam radar + staff gauge sensors (1-min SCADA).',
    },
    ranges: {
      title: 'Reservoir Level Ranges',
      rows: [['SAFE', '1,810 – 1,832 MASL'], ['WARN', '1,832 – 1,838 MASL'], ['DANGER', '> 1,838 MASL']],
      footer: 'FRL: 1,840 MASL · Current: 1,835 MASL',
    },
  },
  {
    id: 'inflow', label: 'Water Inflow', value: '71', unit: 'm³/s', trend: '3.8%',
    sub: 'last 24 hour avg', pointer: 50, scale: ['Safe', 'Warn', 'Danger'], variant: 'teal', icon: '💧',
    info: {
      body: [
        'Total instantaneous inflow into the reservoir from the Wangchhu catchment.',
        'Aggregated from upstream gauging stations and rainfall-runoff modelling.',
      ],
      source: 'Hydro-met stations + GFS rainfall (15-min).',
    },
    ranges: {
      title: 'Inflow Ranges',
      rows: [['SAFE', '40 – 90 m³/s'], ['WARN', '90 – 130 m³/s'], ['DANGER', '> 130 m³/s']],
      footer: 'Design flow: 150 m³/s · Current: 71 m³/s',
    },
  },
  {
    id: 'energy', label: 'Energy Generation', value: '241', unit: 'MW', trend: '2.1%',
    sub: 'last 24 hour avg', pointer: 72, scale: ['Low', 'Med', 'Good'], variant: 'green', icon: '⚡',
    info: {
      body: [
        'Plant-wide active power output across all online units.',
        'Limited by available head, inflow and grid dispatch.',
      ],
      source: 'CHP SCADA power meters (real-time).',
    },
    ranges: {
      title: 'Generation Ranges',
      rows: [['LOW', '0 – 150 MW'], ['MED', '150 – 280 MW'], ['GOOD', '280 – 336 MW']],
      footer: 'Capacity: 336 MW · Current: 241 MW',
    },
  },
  {
    id: 'energyExp', label: 'Energy Generation Expected', value: '111', unit: 'MW',
    sub: 'forecast', pointer: 45, scale: ['Low', 'Med', 'High'], variant: 'amber', icon: '📊',
    info: {
      body: ['Forecast plant output for the selected horizon from the HFS-LSTM model.'],
      source: 'HFS-LSTM v1.0 forecast (hourly update).',
    },
    ranges: {
      title: 'Expected Output Ranges',
      rows: [['LOW', '< 100 MW'], ['MED', '100 – 250 MW'], ['HIGH', '> 250 MW']],
      footer: 'Forecast: 111 MW',
    },
  },
  {
    id: 'risk', label: 'Water Risk Alert', value: 'Level 2', unit: '', badge: 'Moderate',
    sub: 'last 6 hour avg', pointer: 40, scale: ['Low', 'Med', 'High', 'Severe'], variant: 'red', icon: '⚠️',
    info: {
      body: ['Composite operational risk combining reservoir level, inflow trend and rainfall outlook.'],
      source: 'HFS rule-engine + NCHM advisories.',
    },
    ranges: {
      title: 'Risk Levels',
      rows: [['LOW', 'Level 1'], ['MED', 'Level 2'], ['HIGH', 'Level 3'], ['SEVERE', 'Level 4']],
      footer: 'Current: Level 2 (Moderate)',
    },
  },
]







// ---------------- 7-DAY FORECAST (chart) ----------------
export const weekForecast = [
  { day: 'Today', inflow: 71, generation: 241 },
  { day: '+1', inflow: 90, generation: 260 },
  { day: '+2', inflow: 120, generation: 290 },
  { day: '+3', inflow: 150, generation: 320 },
  { day: '+4', inflow: 130, generation: 300 },
  { day: '+5', inflow: 100, generation: 270 },
  { day: '+6', inflow: 85, generation: 255 },
]

// ---------------- FORECAST SUMMARY (table) ----------------
export const forecastSummary = [
  { period: 'Today', volume: '6.1 MCM', risk: 'Moderate', energy: '5,768 MWh' },
  { period: '+1', volume: '6.4 MCM', risk: 'Moderate', energy: '6,030 MWh' },
  { period: '+2', volume: '6.9 MCM', risk: 'High', energy: '6,440 MWh' },
  { period: '+3', volume: '7.3 MCM', risk: 'High', energy: '6,720 MWh' },
  { period: '+4', volume: '6.8 MCM', risk: 'Moderate', energy: '6,260 MWh' },
  { period: '+5', volume: '6.5 MCM', risk: 'Low', energy: '6,080 MWh' },
  { period: '+6', volume: '6.2 MCM', risk: 'Low', energy: '5,900 MWh' },
]

// ---------------- NAVBAR ----------------
export const navMenu = [
  { label: 'Dashboard', to: '#' },
  { label: 'Sensors & Data', children: ['Meteorological Data', 'Hydrological Data', 'Operational Data'] },
  { label: 'Plant Operations', children: ['Energy Generation', 'Turbine Management', 'Dam Storage'] },
  { label: 'Forecast', children: ['Inflow Forecast', 'Weather Forecast', 'Energy Forecast'] },
  { label: 'Alert & Notification', to: '#' },
  { label: 'Report', to: '#' },
]
// ---------------- PLANT PANEL (Chukha HPP) ----------------
export const plantMetrics = {
  'Real-time': [
    ['Inflow', '71 m³/s'],
    ['Outflow', '68 m³/s'],
    ['Reservoir Level', '121 MASL'],
    ['Power Output', '241 MW'],
  ],
  'Forecast': [
    ['Inflow', '90 m³/s'],
    ['Outflow', '72 m³/s'],
    ['Reservoir Level', '122 MASL'],
    ['Power Output', '260 MW'],
  ],
  'Historical': [
    ['Avg Inflow', '85 m³/s'],
    ['Avg Outflow', '80 m³/s'],
    ['Peak Level', '124 MASL'],
    ['Avg Power', '255 MW'],
  ],
  'Power Generation': [
    ['Current', '241 MW'],
    ['Capacity', '336 MW'],
    ['Load Factor', '72 %'],
    ['Units Online', '3 / 4'],
  ],
}

export const subCatchment = [
  ['Inflow', '42 m³/s'],
  ['Discharge', '38 m³/s'],
]