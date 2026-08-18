export type AlertSeverity = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';

export interface AlertItem {
  id: string;
  patientId: string;
  consultationId?: string | null;
  type: string;
  severity: AlertSeverity;
  message: string;
  isRead: boolean;
  createdAt: string;
  patient?: {
    id: string;
    name: string;
    patientCode: string;
  };
  consultation?: {
    id: string;
    consultationDate: string;
    inputType: string;
  };
}

export interface AlertsResponseData {
  alerts: AlertItem[];
  unreadCount: number;
}
