export interface DashboardStats {
  totalPatients: number;
  todaysConsultations: number;
  totalConsultations: number;
  aiSummaries: number;
  soapReports: number;
  unreadAlerts: number;
}

export interface ConsultationTrendItem {
  date: string;
  count: number;
}

export interface InputTypeItem {
  type: string;
  count: number;
}

export interface StatusItem {
  status: string;
  count: number;
}

export interface AiReportMetrics {
  totalConsultations: number;
  totalSummaries: number;
  totalSoap: number;
  summaryRate: number;
  soapRate: number;
}

export interface PatientDemographics {
  totalUniquePatients: number;
  genderDistribution: { gender: string; count: number }[];
  ageGroups: { group: string; count: number }[];
  bloodGroups: { bloodGroup: string; count: number }[];
}

export interface CommonEntities {
  symptoms: { name: string; count: number }[];
  diagnoses: { name: string; count: number }[];
  medications: { name: string; count: number }[];
}

export interface DashboardAnalytics {
  consultationTrend: ConsultationTrendItem[];
  inputTypeDistribution: InputTypeItem[];
  statusDistribution: StatusItem[];
  aiReportMetrics: AiReportMetrics;
  patientDemographics: PatientDemographics;
  commonEntities: CommonEntities;
}
