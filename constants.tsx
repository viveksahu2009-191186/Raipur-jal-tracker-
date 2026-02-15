
import { Ward, Tanker, TankerStatus, ScheduleItem } from './types.ts';

const generateCoords = (id: number) => {
  const baseLat = 21.2514;
  const baseLng = 81.6296;
  const angle = (id / 70) * Math.PI * 2;
  const radius = (id % 15 + 1) * 0.01; 
  return {
    lat: baseLat + Math.cos(angle) * radius,
    lng: baseLng + Math.sin(angle) * radius
  };
};

export const WARDS: Ward[] = [
  { id: '3', zone: '1', name: 'वार्ड 3: संत कबीर दास वार्ड', population: 4500, ...generateCoords(3), areas: "गोगांव, सीतानगर, सूर्यानगर, गोदंवारा, सुखराम नगर", councillor: "Shri Narad Kaushal", councillorMobile: "9100000001" },
  { id: '4', zone: '1', name: 'वार्ड 4: शहीद हेमू कलानी वार्ड', population: 3800, ...generateCoords(4), areas: "खमतराई, कबीर नगर, श्रीनगर", councillor: "Shri Rajesh Kumar", councillorMobile: "9100000002" },
  { id: '7', zone: '2', name: 'वार्ड 7: महात्मा गांधी वार्ड', population: 5200, ...generateCoords(7), areas: "गांधी नगर, स्टेशन रोड", councillor: "Smt. Meena Sahu", councillorMobile: "9100000003" },
  { id: '15', zone: '3', name: 'वार्ड 15: विवेकानंद वार्ड', population: 4900, ...generateCoords(15), areas: "आश्रम रोड, समता कॉलोनी", councillor: "Shri Ajay Tiwari", councillorMobile: "9100000004" },
  { id: '31', zone: '4', name: 'वार्ड 31: डॉ. भीमराव अंबेडकर वार्ड', population: 6100, ...generateCoords(31), areas: "मरीन ड्राइव, तेलीबांधा", councillor: "Shri Vijay Sahu", councillorMobile: "9100000005" },
  { id: '70', zone: '8', name: 'वार्ड 70: संत रविदास वार्ड', population: 4300, ...generateCoords(70), areas: "सरोना बस्ती, बाजार पारा, सतनामी पारा, संजय नगर, चंदनीडीह, ट्रांसपोर्ट नगर, श्रीराम टाॅवर, एम्स, आजाद नगर, अरिहंत नगर, राजीव नगर", councillor: "Shri Santosh Verma", councillorMobile: "9100000006" }
];

export const MOCK_TANKERS: Tanker[] = [
  {
    id: 't1',
    vehicleNo: 'CG-04-WT-001',
    driverName: 'Suresh Sahu',
    status: TankerStatus.EN_ROUTE,
    currentWardId: '3',
    eta: '10:15 AM',
    location: { lat: 21.2514, lng: 81.6296 }
  },
  {
    id: 't2',
    vehicleNo: 'CG-04-WT-002',
    driverName: 'Rahul Verma',
    status: TankerStatus.DELIVERING,
    currentWardId: '31',
    eta: 'Now',
    location: { lat: 21.2610, lng: 81.6520 }
  },
  {
    id: 't3',
    vehicleNo: 'CG-04-WT-003',
    driverName: 'Deepak Yadav',
    status: TankerStatus.EN_ROUTE,
    currentWardId: '15',
    eta: '11:00 AM',
    location: { lat: 21.2380, lng: 81.6440 }
  }
];

export const MOCK_SCHEDULE: ScheduleItem[] = [
  { id: 's1', wardId: '3', tankerId: 't1', scheduledTime: '10:00 AM', status: TankerStatus.EN_ROUTE },
  { id: 's2', wardId: '4', tankerId: 't1', scheduledTime: '11:30 AM', status: TankerStatus.SCHEDULED },
  { id: 's3', wardId: '31', tankerId: 't2', scheduledTime: '09:00 AM', status: TankerStatus.DELIVERING },
  { id: 's4', wardId: '15', tankerId: 't3', scheduledTime: '10:45 AM', status: TankerStatus.EN_ROUTE },
  { id: 's5', wardId: '7', tankerId: 't3', scheduledTime: '12:15 PM', status: TankerStatus.SCHEDULED },
];
