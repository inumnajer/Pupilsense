import React, { useMemo, useState } from 'react';
import {
  Check,
  Search,
  UserPlus,
  X,
} from 'lucide-react';
import {
  Assessment,
  GapStatus,
  LearningGap,
  Pupil,
  Quarter,
  ScoreRecord,
  Section,
  Subject,
  TeacherRequest,
} from '../types/pupilsense';
import { classifyScore, EnrichedGapRow, formatPct } from '../utils/dssEngine';
import { GapLevelBadge, GapStatusBadge } from './StatusBadge';

/* 1. Pupils & Roster View */
interface PupilsViewProps {
  pupils: Pupil[];
  sections: Section[];
  gaps: LearningGap[];
  onOpenEnroll: () => void;
}

export const PupilsView: React.FC<PupilsViewProps> = ({
  pupils,
  sections,
  gaps,
  onOpenEnroll,
}) => {
  const [search, setSearch] = useState('');
  const [sectionFilter, setSectionFilter] = useState<number | 'all'>('all');

  const sectionMap = useMemo(() => new Map(sections.map((s) => [s.id, s])), [sections]);

  const filtered = pupils.filter((p) => {
    if (sectionFilter !== 'all' && p.sectionId !== sectionFilter) return false;
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      p.firstName.toLowerCase().includes(q) ||
      p.lastName.toLowerCase().includes(q) ||
      p.lrn.includes(q)
    );
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 font-display">
            Enrolled Pupils Roster
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Manage learners across regular elementary sections and Integrated SPED programs.
          </p>
        </div>
        <button
          type="button"
          onClick={onOpenEnroll}
          className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-700 rounded-lg hover:bg-blue-800 transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto"
        >
          <UserPlus className="w-4 h-4" />
          Enroll Pupil
        </button>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by pupil name or 12-digit LRN..."
            className="w-full pl-9 pr-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
          />
        </div>
        <select
          value={sectionFilter}
          onChange={(e) =>
            setSectionFilter(e.target.value === 'all' ? 'all' : Number(e.target.value))
          }
          className="px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
        >
          <option value="all">All Class Sections</option>
          {sections.map((s) => (
            <option key={s.id} value={s.id}>
              {s.gradeName} - {s.name}
            </option>
          ))}
        </select>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                <th className="py-3 px-4">Pupil Name</th>
                <th className="py-3 px-4">LRN</th>
                <th className="py-3 px-4">Class Section</th>
                <th className="py-3 px-4">SPED Support / Notes</th>
                <th className="py-3 px-4 text-right">Active Gaps</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-10 text-center text-slate-500">
                    No pupils match the current search or section filter.
                  </td>
                </tr>
              ) : (
                filtered.map((p) => {
                  const sec = sectionMap.get(p.sectionId);
                  const activeGapCount = gaps.filter(
                    (g) =>
                      g.pupilId === p.id &&
                      g.status !== 'Resolved' &&
                      g.status !== 'Dismissed'
                  ).length;

                  return (
                    <tr key={p.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="py-3 px-4 font-medium text-slate-900">
                        {p.lastName}, {p.firstName}
                      </td>
                      <td className="py-3 px-4 font-mono text-xs text-slate-600 tabular-nums">
                        {p.lrn}
                      </td>
                      <td className="py-3 px-4 text-slate-700">
                        {sec ? `${sec.gradeName} - ${sec.name}` : '—'}
                      </td>
                      <td className="py-3 px-4 text-xs text-slate-500">
                        {p.spedAccommodation ?? 'Standard Curriculum'}
                      </td>
                      <td className="py-3 px-4 text-right tabular-nums font-semibold">
                        {activeGapCount > 0 ? (
                          <span className="text-amber-700">{activeGapCount}</span>
                        ) : (
                          <span className="text-emerald-700">0</span>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

/* 2. Assessments & Score Entry View */
interface ScoreEntryViewProps {
  assessments: Assessment[];
  pupils: Pupil[];
  scores: ScoreRecord[];
  sections: Section[];
  subjects: Subject[];
  quarters: Quarter[];
  onSaveScore: (assessmentId: number, pupilId: number, rawScore: number) => void;
  onOpenNewAssessment: () => void;
}

export const ScoreEntryView: React.FC<ScoreEntryViewProps> = ({
  assessments,
  pupils,
  scores,
  sections,
  subjects,
  quarters,
  onSaveScore,
  onOpenNewAssessment,
}) => {
  const [selectedAssessmentId, setSelectedAssessmentId] = useState<number>(
    assessments[0]?.id ?? 1
  );

  const selectedAssessment =
    assessments.find((a) => a.id === selectedAssessmentId) ?? assessments[0];

  const sectionMap = useMemo(() => new Map(sections.map((s) => [s.id, s])), [sections]);
  const subjectMap = useMemo(() => new Map(subjects.map((s) => [s.id, s])), [subjects]);
  const quarterMap = useMemo(() => new Map(quarters.map((q) => [q.id, q])), [quarters]);

  const sectionPupils = selectedAssessment
    ? pupils.filter((p) => p.sectionId === selectedAssessment.sectionId && p.status === 'Active')
    : [];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 font-display">
            Assessments & Score Entry
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Enter raw assessment scores to compute mastery percentages and trigger DSS gap classification.
          </p>
        </div>
        <button
          type="button"
          onClick={onOpenNewAssessment}
          className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-700 rounded-lg hover:bg-blue-800 transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto"
        >
          New Assessment
        </button>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl p-4">
        <label className="block text-xs font-medium text-slate-700 mb-1.5">
          Select Assessment
        </label>
        <select
          value={selectedAssessment?.id ?? ''}
          onChange={(e) => setSelectedAssessmentId(Number(e.target.value))}
          className="w-full max-w-xl px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
        >
          {assessments.map((a) => {
            const sec = sectionMap.get(a.sectionId);
            const sub = subjectMap.get(a.subjectId);
            const q = quarterMap.get(a.quarterId);
            return (
              <option key={a.id} value={a.id}>
                {a.title} ({sub?.name} · {sec?.gradeName} - {sec?.name} · {q?.quarterName} · Max {a.maxScore})
              </option>
            );
          })}
        </select>
      </div>

      {selectedAssessment && (
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-5 py-3.5 border-b border-slate-200 bg-slate-50 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
            <span className="font-semibold text-slate-900">{selectedAssessment.title}</span>
            <span>
              {selectedAssessment.type} · Max Score: <strong className="tabular-nums">{selectedAssessment.maxScore}</strong> · Conducted {selectedAssessment.dateConducted}
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 text-xs font-semibold text-slate-600">
                  <th className="py-3 px-4">Pupil</th>
                  <th className="py-3 px-4">LRN</th>
                  <th className="py-3 px-4">Raw Score (/ {selectedAssessment.maxScore})</th>
                  <th className="py-3 px-4 text-right">Computed %</th>
                  <th className="py-3 px-4">DSS Classification</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {sectionPupils.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-slate-500">
                      No active pupils enrolled in this section yet.
                    </td>
                  </tr>
                ) : (
                  sectionPupils.map((p) => {
                    const existing = scores.find(
                      (s) =>
                        s.assessmentId === selectedAssessment.id && s.pupilId === p.id
                    );
                    const rawVal = existing?.rawScore ?? '';
                    const pct =
                      existing && selectedAssessment.maxScore > 0
                        ? (existing.rawScore / selectedAssessment.maxScore) * 100
                        : null;

                    return (
                      <tr key={p.id} className="hover:bg-slate-50/70">
                        <td className="py-3 px-4 font-medium text-slate-900">
                          {p.lastName}, {p.firstName}
                        </td>
                        <td className="py-3 px-4 font-mono text-xs text-slate-500 tabular-nums">
                          {p.lrn}
                        </td>
                        <td className="py-3 px-4">
                          <input
                            type="number"
                            min={0}
                            max={selectedAssessment.maxScore}
                            value={rawVal}
                            onChange={(e) => {
                              const next = Math.min(
                                selectedAssessment.maxScore,
                                Math.max(0, Number(e.target.value))
                              );
                              onSaveScore(selectedAssessment.id, p.id, next);
                            }}
                            className="w-24 px-2.5 py-1.5 text-sm border border-slate-300 rounded-md tabular-nums focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
                            placeholder="0"
                          />
                        </td>
                        <td className="py-3 px-4 text-right font-semibold tabular-nums text-slate-900">
                          {pct !== null ? formatPct(pct) : '—'}
                        </td>
                        <td className="py-3 px-4">
                          {pct !== null ? (
                            <GapLevelBadge level={classifyScore(pct)} />
                          ) : (
                            <span className="text-xs text-slate-400">Awaiting Score</span>
                          )}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

/* 3. Decision Review Queue View */
interface DecisionQueueViewProps {
  gapRows: EnrichedGapRow[];
  onReviewGap: (row: EnrichedGapRow) => void;
}

export const DecisionQueueView: React.FC<DecisionQueueViewProps> = ({
  gapRows,
  onReviewGap,
}) => {
  const [statusFilter, setStatusFilter] = useState<'all' | GapStatus>('all');

  const filtered = gapRows.filter(
    (r) => statusFilter === 'all' || r.status === statusFilter
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 font-display">
            Decision Support & Intervention Queue
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Review identified learning gaps, assign intervention strategies, and track post-remediation progress.
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg self-start">
          {(['all', 'Pending Review', 'Intervention Active', 'Resolved'] as const).map(
            (tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setStatusFilter(tab)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  statusFilter === tab
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tab === 'all' ? 'All Records' : tab}
              </button>
            )
          )}
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                <th className="py-3 px-4">Pupil & LRN</th>
                <th className="py-3 px-4">Section</th>
                <th className="py-3 px-4">Subject & Competency</th>
                <th className="py-3 px-4 text-right">Pre</th>
                <th className="py-3 px-4 text-right">Current / Post</th>
                <th className="py-3 px-4">Gap Level</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-10 text-center text-slate-500">
                    No learning gap records found for this filter.
                  </td>
                </tr>
              ) : (
                filtered.map((row) => (
                  <tr key={row.id} className="hover:bg-slate-50/70">
                    <td className="py-3 px-4">
                      <div className="font-medium text-slate-900">
                        {row.pupil.lastName}, {row.pupil.firstName}
                      </div>
                      <div className="text-xs font-mono text-slate-500 tabular-nums">
                        {row.pupil.lrn}
                      </div>
                    </td>
                    <td className="py-3 px-4 text-slate-700">
                      {row.section.gradeName} - {row.section.name}
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-medium text-slate-900">{row.subject.name}</div>
                      <div className="text-xs font-mono text-slate-500">
                        {row.competencyCode}
                      </div>
                    </td>
                    <td className="py-3 px-4 text-right tabular-nums text-slate-600">
                      {formatPct(row.preScore)}
                    </td>
                    <td className="py-3 px-4 text-right tabular-nums font-semibold text-slate-900">
                      {formatPct(row.postScore ?? row.averageScore)}
                    </td>
                    <td className="py-3 px-4">
                      <GapLevelBadge level={row.gapLevel} />
                    </td>
                    <td className="py-3 px-4">
                      <GapStatusBadge status={row.status} />
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        type="button"
                        onClick={() => onReviewGap(row)}
                        className="px-3 py-1.5 text-xs font-medium text-white bg-blue-700 rounded-lg hover:bg-blue-800 transition-colors whitespace-nowrap shrink-0"
                      >
                        Review & Decide
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

/* 4. Multi-Term Progress Tracker View */
interface ProgressTrackerViewProps {
  pupils: Pupil[];
  sections: Section[];
  gaps: LearningGap[];
  subjects: Subject[];
}

export const ProgressTrackerView: React.FC<ProgressTrackerViewProps> = ({
  pupils,
  sections,
  gaps,
  subjects,
}) => {
  const [selectedPupilId, setSelectedPupilId] = useState<number>(pupils[0]?.id ?? 1);
  const sectionMap = useMemo(() => new Map(sections.map((s) => [s.id, s])), [sections]);
  const subjectMap = useMemo(() => new Map(subjects.map((s) => [s.id, s])), [subjects]);

  const pupil = pupils.find((p) => p.id === selectedPupilId) ?? pupils[0];
  const pupilGaps = gaps.filter((g) => g.pupilId === pupil?.id);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 font-display">
          Pupil Progress Tracker
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          Inspect pre-intervention baselines against post-intervention mastery gains per learner.
        </p>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center gap-4">
        <div className="flex-1 max-w-md">
          <label className="block text-xs font-medium text-slate-700 mb-1.5">
            Select Learner
          </label>
          <select
            value={pupil?.id ?? ''}
            onChange={(e) => setSelectedPupilId(Number(e.target.value))}
            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
          >
            {pupils.map((p) => {
              const sec = sectionMap.get(p.sectionId);
              return (
                <option key={p.id} value={p.id}>
                  {p.lastName}, {p.firstName} ({sec?.gradeName} - {sec?.name})
                </option>
              );
            })}
          </select>
        </div>

        {pupil && (
          <div className="text-xs text-slate-600 space-y-0.5">
            <div>
              LRN: <span className="font-mono text-slate-900">{pupil.lrn}</span>
            </div>
            <div>
              Program:{' '}
              <span className="font-medium text-slate-900">
                {pupil.spedAccommodation ?? 'General Elementary'}
              </span>
            </div>
          </div>
        )}
      </div>

      <div className="bg-white border border-slate-200 rounded-xl p-6">
        <h2 className="text-sm font-semibold text-slate-900 font-display mb-4">
          Intervention Trajectory Summary
        </h2>

        {pupilGaps.length === 0 ? (
          <p className="text-sm text-slate-500 py-6 text-center">
            This pupil has no active or historical learning-gap interventions logged. All evaluated competencies are stable.
          </p>
        ) : (
          <div className="space-y-4">
            {pupilGaps.map((g) => {
              const sub = subjectMap.get(g.subjectId);
              const current = g.postScore ?? g.averageScore;
              const delta = current - g.preScore;

              return (
                <div
                  key={g.id}
                  className="p-4 border border-slate-200 rounded-lg space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <div className="text-sm font-semibold text-slate-900">
                        {sub?.name ?? 'Subject'}
                      </div>
                      <div className="text-xs text-slate-500 mt-0.5">
                        {g.interventionStrategy ?? 'Awaiting intervention strategy assignment'}
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <GapStatusBadge status={g.status} />
                      <span className="text-sm font-bold tabular-nums text-slate-900">
                        {formatPct(g.preScore)} → {formatPct(current)}
                        {delta > 0 && (
                          <span className="text-emerald-700 ml-1.5">
                            (+{delta.toFixed(1)}%)
                          </span>
                        )}
                      </span>
                    </div>
                  </div>

                  <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden flex">
                    <div
                      className="h-full bg-slate-400"
                      style={{ width: `${Math.min(100, g.preScore)}%` }}
                      title={`Baseline: ${g.preScore}%`}
                    />
                    {delta > 0 && (
                      <div
                        className="h-full bg-blue-600"
                        style={{ width: `${Math.min(100 - g.preScore, delta)}%` }}
                        title={`Gain: +${delta.toFixed(1)}%`}
                      />
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

/* 5. Admin Teacher Approvals View */
interface TeacherApprovalsViewProps {
  requests: TeacherRequest[];
  onDecision: (id: number, decision: 'approved' | 'declined') => void;
}

export const TeacherApprovalsView: React.FC<TeacherApprovalsViewProps> = ({
  requests,
  onDecision,
}) => {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 font-display">
          Teacher Registration Requests
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          Administrative approval queue for faculty access to Diffun Central School Integrated SPED Center sections.
        </p>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                <th className="py-3 px-4">Applicant</th>
                <th className="py-3 px-4">Assigned Section</th>
                <th className="py-3 px-4">Specialization</th>
                <th className="py-3 px-4">Requested</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {requests.map((req) => (
                <tr key={req.id} className="hover:bg-slate-50/70">
                  <td className="py-3 px-4">
                    <div className="font-medium text-slate-900">{req.fullName}</div>
                    <div className="text-xs text-slate-500">{req.email}</div>
                  </td>
                  <td className="py-3 px-4 text-slate-700">{req.assignedGrade}</td>
                  <td className="py-3 px-4 text-slate-600 text-xs">{req.specialization}</td>
                  <td className="py-3 px-4 text-xs text-slate-500 tabular-nums">
                    {req.requestedAt}
                  </td>
                  <td className="py-3 px-4 text-xs font-semibold capitalize">
                    {req.status === 'pending' && (
                      <span className="text-amber-700">Pending Review</span>
                    )}
                    {req.status === 'approved' && (
                      <span className="text-emerald-700">Approved</span>
                    )}
                    {req.status === 'declined' && (
                      <span className="text-slate-500">Declined</span>
                    )}
                  </td>
                  <td className="py-3 px-4 text-right">
                    {req.status === 'pending' ? (
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => onDecision(req.id, 'approved')}
                          className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-white bg-emerald-700 rounded-lg hover:bg-emerald-800 transition-colors whitespace-nowrap shrink-0"
                        >
                          <Check className="w-3.5 h-3.5" />
                          Approve
                        </button>
                        <button
                          type="button"
                          onClick={() => onDecision(req.id, 'declined')}
                          className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
                        >
                          <X className="w-3.5 h-3.5" />
                          Decline
                        </button>
                      </div>
                    ) : (
                      <span className="text-xs text-slate-400">Processed</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
