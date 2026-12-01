/**
 * All story data for the Data Engineering module.
 * Illustrative mock data shaped like production ride-hailing records. None of it
 * comes from Uber, Rapido, or any real company.
 */

/* ------------------------------------------------------------------ */
/* Act 1: Arjun's job hunt                                             */
/* ------------------------------------------------------------------ */

export const COMPANIES = [
  { name: 'TCS', role: 'Assistant System Engineer', tone: '#8ab4cc' },
  { name: 'Infosys', role: 'Systems Engineer', tone: '#9fd5b5' },
  { name: 'Capgemini', role: 'Analyst', tone: '#bec8c0' },
  { name: 'Deloitte', role: 'Analyst · Technology', tone: '#0dcf76' },
  { name: 'Google', role: 'Software Engineer, University Grad', tone: '#f2b544' },
  { name: 'Wipro', role: 'Project Engineer', tone: '#a9b8af' },
  { name: 'Accenture', role: 'Associate Software Engineer', tone: '#b9ffd9' },
  { name: 'Amazon', role: 'SDE I', tone: '#d3dcd4' },
];

/** July 2025 starts on a Tuesday. Calendar weeks start Monday. */
export const CAL_MONTH = 'July 2025';
export const CAL_FIRST_WEEKDAY = 1; // 0 = Mon
export const CAL_DAYS = 31;

export const INTERVIEWS = [
  { day: 7, company: 'Deloitte', time: '10:30 AM', place: 'HITEC City', first: true },
  { day: 9, company: 'TCS', time: '11:00 AM', place: 'Gachibowli' },
  { day: 11, company: 'Infosys', time: '2:00 PM', place: 'Pocharam' },
  { day: 15, company: 'Google', time: '9:30 AM', place: 'Financial Dist.' },
  { day: 17, company: 'Capgemini', time: '3:00 PM', place: 'Raidurg' },
  { day: 22, company: 'Accenture', time: '11:30 AM', place: 'Madhapur' },
];

/* ------------------------------------------------------------------ */
/* The trip (map-local coordinates, map is 1180 x 790)                 */
/* ------------------------------------------------------------------ */

export type Pt = [number, number];

export const MAP_W = 1180;
export const MAP_H = 790;

export const PLACES = {
  home: { p: [1052, 300] as Pt, label: 'Home', sub: 'Jubilee Hills' },
  autoStand: { p: [994, 352] as Pt, label: 'Auto stand' },
  jhBus: { p: [800, 500] as Pt, label: 'Jubilee Hills Bus Stop' },
  hitecBus: { p: [362, 332] as Pt, label: 'HITEC City Bus Stop' },
  office: { p: [206, 244] as Pt, label: 'Interview', sub: 'HITEC City' },
};

export type LegMode = 'walk' | 'auto' | 'bus';

export interface Leg {
  id: string;
  mode: LegMode;
  pts: Pt[];
  km: string;
  planned: { min: number; fare: string };
  actual: { min: number; fare: number };
}

export const LEGS: Leg[] = [
  {
    id: 'walk',
    mode: 'walk',
    pts: [PLACES.home.p, [1030, 318], PLACES.autoStand.p],
    km: '0.3 km',
    planned: { min: 5, fare: '₹0' },
    actual: { min: 5, fare: 0 },
  },
  {
    id: 'auto1',
    mode: 'auto',
    pts: [PLACES.autoStand.p, [962, 402], [890, 452], PLACES.jhBus.p],
    km: '5 km',
    planned: { min: 15, fare: '~₹85' },
    actual: { min: 20, fare: 300 },
  },
  {
    id: 'bus',
    mode: 'bus',
    pts: [PLACES.jhBus.p, [700, 446], [572, 406], [452, 366], PLACES.hitecBus.p],
    km: '8 km',
    planned: { min: 25, fare: '₹30' },
    actual: { min: 35, fare: 30 },
  },
  {
    id: 'auto2',
    mode: 'auto',
    pts: [PLACES.hitecBus.p, [302, 302], [252, 290], PLACES.office.p],
    km: '2 km',
    planned: { min: 8, fare: '~₹40' },
    actual: { min: 10, fare: 370 },
  },
];

/** RideEase route for Kiran: same corridor, one vehicle. */
export const RIDE_ROUTE: Pt[] = [PLACES.jhBus.p, [700, 446], [572, 406], [452, 366], PLACES.hitecBus.p, [302, 302], [252, 290], [214, 250]];

export const TRIP = {
  leave: '8:45 AM',
  interview: '10:30 AM',
  arrive: '11:00 AM',
  waitMin: 65,
  plannedMin: 53,
  totalMin: 135,
  totalKm: 15,
  totalFare: 700,
};

/* ------------------------------------------------------------------ */
/* Act 3: data                                                         */
/* ------------------------------------------------------------------ */

export const KIRAN_FORM = [
  { key: 'full_name', label: 'Full name', text: 'Kiran Kumar' },
  { key: 'phone', label: 'Mobile number', text: '98765 43210', prefix: '+91 ' },
  { key: 'email', label: 'Email', text: 'kiran.k@gmail.com' },
  { key: 'gender', label: 'Gender', text: 'Male', options: ['Male', 'Female', 'Other'] },
  { key: 'date_of_birth', label: 'Date of birth', text: '14 / 03 / 2003' },
  { key: 'city', label: 'City', text: 'Hyderabad' },
  { key: 'referral_code', label: 'Referral code (optional)', text: 'ARJUN50' },
] as const;

/** Scene 9 beat 2: when the form fields fill in, shared by the phone and the payload card. */
export const SIGNUP_FIELDS = { startAt: 0.8, step: 0.45 };

export const PAYLOAD_VALUE: Record<string, string> = {
  full_name: 'Kiran Kumar',
  phone: '+91 98765 43210',
  email: 'kiran.k@gmail.com',
  gender: 'male',
  date_of_birth: '2003-03-14',
  city: 'Hyderabad',
  referral_code: 'ARJUN50',
};

/* Scene 10: the classroom table */

export const STUDENT_COLUMNS = [
  { key: 'name', label: 'name', width: 172 },
  { key: 'contact_number', label: 'contact_number', width: 192 },
  { key: 'email', label: 'email', width: 226 },
  { key: 'date_of_birth', label: 'date_of_birth', width: 150 },
  { key: 'location', label: 'location', width: 140 },
];

export const STUDENTS = [
  { name: 'Aarav Sharma', contact_number: '+91 98480 11223', email: 'aarav.s@gmail.com', date_of_birth: '2004-05-17', location: 'Kukatpally' },
  { name: 'Diya Reddy', contact_number: '+91 99630 45871', email: 'diya.r@gmail.com', date_of_birth: '2004-11-02', location: 'Ameerpet' },
  { name: 'Mohammed Faiz', contact_number: '+91 90004 77812', email: 'faiz.m@outlook.com', date_of_birth: '2003-12-28', location: 'Tolichowki' },
  { name: 'Sravya Rao', contact_number: '+91 81210 66345', email: 'sravya.r@gmail.com', date_of_birth: '2004-02-09', location: 'Miyapur' },
  { name: 'Rahul Varma', contact_number: '+91 97010 23987', email: 'rahul.v@yahoo.in', date_of_birth: '2004-07-21', location: 'Begumpet' },
];

export const NEW_STUDENT = { name: 'Meera Iyer', contact_number: '+91 99634 78120', email: 'meera.i@gmail.com', date_of_birth: '2004-09-02', location: 'Kondapur' };

export const STUDENT_INSERT_SQL = `INSERT INTO students (name, contact_number, email, date_of_birth, location)
VALUES ('Meera Iyer', '+91 99634 78120', 'meera.i@gmail.com',
        '2004-09-02', 'Kondapur');`;

/* Scene 11: users */

export const USER_COLUMNS = [
  { key: 'user_id', label: 'user_id', width: 160 },
  { key: 'full_name', label: 'full_name', width: 150 },
  { key: 'phone', label: 'phone', width: 192 },
  { key: 'email', label: 'email', width: 246 },
  { key: 'city', label: 'city', width: 160 },
  { key: 'signup_source', label: 'signup_source', width: 148 },
  { key: 'created_at', label: 'created_at', width: 236 },
];

export const USERS = [
  { user_id: 'USR-2B8L4N1X', full_name: 'Ananya Rao', phone: '+91 99887 12345', email: 'ananya.rao@gmail.com', city: 'Hyderabad', signup_source: 'ios', created_at: '2025-08-02 18:22:51' },
  { user_id: 'USR-9C1M7P5R', full_name: 'Rohit Verma', phone: '+91 90000 55621', email: 'rohit.v@outlook.com', city: 'Hyderabad', signup_source: 'android', created_at: '2026-01-17 08:40:09' },
  { user_id: 'USR-4D6Q2T8W', full_name: 'Sana Shaikh', phone: '+91 98480 22219', email: 'sana.s@yahoo.in', city: 'Secunderabad', signup_source: 'android', created_at: '2026-06-23 21:05:37' },
];

export const KIRAN_USER = {
  user_id: 'USR-7F3K9Q2M',
  full_name: 'Kiran Kumar',
  phone: '+91 98765 43210',
  email: 'kiran.k@gmail.com',
  city: 'Hyderabad',
  signup_source: 'android',
  created_at: '2026-11-29 10:42:17',
};

export const USERS_BEFORE = 124580;

export const USER_INSERT_SQL = `INSERT INTO users (user_id, full_name, phone, email, city, signup_source, created_at)
VALUES ('USR-7F3K9Q2M', 'Kiran Kumar', '+91 98765 43210',
        'kiran.k@gmail.com', 'Hyderabad', 'android', '2026-11-29 10:42:17');`;

/** Scene 11 beat 1 choreography (seconds) */
export const SUBMIT = { tap: 0.7, success: 1.3, flyStart: 1.0, rowAt: 2.3, sqlAt: 2.6 };

/* Scenes 12 & 13: rides */

export const RIDE_COLUMNS = [
  { key: 'ride_id', label: 'ride_id', width: 170 },
  { key: 'rider_id', label: 'rider_id', width: 148 },
  { key: 'driver_id', label: 'driver_id', width: 118 },
  { key: 'vehicle_type', label: 'vehicle_type', width: 128 },
  { key: 'pickup_address', label: 'pickup_address', width: 172 },
  { key: 'drop_address', label: 'drop_address', width: 182 },
  { key: 'ride_status', label: 'ride_status', width: 182 },
  { key: 'est_fare', label: 'est_fare (₹)', width: 128, align: 'right' as const },
  { key: 'distance_km', label: 'distance_km', width: 120, align: 'right' as const },
  { key: 'requested_at', label: 'requested_at', width: 134 },
  { key: 'started_at', label: 'started_at', width: 134 },
];

export type RideStatus = 'REQUESTED' | 'DRIVER_ASSIGNED' | 'DRIVER_ARRIVED' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED';

export interface Ride {
  ride_id: string;
  rider_id: string;
  driver_id: string | null;
  vehicle_type: 'Bike' | 'Auto' | 'Cab';
  pickup_address: string;
  drop_address: string;
  ride_status: RideStatus;
  est_fare: number;
  distance_km: number;
  requested_at: string;
  started_at: string | null;
}

export const RIDES_BEFORE: Ride[] = [
  {
    ride_id: 'RD-26112908841', rider_id: 'USR-2B8L4N1X', driver_id: 'DRV-51920', vehicle_type: 'Bike',
    pickup_address: 'Ameerpet Metro Station', drop_address: 'Madhapur, Image Gardens Rd', ride_status: 'COMPLETED',
    est_fare: 89, distance_km: 6.8, requested_at: '2026-11-29 09:58:03', started_at: '2026-11-29 10:03:40',
  },
  {
    ride_id: 'RD-26112908873', rider_id: 'USR-9C1M7P5R', driver_id: 'DRV-33417', vehicle_type: 'Cab',
    pickup_address: 'Banjara Hills Rd No. 12', drop_address: 'RGIA Airport, Shamshabad', ride_status: 'IN_PROGRESS',
    est_fare: 642, distance_km: 31.4, requested_at: '2026-11-29 10:21:46', started_at: '2026-11-29 10:29:12',
  },
];

export const KIRAN_RIDE: Ride = {
  ride_id: 'RD-26112908912', rider_id: 'USR-7F3K9Q2M', driver_id: 'DRV-48211', vehicle_type: 'Auto',
  pickup_address: 'Jubilee Hills Check Post', drop_address: 'HITEC City, Cyber Towers', ride_status: 'DRIVER_ASSIGNED',
  est_fare: 148, distance_km: 9.2, requested_at: '2026-11-29 10:45:32', started_at: null,
};

export const RIDES_AFTER: Ride[] = [
  {
    ride_id: 'RD-26112908934', rider_id: 'USR-4D6Q2T8W', driver_id: null, vehicle_type: 'Auto',
    pickup_address: 'Kukatpally Housing Board', drop_address: 'Gachibowli DLF', ride_status: 'REQUESTED',
    est_fare: 172, distance_km: 11.5, requested_at: '2026-11-29 10:46:10', started_at: null,
  },
];

export const TRIP_STARTED_AT = '2026-11-29 10:51:08';

export const RIDE_INSERT_SQL = `INSERT INTO rides (ride_id, rider_id, driver_id, vehicle_type, pickup_address,
                   drop_address, ride_status, est_fare, distance_km, requested_at)
VALUES ('RD-26112908912', 'USR-7F3K9Q2M', 'DRV-48211', 'Auto', 'Jubilee Hills Check Post',
        'HITEC City, Cyber Towers', 'DRIVER_ASSIGNED', 148, 9.2, '2026-11-29 10:45:32');`;

export const RIDE_UPDATE_SQL = `UPDATE rides
SET ride_status = 'IN_PROGRESS', started_at = '2026-11-29 10:51:08'
WHERE ride_id = 'RD-26112908912';`;

export const DRIVER = { id: 'DRV-48211', name: 'Ramesh', vehicle: 'TS 09 UA 4521', rating: 4.8, otp: '4827' };

export const FARES = [
  { type: 'Bike' as const, fare: 92, eta: '4 min', seats: '1 seat' },
  { type: 'Auto' as const, fare: 148, eta: '3 min', seats: '3 seats' },
  { type: 'Cab' as const, fare: 236, eta: '6 min', seats: '4 seats' },
];

/** Scene 12 beat 1 choreography, shared by phone + map */
export const BOOKING = { dropTypeAt: 0.9, routeAt: 2.4, optionsAt: 2.6, selectAt: 3.8, bookAt: 4.8, assignedAt: 6.4 };

/** Scene 13 beat 3: status lifecycle timeline */
export const LIFECYCLE: { status: RideStatus; at: number; note: string }[] = [
  { status: 'REQUESTED', at: 0.6, note: 'Kiran taps Book' },
  { status: 'DRIVER_ASSIGNED', at: 2.2, note: 'Ramesh accepts' },
  { status: 'DRIVER_ARRIVED', at: 3.8, note: 'Auto at pickup' },
  { status: 'IN_PROGRESS', at: 5.4, note: 'OTP verified' },
  { status: 'COMPLETED', at: 7.0, note: 'Dropped at Cyber Towers' },
];

export function lifecycleIndex(t: number): number {
  let idx = -1;
  LIFECYCLE.forEach((s, i) => {
    if (t >= s.at) idx = i;
  });
  return idx;
}

export const inr = (n: number) => Math.round(n).toLocaleString('en-IN');
