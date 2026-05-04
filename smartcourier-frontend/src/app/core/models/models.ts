export interface User {
  id: number;
  email: string;
  fullName: string;
  role: 'ADMIN' | 'CUSTOMER' | 'DRIVER';
  createdAt?: string;
}

export interface AuthResponse {
  id: number;
  token: string;
  email: string;
  fullName: string;
  role: string;
  createdAt: string;
  user?: any; // Compatibility
}

export enum DeliveryStatus {
  DRAFT = 'DRAFT',
  BOOKED = 'BOOKED',
  PICKED_UP = 'PICKED_UP',
  IN_TRANSIT = 'IN_TRANSIT',
  OUT_FOR_DELIVERY = 'OUT_FOR_DELIVERY',
  DELIVERED = 'DELIVERED',
  DELAYED = 'DELAYED',
  FAILED = 'FAILED',
  RETURNED = 'RETURNED'
}

export interface TrackingResponse {
  trackingNumber: string;
  currentStatus: DeliveryStatus;
  events: TrackingEvent[];
}

export interface AddressDto {
  fullName: string;
  phone: string;
  street: string;
  city: string;
  state: string;
  pincode: string;
  country: string;
  zipCode?: string; // Compatibility
}

export interface PackageDto {
  description: string;
  weightKg: number;
  lengthCm: number;
  widthCm: number;
  heightCm: number;
  category: string;
}

export interface DeliveryRequest {
  customerId: number;
  serviceType: string;
  senderAddress: AddressDto;
  receiverAddress: AddressDto;
  packageDetails: PackageDto;
}

export interface TrackingEvent {
  id: number;
  trackingNumber: string;
  status: string;
  location: string;
  description: string;
  timestamp?: string;
  eventTime?: string;
}

export interface DeliveryResponse {
  id?: number;
  trackingNumber: string;
  customerId?: number;
  customerEmail?: string;
  status: DeliveryStatus;
  serviceType?: string;
  senderAddress?: AddressDto;
  receiverAddress?: AddressDto;
  packageDetails?: PackageDto;
  charges?: any;
  createdAt?: string;
  updatedAt?: string;
  scheduledPickup?: string;
  trackingHistory?: TrackingEvent[];
  trackingEvents?: TrackingEvent[];
  receiverName?: string; // Compatibility
  senderName?: string; // Compatibility
}

export type Delivery = DeliveryResponse;

export interface DashboardResponse {
  totalDeliveries: number;
  totalDelivered: number;
  totalInTransit: number;
  totalPending: number;
  totalDelayed: number;
  totalFailed: number;
  totalRevenue: number;
}

export interface ReportResponse {
  totalDeliveries: number;
  totalRevenue: number;
  deliveriesByStatus: { [key: string]: number };
  deliveriesByServiceType: { [key: string]: number };
  deliveriesByCity: { [key: string]: number };
}

export interface TrackingEventRequest {
  trackingNumber: string;
  deliveryId: number;
  status: string;
  location: string;
  description: string;
}

export interface DeliveryProofRequest {
  trackingNumber: string;
  deliveryId: number;
  receiverName: string;
  signature?: string;
}

export interface DeliveryProof {
  id: number;
  trackingNumber: string;
  deliveryId: number;
  receiverName: string;
  signature: string;
  timestamp: string;
  customerId?: number;
  customerEmail?: string;
}

export interface Document {
  id: number;
  trackingNumber: string;
  deliveryId: number;
  fileName: string;
  fileType: string;
  uploadTimestamp: string;
  customerId?: number;
  customerEmail?: string;
}
