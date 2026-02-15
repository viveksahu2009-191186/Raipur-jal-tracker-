
export enum TankerStatus {
  EN_ROUTE = 'En Route',
  DELIVERING = 'Delivering',
  COMPLETED = 'Completed',
  DELAYED = 'Delayed',
  SCHEDULED = 'Scheduled'
}

export interface Ward {
  id: string;
  name: string;
  zone: string;
  population: number;
  lat: number;
  lng: number;
  areas?: string;
  councillor?: string;
  councillorMobile?: string;
}

export interface Tanker {
  id: string;
  vehicleNo: string;
  driverName: string;
  status: TankerStatus;
  currentWardId: string;
  eta: string;
  location: {
    lat: number;
    lng: number;
  };
}

export interface Feedback {
  id: string;
  userName: string;
  wardId: string;
  rating: number;
  comment: string;
  timestamp: string;
}

export interface ScheduleItem {
  id: string;
  wardId: string;
  tankerId: string;
  scheduledTime: string;
  status: TankerStatus;
}

export interface PlanningEntry {
  id: string;
  wardId: string;
  tankerId: string;
  date: string;
  timeSlot: string;
  notes: string;
  managerName: string;
  status: 'Draft' | 'Sent';
}
