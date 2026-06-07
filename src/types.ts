export interface Donor {
  id: string;
  name: string;
  phone: string;
  bloodGroup: string;
  area: string;
  lastDonation: string; // YYYY-MM-DD
  responseRate: number; // 0-100 percentage
  successfulDonations: number;
}

export interface BloodRequest {
  id: string;
  bloodGroup: string;
  units: number;
  hospital: string;
  urgency: 'Low' | 'Medium' | 'High';
  status: 'In Progress' | 'Completed' | 'Cancelled';
  createdAt: string;
  rawText?: string;
}

export interface RequestDonor {
  requestId: string;
  donorId: string;
  score: number;
  status: 'pending' | 'accepted' | 'declined';
  notifiedAt: string;
  respondedAt: string | null;
  waveNum: number;
}

export interface Wave {
  id: string;
  requestId: string;
  waveNum: number;
  size: number;
  status: 'active' | 'completed';
  launchedAt: string;
}

export interface MessageLog {
  id: string;
  requestId: string;
  donorId: string;
  phone: string;
  direction: 'sent' | 'received';
  text: string;
  timestamp: string;
}

export interface Followup {
  id: string;
  requestId: string;
  donorId: string;
  status: 'scheduled' | 'sent' | 'completed_yes' | 'completed_unable';
  scheduledFor: string;
  sentAt: string | null;
}

export interface Hospital {
  id: string;
  name: string;
  area: string;
}

export interface AIQueueEvent {
  id: string;
  requestId: string;
  title: string;
  description: string;
  status: 'completed' | 'pending' | 'active';
  timestamp: string;
}
