import {
  Assessment,
  DashboardFilters,
  GapLevel,
  LearningGap,
  Pupil,
  ScoreRecord,
  Section,
  Subject,
} from '../types/pupilsense';

export interface DashboardMetrics {
  totalPupils: number;
  criticalGaps: number;
  needsSupport: number;
  stablePupils: number;
  activeInterventions: number;
  resolvedInterventions: number;
  resolutionRate: number;
}

export interface SubjectPerformanceDatum {
  subjectId: number;
  label: string;
  score: number;
  sampleCount: number;
}

export interface PrePostDatum {
  label: string;
  preScore: number;
  postScore: number;
  gain: number;
}

export interface EnrichedGapRow extends LearningGap {
  pupil: Pupil;
  section: Section;
  subject: Subject;
  competencyCode: string;
  competencyDescription: string;
}

export function classifyScore(percentage: number): GapLevel {
  if (percentage < 60) return 'Critical Gap';
  if (percentage < 75) return 'Needs Support';
  return 'Stable';
}

export function formatPct(val: number | null | undefined): string {
  if (val === null || val === undefined || Number.isNaN(val)) return '—';
  return `${val.toFixed(1)}%`;
}

export function computeDashboardMetrics(
  pupils: Pupil[],
  gaps: LearningGap[],
  assessments: Assessment[],
  scores: ScoreRecord[],
  filters: DashboardFilters
): DashboardMetrics {
  const activePupils = pupils.filter(
    (p) => p.status === 'Active' && (filters.sectionId === null || p.sectionId === filters.sectionId)
  );
  const pupilIds = new Set(activePupils.map((p) => p.id));

  const filteredGaps = gaps.filter((g) => {
    if (!pupilIds.has(g.pupilId)) return false;
    if (g.quarterId !== filters.quarterId) return false;
    if (filters.subjectId !== null && g.subjectId !== filters.subjectId) return false;
    return true;
  });

  const activeUnresolvedGaps = filteredGaps.filter(
    (g) => g.status !== 'Resolved' && g.status !== 'Dismissed'
  );

  const criticalGaps = activeUnresolvedGaps.filter((g) => g.gapLevel === 'Critical Gap').length;
  const needsSupport = activeUnresolvedGaps.filter((g) => g.gapLevel === 'Needs Support').length;
  const activeInterventions = filteredGaps.filter((g) => g.status === 'Intervention Active').length;
  const resolvedInterventions = filteredGaps.filter((g) => g.status === 'Resolved').length;

  // Pupils who have scores in this quarter/subject or have no unresolved gap
  const pupilsWithUnresolvedGap = new Set(activeUnresolvedGaps.map((g) => g.pupilId));

  // Count pupils in scope who are stable (>= 75%)
  const assessmentsInScope = assessments.filter(
    (a) =>
      a.quarterId === filters.quarterId &&
      (filters.sectionId === null || a.sectionId === filters.sectionId) &&
      (filters.subjectId === null || a.subjectId === filters.subjectId)
  );
  const assessmentMap = new Map(assessmentsInScope.map((a) => [a.id, a]));
  const scoredPupils = new Set<number>();
  scores.forEach((s) => {
    if (assessmentMap.has(s.assessmentId) && pupilIds.has(s.pupilId)) {
      scoredPupils.add(s.pupilId);
    }
  });

  const stablePupils = activePupils.filter(
    (p) => !pupilsWithUnresolvedGap.has(p.id) && (scoredPupils.has(p.id) || filteredGaps.some((g) => g.pupilId === p.id && g.status === 'Resolved'))
  ).length;

  // Fallback if no assessments matched specific filter, ensure stable >= 0
  const totalInterventionTracked = activeInterventions + resolvedInterventions;
  const resolutionRate =
    totalInterventionTracked > 0
      ? Math.round((resolvedInterventions / totalInterventionTracked) * 100)
      : 0;

  return {
    totalPupils: activePupils.length,
    criticalGaps,
    needsSupport,
    stablePupils: Math.max(stablePupils, activePupils.length - pupilsWithUnresolvedGap.size),
    activeInterventions,
    resolvedInterventions,
    resolutionRate,
  };
}

export function computeSubjectPerformance(
  subjects: Subject[],
  assessments: Assessment[],
  scores: ScoreRecord[],
  pupils: Pupil[],
  gaps: LearningGap[],
  filters: DashboardFilters
): SubjectPerformanceDatum[] {
  const activePupilIds = new Set(
    pupils
      .filter((p) => p.status === 'Active' && (filters.sectionId === null || p.sectionId === filters.sectionId))
      .map((p) => p.id)
  );

  return subjects
    .filter((sub) => filters.subjectId === null || sub.id === filters.subjectId)
    .map((sub) => {
      const subAssessments = assessments.filter(
        (a) =>
          a.subjectId === sub.id &&
          a.quarterId === filters.quarterId &&
          (filters.sectionId === null || a.sectionId === filters.sectionId)
      );
      const assessmentMap = new Map(subAssessments.map((a) => [a.id, a]));

      const pcts: number[] = [];
      scores.forEach((sc) => {
        const ass = assessmentMap.get(sc.assessmentId);
        if (ass && activePupilIds.has(sc.pupilId) && ass.maxScore > 0) {
          pcts.push((sc.rawScore / ass.maxScore) * 100);
        }
      });

      // Supplement with gap records when an assessment wasn't recorded in raw scores yet
      if (pcts.length === 0) {
        const subGaps = gaps.filter(
          (g) =>
            g.subjectId === sub.id &&
            g.quarterId === filters.quarterId &&
            activePupilIds.has(g.pupilId)
        );
        subGaps.forEach((g) => pcts.push(g.postScore ?? g.averageScore));
      }

      const avg = pcts.length > 0 ? pcts.reduce((acc, v) => acc + v, 0) / pcts.length : 0;
      return {
        subjectId: sub.id,
        label: sub.name,
        score: Number(avg.toFixed(1)),
        sampleCount: pcts.length,
      };
    });
}

export function computePrePostComparison(
  subjects: Subject[],
  gaps: LearningGap[],
  pupils: Pupil[],
  filters: DashboardFilters
): PrePostDatum[] {
  const activePupilIds = new Set(
    pupils
      .filter((p) => p.status === 'Active' && (filters.sectionId === null || p.sectionId === filters.sectionId))
      .map((p) => p.id)
  );

  return subjects
    .filter((sub) => filters.subjectId === null || sub.id === filters.subjectId)
    .map((sub) => {
      const relevant = gaps.filter(
        (g) =>
          g.subjectId === sub.id &&
          g.quarterId === filters.quarterId &&
          activePupilIds.has(g.pupilId) &&
          g.postScore !== null
      );

      if (relevant.length === 0) {
        // Check across all quarters for this subject if selected quarter has no post scores yet
        const anyQuarter = gaps.filter(
          (g) =>
            g.subjectId === sub.id &&
            activePupilIds.has(g.pupilId) &&
            g.postScore !== null
        );
        if (anyQuarter.length === 0) {
          return { label: sub.code, preScore: 0, postScore: 0, gain: 0 };
        }
        const pre = anyQuarter.reduce((s, g) => s + g.preScore, 0) / anyQuarter.length;
        const post = anyQuarter.reduce((s, g) => s + (g.postScore ?? g.preScore), 0) / anyQuarter.length;
        return {
          label: sub.code,
          preScore: Number(pre.toFixed(1)),
          postScore: Number(post.toFixed(1)),
          gain: Number((post - pre).toFixed(1)),
        };
      }

      const pre = relevant.reduce((s, g) => s + g.preScore, 0) / relevant.length;
      const post = relevant.reduce((s, g) => s + (g.postScore ?? g.preScore), 0) / relevant.length;
      return {
        label: sub.code,
        preScore: Number(pre.toFixed(1)),
        postScore: Number(post.toFixed(1)),
        gain: Number((post - pre).toFixed(1)),
      };
    })
    .filter((d) => d.preScore > 0 || d.postScore > 0);
}

export function runDssScan(
  pupils: Pupil[],
  assessments: Assessment[],
  scores: ScoreRecord[],
  existingGaps: LearningGap[],
  quarterId: number
): { updatedGaps: LearningGap[]; newCount: number; updatedCount: number } {
  const today = new Date().toISOString().slice(0, 10);
  const nextGaps = [...existingGaps];
  let newCount = 0;
  let updatedCount = 0;

  const quarterAssessments = assessments.filter((a) => a.quarterId === quarterId);
  const assessmentMap = new Map(quarterAssessments.map((a) => [a.id, a]));

  // Aggregate pupil + subject + competency percentages
  const buckets = new Map<
    string,
    { pupilId: number; subjectId: number; competencyId: number; pcts: number[] }
  >();

  scores.forEach((sc) => {
    const ass = assessmentMap.get(sc.assessmentId);
    if (!ass || ass.maxScore <= 0) return;
    const pupil = pupils.find((p) => p.id === sc.pupilId && p.status === 'Active');
    if (!pupil) return;

    const key = `${pupil.id}:${ass.subjectId}:${ass.competencyId}`;
    const pct = (sc.rawScore / ass.maxScore) * 100;
    const existing = buckets.get(key);
    if (existing) {
      existing.pcts.push(pct);
    } else {
      buckets.set(key, {
        pupilId: pupil.id,
        subjectId: ass.subjectId,
        competencyId: ass.competencyId,
        pcts: [pct],
      });
    }
  });

  buckets.forEach((bucket) => {
    const avg = Number(
      (bucket.pcts.reduce((a, b) => a + b, 0) / bucket.pcts.length).toFixed(1)
    );
    const level = classifyScore(avg);

    const idx = nextGaps.findIndex(
      (g) =>
        g.pupilId === bucket.pupilId &&
        g.subjectId === bucket.subjectId &&
        g.competencyId === bucket.competencyId &&
        g.quarterId === quarterId
    );

    if (idx >= 0) {
      const current = nextGaps[idx];
      if (current.averageScore !== avg || current.gapLevel !== level) {
        nextGaps[idx] = {
          ...current,
          averageScore: avg,
          gapLevel: level,
          status: level === 'Stable' && current.status !== 'Dismissed' ? 'Resolved' : current.status,
          updatedAt: today,
        };
        updatedCount++;
      }
    } else if (level !== 'Stable') {
      const maxId = nextGaps.reduce((m, g) => Math.max(m, g.id), 0);
      nextGaps.push({
        id: maxId + 1,
        pupilId: bucket.pupilId,
        subjectId: bucket.subjectId,
        competencyId: bucket.competencyId,
        quarterId,
        averageScore: avg,
        preScore: avg,
        postScore: null,
        gapLevel: level,
        status: 'Pending Review',
        updatedAt: today,
      });
      newCount++;
    }
  });

  return { updatedGaps: nextGaps, newCount, updatedCount };
}
