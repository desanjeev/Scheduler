/* ── Scheduler data + helpers ─────────────────────────────────── */

const TODAY = new Date(2026, 3, 22); // April 22, 2026 (Wed)

const TECHS = [
  // Technicians (15)
  { id: 'BP', name: 'Baveo Plika',     role: 'Lead Technician', kind: 'tech', color: '#0E7490', office: 'Swivl HQ · Downtown',   skills: ['HVAC', 'Plumbing', 'Lead'] },
  { id: 'BN', name: 'Brandon Nguyen',  role: 'Sr. Technician',  kind: 'tech', color: '#15803D', office: 'North Depot · Ridgeway', skills: ['Landscaping', 'Tree Service'] },
  { id: 'MC', name: 'Maya Carter',     role: 'Technician',      kind: 'tech', color: '#BE185D', office: 'Swivl HQ · Downtown',   skills: ['Tree Service', 'Pruning'] },
  { id: 'DP', name: 'Dev Patel',       role: 'Sr. Technician',  kind: 'tech', color: '#6D28D9', office: 'North Depot · Ridgeway', skills: ['Paving', 'Excavation'] },
  { id: 'SH', name: 'Sasha Hall',      role: 'Technician',      kind: 'tech', color: '#0369A1', office: 'Swivl HQ · Downtown',   skills: ['Gutter', 'Roofing'] },
  { id: 'RO', name: 'Rafael Ortega',   role: 'Sr. Technician',  kind: 'tech', color: '#047857', office: 'Swivl HQ · Downtown',   skills: ['HVAC', 'Electrical'] },
  { id: 'LN', name: 'Lena Novak',      role: 'Technician',      kind: 'tech', color: '#7C3AED', office: 'North Depot · Ridgeway', skills: ['Mulch', 'Lawn Care'] },
  { id: 'JK', name: 'Jaxon Kim',       role: 'Jr. Technician',  kind: 'tech', color: '#DB2777', office: 'Swivl HQ · Downtown',   skills: ['Lawn Care', 'Pruning'] },
  { id: 'AD', name: 'Amelia Doyle',    role: 'Technician',      kind: 'tech', color: '#2563EB', office: 'North Depot · Ridgeway', skills: ['Hedge', 'Gutter', 'Tree'] },
  { id: 'TM', name: 'Terrence Mbeki',  role: 'Sr. Technician',  kind: 'tech', color: '#B91C1C', office: 'Swivl HQ · Downtown',   skills: ['Full Service', 'Landscaping'] },
  { id: 'OK', name: 'Olivia Kowalski', role: 'Technician',      kind: 'tech', color: '#CA8A04', office: 'North Depot · Ridgeway', skills: ['Mowing', 'Lawn Care'] },
  { id: 'PV', name: 'Priya Venkat',    role: 'Sr. Technician',  kind: 'tech', color: '#0891B2', office: 'Swivl HQ · Downtown',   skills: ['Irrigation', 'Sprinkler'] },
  { id: 'NF', name: 'Noah Fischer',    role: 'Technician',      kind: 'tech', color: '#4D7C0F', office: 'Swivl HQ · Downtown',   skills: ['Plumbing', 'Water Heater'] },
  { id: 'ZK', name: 'Zara Kaleem',     role: 'Jr. Technician',  kind: 'tech', color: '#EA580C', office: 'North Depot · Ridgeway', skills: ['Striping', 'Lawn Care'] },
  { id: 'EM', name: 'Eli Marchetti',   role: 'Technician',      kind: 'tech', color: '#4338CA', office: 'Swivl HQ · Downtown',   skills: ['Full Service', 'Irrigation'] },

  // Sub-contractors (10)
  { id: 'AR', name: 'Avenue Ramirez',  role: 'Sub-contractor',  kind: 'sub',  color: '#B45309', office: 'GreenCo Landscaping',   skills: ['Landscaping', 'Lawn Care'] },
  { id: 'LR', name: 'Luca Romano',     role: 'Sub-contractor',  kind: 'sub',  color: '#C2410C', office: 'Romano & Sons',          skills: ['Striping', 'Masonry'] },
  { id: 'KT', name: 'Kira Tanaka',     role: 'Sub-contractor',  kind: 'sub',  color: '#9333EA', office: 'Tanaka Irrigation',      skills: ['Irrigation', 'Sprinkler'] },
  { id: 'HO', name: 'Hector Okafor',   role: 'Sub-contractor',  kind: 'sub',  color: '#065F46', office: 'Okafor Hardscapes',      skills: ['Hardscaping', 'Masonry'] },
  { id: 'SV', name: 'Sienna Vargas',   role: 'Sub-contractor',  kind: 'sub',  color: '#A16207', office: 'Vargas Tree Care',       skills: ['Tree Service', 'Storm Cleanup'] },
  { id: 'MB', name: 'Mateo Barros',    role: 'Sub-contractor',  kind: 'sub',  color: '#9F1239', office: 'Barros Masonry',         skills: ['Masonry', 'Chimney'] },
  { id: 'IC', name: 'Ingrid Chen',     role: 'Sub-contractor',  kind: 'sub',  color: '#1D4ED8', office: 'Chen Design Build',      skills: ['Design', 'Consultation'] },
  { id: 'FA', name: 'Finn Abernathy',  role: 'Sub-contractor',  kind: 'sub',  color: '#BE123C', office: 'Abernathy Electrical',   skills: ['Electrical', 'Panel'] },
  { id: 'DG', name: 'Diego Guzmán',    role: 'Sub-contractor',  kind: 'sub',  color: '#7E22CE', office: 'Guzmán Plumbing',        skills: ['Plumbing', 'Water Heater'] },
  { id: 'NR', name: 'Nadia Rousseau',  role: 'Sub-contractor',  kind: 'sub',  color: '#0F766E', office: 'Rousseau Fencing',       skills: ['Fencing', 'Gate'] },
];

const TASKS = [
  // ── Apr 20 (Mon) ──
  { id: 'TS234201', title: 'Water Heater Installation', tech: 'BP', date: '2026-04-20', start: 8,    dur: 2,    status: 'closed',     location: 'Riverton',    driveMin: 12, driveMi: 3.6 },
  { id: 'TS234202', title: 'HVAC Tune-up',              tech: 'BP', date: '2026-04-20', start: 13,   dur: 1.5,  status: 'closed',     location: 'Hedge Hollow',driveMin: 22, driveMi: 6.7 },
  { id: 'TS234203', title: 'Tree Pruning',              tech: 'MC', date: '2026-04-20', start: 9,    dur: 2,    status: 'closed',     location: 'Kemper',      driveMin: 9,  driveMi: 2.8 },
  { id: 'TS234204', title: 'Weekly Lawn Service',       tech: 'AR', date: '2026-04-20', start: 8.5,  dur: 1.5,  status: 'closed',     location: 'Smith Res.',  driveMin: 14, driveMi: 4.2 },
  { id: 'TS234205', title: 'Sprinkler Repair',          tech: 'AR', date: '2026-04-20', start: 11,   dur: 1.25, status: 'missed',     location: 'Davis Home',  driveMin: 18, driveMi: 5.5 },
  { id: 'TS234206', title: 'Hedge Trimming',            tech: 'BN', date: '2026-04-20', start: 14,   dur: 1,    status: 'closed',     location: 'Wexford',     driveMin: 11, driveMi: 3.1 },
  { id: 'TS234207', title: 'Parking Edge Work',         tech: 'DP', date: '2026-04-20', start: 9,    dur: 2,    status: 'closed',     location: 'Acme Warehouse', driveMin: 25, driveMi: 7.8 },
  { id: 'TS234208', title: 'Lawn Striping',             tech: 'LR', date: '2026-04-20', start: 10,   dur: 1.5,  status: 'closed',     location: 'Oakridge',    driveMin: 8,  driveMi: 2.4 },

  // ── Apr 21 (Tue) ──
  { id: 'TS234210', title: 'Common-area Mowing',        tech: 'BP', date: '2026-04-21', start: 8,    dur: 2,    status: 'closed',     location: 'Riverton HOA',  driveMin: 12, driveMi: 3.6 },
  { id: 'TS234211', title: 'HOA Site Walk',             tech: 'BP', date: '2026-04-21', start: 14,   dur: 1,    status: 'closed',     location: 'Pelton Plaza',  driveMin: 19, driveMi: 5.8 },
  { id: 'TS234212', title: 'Parking Edge Work',         tech: 'AR', date: '2026-04-21', start: 9,    dur: 2,    status: 'closed',     location: 'Acme Warehouse',driveMin: 25, driveMi: 7.8 },
  { id: 'TS234213', title: 'Sprinkler Check',           tech: 'AR', date: '2026-04-21', start: 13,   dur: 1.5,  status: 'missed',     location: 'Davis Home',    driveMin: 18, driveMi: 5.5 },
  { id: 'TS234214', title: 'Mulch Top-up',              tech: 'BN', date: '2026-04-21', start: 11,   dur: 2,    status: 'closed',     location: 'Ashby Ave',     driveMin: 7,  driveMi: 2.1 },
  { id: 'TS234215', title: 'Front Yard Service',        tech: 'MC', date: '2026-04-21', start: 9.5,  dur: 1.5,  status: 'closed',     location: 'Johnson Res.',  driveMin: 14, driveMi: 4.1 },
  { id: 'TS234216', title: 'Punch-list Walk',           tech: 'MC', date: '2026-04-21', start: 14,   dur: 1,    status: 'closed',     location: 'Kemper',        driveMin: 9,  driveMi: 2.8 },
  { id: 'TS234217', title: 'Full Landscape Service',    tech: 'DP', date: '2026-04-21', start: 9,    dur: 3,    status: 'closed',     location: 'Pine Creek',    driveMin: 33, driveMi: 10.2 },
  { id: 'TS234218', title: 'Lawn Striping',             tech: 'LR', date: '2026-04-21', start: 10,   dur: 1.5,  status: 'closed',     location: 'Oakridge',      driveMin: 8,  driveMi: 2.4 },

  // ── Apr 22 (Wed) — TODAY — the showcase day ──
  { id: 'TS234220', title: 'Water Heater Installation', tech: 'BP', date: '2026-04-22', start: 8,    dur: 1.5,  status: 'clocked-out',location: 'Riverton HOA',  driveMin: 12, driveMi: 3.6 },
  { id: 'TS234221', title: 'Sprinkler Commissioning',   tech: 'BP', date: '2026-04-22', start: 10,   dur: 2,    status: 'clocked-in', location: 'Greenfield',    driveMin: 16, driveMi: 4.9, flexStart: 9,  flexEnd: 14 },
  { id: 'TS234222', title: 'Seasonal Cleanup',          tech: 'BP', date: '2026-04-22', start: 14,   dur: 2,    status: 'upcoming',   location: 'Berkshire',     driveMin: 21, driveMi: 6.4, flexStart: 13, flexEnd: 18 },

  { id: 'TS234223', title: 'Weekly Trim',               tech: 'AR', date: '2026-04-22', start: 8,    dur: 1.5,  status: 'closed',     location: 'Smith Res.',    driveMin: 14, driveMi: 4.2 },
  { id: 'TS234224', title: 'HVAC Service Call',         tech: 'AR', date: '2026-04-22', start: 11,   dur: 1.5,  status: 'awaiting',   location: 'Lakeview',      driveMin: 38, driveMi: 11.5, flexStart: 10, flexEnd: 16 },
  { id: 'TS234225', title: 'Tree Removal',              tech: 'AR', date: '2026-04-22', start: 14,   dur: 3,    status: 'upcoming',   location: 'Oaks Estate',   driveMin: 17, driveMi: 5.2, flexStart: 14, flexEnd: 19 },

  { id: 'TS234226', title: 'Seasonal Cleanup',          tech: 'BN', date: '2026-04-22', start: 9,    dur: 2.5,  status: 'clocked-in', location: 'Berkshire',     driveMin: 11, driveMi: 3.3 },
  { id: 'TS234227', title: 'Emergency Sprinkler Fix',   tech: 'BN', date: '2026-04-22', start: 13,   dur: 1,    status: 'canceled',   location: 'Davis Home',    driveMin: 18, driveMi: 5.5 },
  { id: 'TS234228', title: 'Hedge Trimming',            tech: 'BN', date: '2026-04-22', start: 15,   dur: 1.5,  status: 'upcoming',   location: 'Wexford',       driveMin: 11, driveMi: 3.1, flexStart: 13, flexEnd: 18 },

  { id: 'TS234229', title: 'Tree Service',              tech: 'MC', date: '2026-04-22', start: 9,    dur: 2,    status: 'clocked-out',location: 'Oaks Estate',   driveMin: 14, driveMi: 4.3 },
  { id: 'TS234230', title: 'Fence Inspection',          tech: 'MC', date: '2026-04-22', start: 12,   dur: 1,    status: 'awaiting',   location: 'Kemper',        driveMin: 9,  driveMi: 2.8 },
  { id: 'TS234231', title: 'Turf Aeration',             tech: 'MC', date: '2026-04-22', start: 14,   dur: 2,    status: 'upcoming',   location: 'Greenfield',    driveMin: 16, driveMi: 4.9, flexStart: 12, flexEnd: 18 },

  { id: 'TS234232', title: 'Gutter Clean',              tech: 'DP', date: '2026-04-22', start: 10,   dur: 2,    status: 'clocked-in', location: 'Berkshire',     driveMin: 11, driveMi: 3.3 },
  { id: 'TS234233', title: 'Full Service',              tech: 'DP', date: '2026-04-22', start: 13,   dur: 3,    status: 'upcoming',   location: 'Pine Creek',    driveMin: 33, driveMi: 10.2 },

  { id: 'TS234234', title: 'Water Heater Installation', tech: 'LR', date: '2026-04-22', start: 9,    dur: 1.5,  status: 'upcoming',   location: 'Downtown',      driveMin: 8,  driveMi: 3.1 },
  { id: 'TS234235', title: 'Fence Repair',              tech: 'LR', date: '2026-04-22', start: 11,   dur: 2,    status: 'open',       location: 'Summit Ridge',  driveMin: 24, driveMi: 7.3, flexStart: 9,  flexEnd: 17 },
  { id: 'TS234236', title: 'Lawn Striping',             tech: 'LR', date: '2026-04-22', start: 14,   dur: 1.5,  status: 'upcoming',   location: 'Oakridge',      driveMin: 8,  driveMi: 2.4 },

  { id: 'TS234237', title: 'Gutter Clean',              tech: 'SH', date: '2026-04-22', start: 8,    dur: 1.5,  status: 'clocked-out',location: 'Westfield',     driveMin: 10, driveMi: 3.0 },
  { id: 'TS234238', title: 'Emergency Call',            tech: 'SH', date: '2026-04-22', start: 10.5, dur: 2,    status: 'clocked-in', location: 'Lakeview',      driveMin: 22, driveMi: 6.5 },
  { id: 'TS234239', title: 'Tree Pruning',              tech: 'SH', date: '2026-04-22', start: 14,   dur: 2,    status: 'upcoming',   location: 'Kemper',        driveMin: 9,  driveMi: 2.8, flexStart: 14, flexEnd: 19 },

  { id: 'TS234280', title: 'Irrigation Tune-up',        tech: 'KT', date: '2026-04-22', start: 9,    dur: 2,    status: 'clocked-in', location: 'Elmhurst Park', driveMin: 14, driveMi: 4.2 },
  { id: 'TS234281', title: 'Sprinkler Install',         tech: 'KT', date: '2026-04-22', start: 13,   dur: 3,    status: 'upcoming',   location: 'Brookline HOA', driveMin: 20, driveMi: 6.1 },

  // New technicians — Apr 22
  { id: 'TS234282', title: 'HVAC Tune-up',              tech: 'RO', date: '2026-04-22', start: 8,    dur: 2,    status: 'clocked-out',location: 'Brookvale',     driveMin: 11, driveMi: 3.4 },
  { id: 'TS234283', title: 'Emergency Repair',          tech: 'RO', date: '2026-04-22', start: 11,   dur: 1.5,  status: 'clocked-in', location: 'Hedge Hollow',  driveMin: 22, driveMi: 6.7 },
  { id: 'TS234284', title: 'Roof Inspection',           tech: 'RO', date: '2026-04-22', start: 14,   dur: 2,    status: 'upcoming',   location: 'Dover Res.',    driveMin: 16, driveMi: 4.9 },

  { id: 'TS234285', title: 'Mulch Delivery',            tech: 'LN', date: '2026-04-22', start: 9,    dur: 1.5,  status: 'clocked-in', location: 'Riverton',      driveMin: 12, driveMi: 3.6 },
  { id: 'TS234286', title: 'Lawn Service',              tech: 'LN', date: '2026-04-22', start: 12,   dur: 2,    status: 'upcoming',   location: 'Maple Glen',    driveMin: 9,  driveMi: 2.8 },
  { id: 'TS234287', title: 'Seasonal Prep',             tech: 'LN', date: '2026-04-22', start: 15,   dur: 1,    status: 'upcoming',   location: 'Oakridge',      driveMin: 8,  driveMi: 2.4 },

  { id: 'TS234288', title: 'Punch-list Walk',           tech: 'JK', date: '2026-04-22', start: 10,   dur: 1,    status: 'awaiting',   location: 'Kemper',        driveMin: 9,  driveMi: 2.8 },
  { id: 'TS234289', title: 'Front Yard Service',        tech: 'JK', date: '2026-04-22', start: 13,   dur: 2,    status: 'upcoming',   location: 'Johnson Res.',  driveMin: 14, driveMi: 4.1, flexStart: 11, flexEnd: 17 },

  { id: 'TS234290', title: 'Gutter Clean',              tech: 'AD', date: '2026-04-22', start: 8.5,  dur: 1.5,  status: 'clocked-out',location: 'Westfield',     driveMin: 10, driveMi: 3.0 },
  { id: 'TS234291', title: 'Hedge Trimming',            tech: 'AD', date: '2026-04-22', start: 11,   dur: 1.5,  status: 'clocked-in', location: 'Wexford',       driveMin: 11, driveMi: 3.1 },
  { id: 'TS234292', title: 'Tree Pruning',              tech: 'AD', date: '2026-04-22', start: 14,   dur: 2,    status: 'upcoming',   location: 'Oaks Estate',   driveMin: 17, driveMi: 5.2 },

  { id: 'TS234293', title: 'Full Landscape Service',    tech: 'TM', date: '2026-04-22', start: 9,    dur: 3,    status: 'clocked-in', location: 'Pine Creek',    driveMin: 33, driveMi: 10.2 },
  { id: 'TS234294', title: 'Turf Aeration',             tech: 'TM', date: '2026-04-22', start: 13.5, dur: 2,    status: 'upcoming',   location: 'Greenfield',    driveMin: 16, driveMi: 4.9 },

  { id: 'TS234295', title: 'Site Walk',                 tech: 'OK', date: '2026-04-22', start: 10,   dur: 1,    status: 'awaiting',   location: 'Ashby Ave',     driveMin: 7,  driveMi: 2.1 },
  { id: 'TS234296', title: 'Weekly Mowing',             tech: 'OK', date: '2026-04-22', start: 12,   dur: 2,    status: 'upcoming',   location: 'Riverton HOA',  driveMin: 12, driveMi: 3.6 },

  { id: 'TS234297', title: 'Sprinkler Commissioning',   tech: 'PV', date: '2026-04-22', start: 8,    dur: 2,    status: 'clocked-out',location: 'Greenfield',    driveMin: 16, driveMi: 4.9 },
  { id: 'TS234298', title: 'HOA Site Walk',             tech: 'PV', date: '2026-04-22', start: 11,   dur: 1,    status: 'clocked-in', location: 'Pelton Plaza',  driveMin: 19, driveMi: 5.8 },
  { id: 'TS234299', title: 'Seasonal Cleanup',          tech: 'PV', date: '2026-04-22', start: 14,   dur: 2,    status: 'upcoming',   location: 'Berkshire',     driveMin: 21, driveMi: 6.4 },

  { id: 'TS234300', title: 'Water Heater Swap',         tech: 'NF', date: '2026-04-22', start: 9,    dur: 2.5,  status: 'clocked-in', location: 'Westfield',     driveMin: 10, driveMi: 3.0 },
  { id: 'TS234301', title: 'Emergency Call',            tech: 'NF', date: '2026-04-22', start: 13,   dur: 1.5,  status: 'open',       location: 'Downtown HQ',   driveMin: 8,  driveMi: 3.1 },

  { id: 'TS234302', title: 'Lawn Striping',             tech: 'ZK', date: '2026-04-22', start: 10,   dur: 1.5,  status: 'awaiting',   location: 'Oakridge',      driveMin: 8,  driveMi: 2.4 },
  { id: 'TS234303', title: 'Hedge Trimming',            tech: 'ZK', date: '2026-04-22', start: 14,   dur: 1.5,  status: 'upcoming',   location: 'Wexford',       driveMin: 11, driveMi: 3.1 },

  { id: 'TS234304', title: 'Full Service',              tech: 'EM', date: '2026-04-22', start: 9,    dur: 3,    status: 'clocked-in', location: 'Maple Glen',    driveMin: 9,  driveMi: 2.8 },
  { id: 'TS234305', title: 'Gutter Clean',              tech: 'EM', date: '2026-04-22', start: 14,   dur: 1.5,  status: 'upcoming',   location: 'Dover Res.',    driveMin: 16, driveMi: 4.9 },

  // New sub-contractors — Apr 22
  { id: 'TS234306', title: 'Retaining Wall Build',      tech: 'HO', date: '2026-04-22', start: 8,    dur: 4,    status: 'clocked-in', location: 'Brookvale',     driveMin: 11, driveMi: 3.4 },
  { id: 'TS234307', title: 'Site Walk',                 tech: 'HO', date: '2026-04-22', start: 14,   dur: 1,    status: 'upcoming',   location: 'Summit Ridge',  driveMin: 24, driveMi: 7.3 },

  { id: 'TS234308', title: 'Tree Assessment',           tech: 'SV', date: '2026-04-22', start: 9,    dur: 1.5,  status: 'clocked-out',location: 'Oaks Estate',   driveMin: 17, driveMi: 5.2 },
  { id: 'TS234309', title: 'Storm Damage Cleanup',      tech: 'SV', date: '2026-04-22', start: 12,   dur: 3,    status: 'clocked-in', location: 'Lakeview',      driveMin: 38, driveMi: 11.5 },

  { id: 'TS234310', title: 'Stone Patio Install',       tech: 'MB', date: '2026-04-22', start: 8,    dur: 4,    status: 'clocked-in', location: 'Pine Creek',    driveMin: 33, driveMi: 10.2 },
  { id: 'TS234311', title: 'Chimney Repair',            tech: 'MB', date: '2026-04-22', start: 14,   dur: 2,    status: 'upcoming',   location: 'Dover Res.',    driveMin: 16, driveMi: 4.9 },

  { id: 'TS234312', title: 'Design Consultation',       tech: 'IC', date: '2026-04-22', start: 10,   dur: 2,    status: 'awaiting',   location: 'New Client',    driveMin: 20, driveMi: 6.0 },
  { id: 'TS234313', title: 'Site Measurement',          tech: 'IC', date: '2026-04-22', start: 13,   dur: 1.5,  status: 'upcoming',   location: 'Greenfield',    driveMin: 16, driveMi: 4.9 },

  { id: 'TS234314', title: 'Panel Upgrade',             tech: 'FA', date: '2026-04-22', start: 9,    dur: 3,    status: 'clocked-in', location: 'Berkshire',     driveMin: 21, driveMi: 6.4 },
  { id: 'TS234315', title: 'Outlet Install',            tech: 'FA', date: '2026-04-22', start: 14,   dur: 1,    status: 'upcoming',   location: 'Kemper',        driveMin: 9,  driveMi: 2.8 },

  { id: 'TS234316', title: 'Main Line Repair',          tech: 'DG', date: '2026-04-22', start: 8,    dur: 3,    status: 'clocked-out',location: 'Riverton',      driveMin: 12, driveMi: 3.6 },
  { id: 'TS234317', title: 'Water Heater Install',      tech: 'DG', date: '2026-04-22', start: 13,   dur: 2.5,  status: 'upcoming',   location: 'Downtown',      driveMin: 8,  driveMi: 3.1 },

  { id: 'TS234318', title: 'Fence Install',             tech: 'NR', date: '2026-04-22', start: 9,    dur: 4,    status: 'clocked-in', location: 'Summit Ridge',  driveMin: 24, driveMi: 7.3 },
  { id: 'TS234319', title: 'Gate Repair',               tech: 'NR', date: '2026-04-22', start: 14.5, dur: 1.5,  status: 'upcoming',   location: 'Oaks Estate',   driveMin: 17, driveMi: 5.2 },

  // ── Apr 23 (Thu) ──
  { id: 'TS234240', title: 'HVAC Install',              tech: 'AR', date: '2026-04-23', start: 10,   dur: 3,    status: 'upcoming',   location: 'Pine Creek',    driveMin: 33, driveMi: 10.2 },
  { id: 'TS234241', title: 'Lawn Service',              tech: 'BN', date: '2026-04-23', start: 9,    dur: 1.5,  status: 'upcoming',   location: 'Ridgeway',      driveMin: 10, driveMi: 3.0 },
  { id: 'TS234242', title: 'Site Survey',               tech: 'BP', date: '2026-04-23', start: 11,   dur: 1,    status: 'upcoming',   location: 'Dover Res.',    driveMin: 16, driveMi: 4.9 },
  { id: 'TS234243', title: 'Gutter Clean',              tech: 'DP', date: '2026-04-23', start: 10,   dur: 2,    status: 'upcoming',   location: 'Berkshire',     driveMin: 11, driveMi: 3.3 },
  { id: 'TS234244', title: 'Fence Repair',              tech: 'MC', date: '2026-04-23', start: 9,    dur: 2,    status: 'open',       location: 'Summit Ridge',  driveMin: 24, driveMi: 7.3 },

  // ── Apr 24 (Fri) ──
  { id: 'TS234250', title: 'Weekly Mowing',             tech: 'BP', date: '2026-04-24', start: 8,    dur: 2,    status: 'upcoming',   location: 'Riverton',      driveMin: 12, driveMi: 3.6 },
  { id: 'TS234251', title: 'Full Service',              tech: 'AR', date: '2026-04-24', start: 10,   dur: 2,    status: 'upcoming',   location: 'Maple Glen',    driveMin: 9,  driveMi: 2.8 },
  { id: 'TS234252', title: 'Greenfield Care',           tech: 'BN', date: '2026-04-24', start: 11,   dur: 1.5,  status: 'upcoming',   location: 'Greenfield',    driveMin: 16, driveMi: 4.9 },
  { id: 'TS234253', title: 'HOA Walk',                  tech: 'MC', date: '2026-04-24', start: 9,    dur: 1,    status: 'upcoming',   location: 'Wexford',       driveMin: 11, driveMi: 3.1 },
  { id: 'TS234254', title: 'Fence Repair',              tech: 'LR', date: '2026-04-24', start: 11,   dur: 2,    status: 'upcoming',   location: 'Summit Ridge',  driveMin: 24, driveMi: 7.3 },
  { id: 'TS234255', title: 'Irrigation Check',          tech: 'DP', date: '2026-04-24', start: 14,   dur: 1,    status: 'upcoming',   location: 'Lakeview',      driveMin: 38, driveMi: 11.5 },

  // ── Other Apr days (sparser for month view) ──
  { id: 'TS234260', title: 'Emergency Call',            tech: 'AR', date: '2026-04-26', start: 10,   dur: 2,    status: 'open',       location: 'Downtown HQ',   driveMin: 8,  driveMi: 3.1 },
  { id: 'TS234261', title: 'Site Survey',               tech: 'BP', date: '2026-04-28', start: 9,    dur: 1.5,  status: 'upcoming',   location: 'New Branch',    driveMin: 14, driveMi: 4.3 },
  { id: 'TS234262', title: 'HVAC Service',              tech: 'AR', date: '2026-04-29', start: 10,   dur: 2,    status: 'upcoming',   location: 'Smith Res.',    driveMin: 14, driveMi: 4.2 },
  { id: 'TS234263', title: 'Install Quote',             tech: 'BN', date: '2026-04-30', start: 11,   dur: 1,    status: 'open',       location: 'New Client',    driveMin: 20, driveMi: 6.0 },
  { id: 'TS234264', title: 'Monthly Service',           tech: 'BP', date: '2026-04-07', start: 9,    dur: 2,    status: 'closed',     location: 'Lakeside HOA',  driveMin: 22, driveMi: 6.8 },
  { id: 'TS234265', title: 'Repair Visit',              tech: 'AR', date: '2026-04-10', start: 13,   dur: 1,    status: 'canceled',   location: 'Maple Glen',    driveMin: 9,  driveMi: 2.8 },
  { id: 'TS234266', title: 'HVAC Check',                tech: 'BP', date: '2026-04-14', start: 11,   dur: 2,    status: 'closed',     location: 'Summit Ridge',  driveMin: 24, driveMi: 7.3 },
  { id: 'TS234267', title: 'Tree Removal',              tech: 'BN', date: '2026-04-15', start: 10,   dur: 4,    status: 'closed',     location: 'Brookline',     driveMin: 15, driveMi: 4.6 },

  // ── Apr 22 — Missed tasks (assigned but never clocked in) ──
  { id: 'TS234320', title: 'Lawn Mowing',             tech: 'ZK', date: '2026-04-22', start: 8,    dur: 1.5,  status: 'missed', location: 'Riverton HOA',  driveMin: 12, driveMi: 3.6 },
  { id: 'TS234321', title: 'Sprinkler Repair',         tech: 'OK', date: '2026-04-22', start: 9,    dur: 1,    status: 'missed', location: 'Davis Home',    driveMin: 18, driveMi: 5.5 },
  { id: 'TS234322', title: 'Gutter Inspection',        tech: 'JK', date: '2026-04-22', start: 10,   dur: 1,    status: 'missed', location: 'Westfield',     driveMin: 10, driveMi: 3.0 },
  { id: 'TS234323', title: 'Hedge Trimming',           tech: 'LN', date: '2026-04-22', start: 11,   dur: 1.5,  status: 'missed', location: 'Wexford',       driveMin: 11, driveMi: 3.1 },

  // ── Unassigned (tech: null) ──
  { id: 'TS234270', title: 'Hedge Trimming',            tech: null, date: '2026-04-22', start: 9.5,  dur: 1.5,  status: 'unassigned', location: 'Johnson Res.',  driveMin: 14, driveMi: 4.1 },
  { id: 'TS234271', title: 'Punch-list Walk',           tech: null, date: '2026-04-22', start: 10,   dur: 1,    status: 'unassigned', location: 'Berkshire',     driveMin: 11, driveMi: 3.3 },
  { id: 'TS234272', title: 'Sprinkler Repair',          tech: null, date: '2026-04-22', start: 11,   dur: 1,    status: 'unassigned', location: 'Davis Home',    driveMin: 18, driveMi: 5.5 },
  { id: 'TS234273', title: 'Common-area Mow',           tech: null, date: '2026-04-22', start: 13,   dur: 2,    status: 'unassigned', location: 'Riverton HOA',  driveMin: 12, driveMi: 3.6 },
  { id: 'TS234274', title: 'Gutter Clean',              tech: null, date: '2026-04-22', start: 14.5, dur: 1.5,  status: 'unassigned', location: 'Pelton Plaza',  driveMin: 19, driveMi: 5.8 },
  { id: 'TS234275', title: 'Turf Aeration',             tech: null, date: '2026-04-22', start: 15,   dur: 1,    status: 'unassigned', location: 'Greenfield',    driveMin: 16, driveMi: 4.9 },
  // Other days (so Week view also shows content)
  { id: 'TS234276', title: 'Fence Repair',              tech: null, date: '2026-04-23', start: 9,    dur: 2,    status: 'unassigned', location: 'Summit Ridge',  driveMin: 24, driveMi: 7.3 },
  { id: 'TS234277', title: 'Tree Trimming',             tech: null, date: '2026-04-21', start: 10,   dur: 1.5,  status: 'unassigned', location: 'Maple Glen',    driveMin: 9,  driveMi: 2.8 },
  { id: 'TS234278', title: 'Irrigation Check',          tech: null, date: '2026-04-24', start: 11,   dur: 1,    status: 'unassigned', location: 'Lakeview',      driveMin: 38, driveMi: 11.5 },
];

/* ── Status palette (teal-based, matches screenshot/Figma card) ──
   Each status has: bg (card surface), ink (primary text), acc (icon tile/ID),
   tile (icon tile fill), tileInk (icon color inside tile).
*/
const STATUS = {
  'upcoming':    { label: 'Upcoming',    bg: '#ECFEFF', ink: '#083344', acc: '#0E7490', tile: '#CFFAFE', tileInk: '#0E7490' },
  'awaiting':    { label: 'Awaiting Start', bg: '#FFFBEB', ink: '#451A03', acc: '#B45309', tile: '#FEF3C7', tileInk: '#B45309' },
  'clocked-in':  { label: 'Clocked-In',  bg: '#F0FDF4', ink: '#14532D', acc: '#15803D', tile: '#BBF7D0', tileInk: '#15803D' },
  'clocked-out': { label: 'Clocked-Out', bg: '#EEF2FF', ink: '#1E1B4B', acc: '#4338CA', tile: '#E0E7FF', tileInk: '#4338CA' },
  'canceled':    { label: 'Canceled',    bg: '#FAFAFA', ink: '#27272A', acc: '#52525B', tile: '#E4E4E7', tileInk: '#3F3F46' },
  'missed':      { label: 'Missed',      bg: '#FEF2F2', ink: '#450A0A', acc: '#B91C1C', tile: '#FECACA', tileInk: '#B91C1C' },
  'closed':      { label: 'Closed',      bg: '#F4F4F5', ink: '#27272A', acc: '#52525B', tile: '#E4E4E7', tileInk: '#3F3F46' },
  'open':        { label: 'Open',        bg: '#F0F9FF', ink: '#082F49', acc: '#0369A1', tile: '#BAE6FD', tileInk: '#0369A1' },
  'unassigned':  { label: 'Un Assigned', bg: '#FFFFFF', ink: '#18181B', acc: '#71717A', tile: '#F4F4F5', tileInk: '#52525B' },
};

/* ── SVG icons for each status (filled glyph on tile) ── */
const STATUS_ICON = {
  'upcoming':    <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/></svg>,
  'awaiting':    <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M5 2h14M5 22h14M17 22v-4.2a2 2 0 0 0-.6-1.4L12 12l-4.4 4.4a2 2 0 0 0-.6 1.4V22M7 2v4.2a2 2 0 0 0 .6 1.4L12 12l4.4-4.4A2 2 0 0 0 17 6.2V2"/></svg>,
  'clocked-in':  <svg width="10" height="10" viewBox="0 0 24 24" fill="currentColor"><polygon points="7 4 20 12 7 20"/></svg>,
  'clocked-out': <svg width="10" height="10" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/></svg>,
  'canceled':    <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round"><path d="M18 6 6 18M6 6l12 12"/></svg>,
  'missed':      <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 8v5"/><circle cx="12" cy="16.5" r="0.5" fill="currentColor"/></svg>,
  'closed':      <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="m8 13 3 3 5-6"/></svg>,
  'open':        <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><circle cx="12" cy="12" r="9"/></svg>,
  'unassigned':  <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><line x1="19" y1="8" x2="19" y2="14"/><line x1="22" y1="11" x2="16" y2="11"/></svg>,
};

/* ── Helpers ── */
const pad = (n) => String(n).padStart(2, '0');
const fmtDate = (d) => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const sameDay = (a, b) => fmtDate(a) === fmtDate(b);
const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
const weekStart = (d) => { const x = new Date(d); const dow = x.getDay(); x.setDate(x.getDate() - (dow === 0 ? 6 : dow - 1)); return x; };

const fmtTime = (h) => {
  const hh = Math.floor(h), mm = Math.round((h - hh) * 60);
  const ap = hh >= 12 ? 'PM' : 'AM';
  const dh = hh > 12 ? hh - 12 : (hh === 0 ? 12 : hh);
  return dh + ':' + pad(mm) + ' ' + ap;
};
const fmtDur = (h) => {
  const hh = Math.floor(h), mm = Math.round((h - hh) * 60);
  if (hh && mm) return hh + 'h ' + mm + 'm';
  if (hh) return hh + ' hr';
  return mm + ' min';
};
const fmtRange = (start, dur) => fmtTime(start) + ' to ' + fmtTime(start + dur);

const MONTH_SHORT = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const MONTH_LONG  = ['January','February','March','April','May','June','July','August','September','October','November','December'];
const DOW_SHORT   = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];

/* Drive time / distance — derived from assigned tech + job location.
   Uses a deterministic hash so the same (techId, location) always returns
   the same drive values (feels real, and doesn't jitter across renders).
   When tech is null (unassigned), falls back to the task's stored values. */
function strHash(s) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = (h * 16777619) >>> 0; }
  return h;
}
function driveFor(task, techId) {
  const tid = techId === undefined ? task.tech : techId;
  if (!tid) {
    return { min: task.driveMin ?? 12, mi: task.driveMi ?? 3.5 };
  }
  const tech = TECHS.find(t => t.id === tid);
  const anchor = tech ? (tech.home || tech.office || tid) : tid;
  const loc = task.location || 'TBD';
  const h = strHash(anchor + '→' + loc);
  // 5..44 min, 1.2..13.0 mi — deterministic per pairing
  const min = 5 + (h % 40);
  const mi  = Math.round((1.2 + ((h >>> 3) % 118) / 10) * 10) / 10;
  return { min, mi };
}

/* Current tasks — App keeps this in sync with React state via setCurrentTasks
   so helpers below always read the live list. */
let CURRENT_TASKS = TASKS;
const setCurrentTasks = (list) => { CURRENT_TASKS = list; };
const tasksOn       = (d) => CURRENT_TASKS.filter(t => t.date === fmtDate(d)).sort((a,b) => a.start - b.start);
const tasksForTechOn= (id, d) => tasksOn(d).filter(t => t.tech === id);
const unassignedOn  = (d) => tasksOn(d).filter(t => !t.tech);
const missedTasks   = () => CURRENT_TASKS.filter(t => t.status === 'missed').sort((a,b) => a.start - b.start);
const openTasks     = () => CURRENT_TASKS.filter(t => t.status === 'open').sort((a,b) => a.start - b.start);

/* Time ↔ position helpers for drag/resize */
const FIRST_HOUR = 7;
const HOUR_COUNT = 12; // 7AM–7PM
const SNAP_MIN   = 15; // 15-min snap
const MIN_DUR    = 0.25; // 15 min
const snapHour = (h) => {
  const mins = Math.round(h * 60 / SNAP_MIN) * SNAP_MIN;
  return Math.max(FIRST_HOUR, Math.min(FIRST_HOUR + HOUR_COUNT, mins / 60));
};
const clampStart = (h, dur) => Math.max(FIRST_HOUR, Math.min(FIRST_HOUR + HOUR_COUNT - dur, h));
const nextTaskId = () => 'TS' + Math.floor(Math.random() * 900000 + 100000);

/* Ordinal date suffix (6th, 22nd…) */
const ord = (n) => {
  const s = ['th','st','nd','rd'], v = n % 100;
  return n + (s[(v-20)%10] || s[v] || s[0]);
};

/* ── Depot + per-location coordinates (Atlanta metro) ── */
const DEPOT = { lat: 33.7490, lng: -84.3880 }; // Swivl HQ — Atlanta, GA

const LOCATION_COORDS = {
  'Riverton':       { lat: 33.5726, lng: -84.4133 },
  'Riverton HOA':   { lat: 33.5760, lng: -84.4090 },
  'Hedge Hollow':   { lat: 33.8367, lng: -84.3644 },
  'Kemper':         { lat: 33.9784, lng: -84.6155 },
  'Smith Res.':     { lat: 33.8840, lng: -84.5144 },
  'Davis Home':     { lat: 33.7748, lng: -84.2963 },
  'Wexford':        { lat: 34.1015, lng: -84.5194 },
  'Acme Warehouse': { lat: 33.6407, lng: -84.4277 },
  'Oakridge':       { lat: 33.8076, lng: -84.1702 },
  'Pelton Plaza':   { lat: 33.7843, lng: -84.3832 },
  'Ashby Ave':      { lat: 33.7346, lng: -84.4205 },
  'Johnson Res.':   { lat: 33.8551, lng: -84.2172 },
  'Pine Creek':     { lat: 33.5440, lng: -84.2337 },
  'Greenfield':     { lat: 34.0754, lng: -84.2941 },
  'Berkshire':      { lat: 33.3969, lng: -84.5955 },
  'Lakeview':       { lat: 33.9296, lng: -84.3654 },
  'Oaks Estate':    { lat: 33.9526, lng: -84.5499 },
  'Westfield':      { lat: 33.9462, lng: -84.3346 },
  'Downtown':       { lat: 33.7490, lng: -84.3880 },
  'Summit Ridge':   { lat: 34.2370, lng: -84.4913 },
  'Elmhurst Park':  { lat: 33.6795, lng: -84.4394 },
  'Brookline HOA':  { lat: 34.0232, lng: -84.3616 },
  'Brookvale':      { lat: 33.8893, lng: -84.3082 },
  'Dover Res.':     { lat: 33.6534, lng: -84.4490 },
  'Maple Glen':     { lat: 33.9412, lng: -84.2135 },
  'Ridgeway':       { lat: 34.0289, lng: -84.1984 },
  'New Client':     { lat: 33.7900, lng: -84.3950 },
  'Downtown HQ':    { lat: 33.7520, lng: -84.3900 },
  'New Branch':     { lat: 33.8360, lng: -84.3820 },
  'Lakeside HOA':   { lat: 33.9300, lng: -84.3700 },
  'Brookline':      { lat: 34.0200, lng: -84.3600 },
};

/* Expose to window so other script files can reach it */
Object.assign(window, {
  TODAY, TECHS, TASKS, STATUS, STATUS_ICON,
  DEPOT, LOCATION_COORDS,
  pad, fmtDate, sameDay, addDays, weekStart,
  fmtTime, fmtDur, fmtRange,
  MONTH_SHORT, MONTH_LONG, DOW_SHORT,
  tasksOn, tasksForTechOn, unassignedOn, missedTasks, openTasks, ord,
  setCurrentTasks, snapHour, clampStart, nextTaskId,
  FIRST_HOUR, HOUR_COUNT, SNAP_MIN, MIN_DUR,
  driveFor,
});
