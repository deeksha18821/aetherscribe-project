import { prisma } from '../utils/prisma';
import { Role } from '../validations/auth.validation';

export class DashboardService {
  static async getStats(userId: string, userRole: Role) {
    const isDoctor = userRole !== Role.ADMIN;
    const consultationWhere = isDoctor ? { doctorId: userId } : {};

    // Today's boundaries
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);

    const endOfToday = new Date();
    endOfToday.setHours(23, 59, 59, 999);

    const [
      totalPatients,
      todaysConsultations,
      totalConsultations,
      aiSummaries,
      soapReports,
      unreadAlerts,
    ] = await Promise.all([
      isDoctor
        ? prisma.patient.count({
            where: {
              consultations: {
                some: { doctorId: userId },
              },
            },
          })
        : prisma.patient.count(),

      prisma.consultation.count({
        where: {
          ...consultationWhere,
          consultationDate: {
            gte: startOfToday,
            lte: endOfToday,
          },
        },
      }),

      prisma.consultation.count({
        where: consultationWhere,
      }),

      prisma.clinicalSummary.count({
        where: isDoctor
          ? {
              consultation: { doctorId: userId },
            }
          : {},
      }),

      prisma.sOAPReport.count({
        where: isDoctor
          ? {
              consultation: { doctorId: userId },
            }
          : {},
      }),

      prisma.alert.count({
        where: {
          isRead: false,
          ...(isDoctor
            ? {
                OR: [{ consultation: { doctorId: userId } }, { consultationId: null }],
              }
            : {}),
        },
      }),
    ]);

    return {
      totalPatients,
      todaysConsultations,
      totalConsultations,
      aiSummaries,
      soapReports,
      unreadAlerts,
    };
  }

  static async getAnalytics(userId: string, userRole: Role, days: number = 7, fromDate?: string, toDate?: string) {
    const isDoctor = userRole !== Role.ADMIN;

    // Determine Date Window
    const now = new Date();
    let startDate: Date;
    let endDate: Date = new Date();

    if (fromDate && toDate) {
      startDate = new Date(fromDate);
      endDate = new Date(toDate);
    } else {
      startDate = new Date();
      startDate.setDate(now.getDate() - (days - 1));
      startDate.setHours(0, 0, 0, 0);
    }

    const consultationWhere: any = {
      consultationDate: {
        gte: startDate,
        lte: endDate,
      },
    };

    if (isDoctor) {
      consultationWhere.doctorId = userId;
    }

    // 1. Fetch consultations in date range with relations
    const consultations = await prisma.consultation.findMany({
      where: consultationWhere,
      orderBy: { consultationDate: 'asc' },
      include: {
        patient: true,
        clinicalSummary: true,
        soapReport: true,
      },
    });

    // 2. Consultation Trend aggregation (Day by Day)
    const trendMap: { [dateStr: string]: number } = {};
    const curr = new Date(startDate);
    while (curr <= endDate) {
      const dStr = curr.toISOString().split('T')[0];
      trendMap[dStr] = 0;
      curr.setDate(curr.getDate() + 1);
    }

    consultations.forEach((c) => {
      const dStr = new Date(c.consultationDate).toISOString().split('T')[0];
      if (trendMap[dStr] !== undefined) {
        trendMap[dStr] += 1;
      }
    });

    const consultationTrend = Object.keys(trendMap).map((date) => ({
      date,
      count: trendMap[date],
    }));

    // 3. Input Type Distribution (TEXT vs VOICE)
    const textCount = consultations.filter((c) => c.inputType === 'TEXT').length;
    const voiceCount = consultations.filter((c) => c.inputType === 'VOICE').length;
    const inputTypeDistribution = [
      { type: 'TEXT', count: textCount },
      { type: 'VOICE', count: voiceCount },
    ];

    // 4. Status Distribution (COMPLETED vs DRAFT vs ARCHIVED)
    const completedCount = consultations.filter((c) => c.status === 'COMPLETED').length;
    const draftCount = consultations.filter((c) => c.status === 'DRAFT').length;
    const archivedCount = consultations.filter((c) => c.status === 'ARCHIVED').length;
    const statusDistribution = [
      { status: 'COMPLETED', count: completedCount },
      { status: 'DRAFT', count: draftCount },
      { status: 'ARCHIVED', count: archivedCount },
    ];

    // 5. AI Report Metrics
    const totalConsultations = consultations.length;
    const totalSummaries = consultations.filter((c) => !!c.clinicalSummary).length;
    const totalSoap = consultations.filter((c) => !!c.soapReport).length;
    const summaryRate = totalConsultations > 0 ? Math.round((totalSummaries / totalConsultations) * 100) : 0;
    const soapRate = totalConsultations > 0 ? Math.round((totalSoap / totalConsultations) * 100) : 0;

    // 6. Patient Demographics (Age groups, Gender, Blood groups)
    // Gather unique patients from consultations or all patients if admin
    const patientMap = new Map<string, any>();
    consultations.forEach((c) => {
      if (c.patient && !patientMap.has(c.patient.id)) {
        patientMap.set(c.patient.id, c.patient);
      }
    });
    const patients = Array.from(patientMap.values());

    const genderMap: { [key: string]: number } = { Male: 0, Female: 0, Other: 0 };
    const ageGroupMap: { [key: string]: number } = { '0-18': 0, '19-35': 0, '36-50': 0, '51-65': 0, '65+': 0 };
    const bloodGroupMap: { [key: string]: number } = {};

    patients.forEach((p) => {
      // Gender
      const g = p.gender || 'Other';
      genderMap[g] = (genderMap[g] || 0) + 1;

      // Age
      const age = p.age || 0;
      if (age <= 18) ageGroupMap['0-18'] += 1;
      else if (age <= 35) ageGroupMap['19-35'] += 1;
      else if (age <= 50) ageGroupMap['36-50'] += 1;
      else if (age <= 65) ageGroupMap['51-65'] += 1;
      else ageGroupMap['65+'] += 1;

      // Blood Group
      if (p.bloodGroup) {
        bloodGroupMap[p.bloodGroup] = (bloodGroupMap[p.bloodGroup] || 0) + 1;
      }
    });

    const genderDistribution = Object.keys(genderMap)
      .filter((g) => genderMap[g] > 0)
      .map((gender) => ({ gender, count: genderMap[gender] }));

    const ageGroups = Object.keys(ageGroupMap).map((group) => ({
      group,
      count: ageGroupMap[group],
    }));

    const bloodGroups = Object.keys(bloodGroupMap).map((bloodGroup) => ({
      bloodGroup,
      count: bloodGroupMap[bloodGroup],
    }));

    // 7. Common Clinical Entities Aggregation
    const symptomFreq: { [name: string]: number } = {};
    const diagnosisFreq: { [name: string]: number } = {};
    const medicationFreq: { [name: string]: number } = {};

    consultations.forEach((c) => {
      if (c.clinicalSummary && c.clinicalSummary.entities) {
        try {
          const entities =
            typeof c.clinicalSummary.entities === 'string'
              ? JSON.parse(c.clinicalSummary.entities)
              : c.clinicalSummary.entities;

          if (Array.isArray(entities.symptoms)) {
            entities.symptoms.forEach((s: string) => {
              const clean = s.trim();
              if (clean) symptomFreq[clean] = (symptomFreq[clean] || 0) + 1;
            });
          }

          if (Array.isArray(entities.diagnoses)) {
            entities.diagnoses.forEach((d: string) => {
              const clean = d.trim();
              if (clean) diagnosisFreq[clean] = (diagnosisFreq[clean] || 0) + 1;
            });
          }

          if (Array.isArray(entities.medications)) {
            entities.medications.forEach((m: string) => {
              const clean = m.trim();
              if (clean) medicationFreq[clean] = (medicationFreq[clean] || 0) + 1;
            });
          }
        } catch (e) {
          // Skip malformed entity JSON
        }
      }
    });

    const formatTopList = (freqMap: { [name: string]: number }) =>
      Object.keys(freqMap)
        .map((name) => ({ name, count: freqMap[name] }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 6);

    const commonEntities = {
      symptoms: formatTopList(symptomFreq),
      diagnoses: formatTopList(diagnosisFreq),
      medications: formatTopList(medicationFreq),
    };

    return {
      consultationTrend,
      inputTypeDistribution,
      statusDistribution,
      aiReportMetrics: {
        totalConsultations,
        totalSummaries,
        totalSoap,
        summaryRate,
        soapRate,
      },
      patientDemographics: {
        totalUniquePatients: patients.length,
        genderDistribution,
        ageGroups,
        bloodGroups,
      },
      commonEntities,
    };
  }
}
