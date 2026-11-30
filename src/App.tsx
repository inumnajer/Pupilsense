import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  Award,
  Calculator,
  CheckCircle2,
  ClipboardCheck,
  ClipboardPlus,
  HeartHandshake,
  LayoutDashboard,
  LineChart,
  Menu,
  RefreshCw,
  RotateCcw,
  SlidersHorizontal,
  UserCheck,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import {
  GapDistributionChart,
  PrePostComparisonChart,
  SubjectPerformanceChart,
} from './components/Charts';
import {
  EnrollPupilModal,
  NewAssessmentModal,
  ReviewGapModal,
} from './components/Modals';
import { GapLevelBadge, GapStatusBadge } from './components/StatusBadge';
import {
  DecisionQueueView,
  ProgressTrackerView,
  PupilsView,
  ScoreEntryView,
  TeacherApprovalsView,
} from './components/SubViews';
import {
  INITIAL_ASSESSMENTS,
  INITIAL_COMPETENCIES,
  INITIAL_LEARNING_GAPS,
  INITIAL_PUPILS,
  INITIAL_QUARTERS,
  INITIAL_SCORES,
  INITIAL_SECTIONS,
  INITIAL_SUBJECTS,
  INITIAL_TEACHER_REQUESTS,
  SCHOOL_INFO,
} from './data/initialData';
import {
  Assessment,
  DashboardFilters,
  LearningGap,
  NavView,
  Pupil,
  ScoreRecord,
  TeacherRequest,
} from './types/pupilsense';
import {
  computeDashboardMetrics,
  computePrePostComparison,
  computeSubjectPerformance,
  EnrichedGapRow,
  formatPct,
  runDssScan,
} from './utils/dssEngine';

export default function App() {
  const [activeView, setActiveView] = useState<NavView>('dashboard');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [crestError, setCrestError] = useState(false);

  // Core Application State
  const [sections] = useState(INITIAL_SECTIONS);
  const [subjects] = useState(INITIAL_SUBJECTS);
  const [quarters] = useState(INITIAL_QUARTERS);
  const [competencies] = useState(INITIAL_COMPETENCIES);
  const [pupils, setPupils] = useState<Pupil[]>(INITIAL_PUPILS);
  const [assessments, setAssessments] = useState<Assessment[]>(INITIAL_ASSESSMENTS);
  const [scores, setScores] = useState<ScoreRecord[]>(INITIAL_SCORES);
  const [gaps, setGaps] = useState<LearningGap[]>(INITIAL_LEARNING_GAPS);
  const [teacherRequests, setTeacherRequests] = useState<TeacherRequest[]>(
    INITIAL_TEACHER_REQUESTS
  );

  // Active Dashboard Filters
  const activeQuarterDefault = quarters.find((q) => q.isActive)?.id ?? 2;
  const [filters, setFilters] = useState<DashboardFilters>({
    sectionId: null,
    subjectId: null,
    quarterId: activeQuarterDefault,
  });

  // Modals & Notification Banner
  const [enrollOpen, setEnrollOpen] = useState(false);
  const [newAssessmentOpen, setNewAssessmentOpen] = useState(false);
  const [reviewingGap, setReviewingGap] = useState<EnrichedGapRow | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const showNotice = (message: string) => {
    setNotice(message);
  };

  // Lookup Maps
  const sectionMap = useMemo(() => new Map(sections.map((s) => [s.id, s])), [sections]);
  const subjectMap = useMemo(() => new Map(subjects.map((s) => [s.id, s])), [subjects]);
  const pupilMap = useMemo(() => new Map(pupils.map((p) => [p.id, p])), [pupils]);
  const competencyMap = useMemo(
    () => new Map(competencies.map((c) => [c.id, c])),
    [competencies]
  );

  const currentQuarter =
    quarters.find((q) => q.id === filters.quarterId) ?? quarters[1] ?? quarters[0];

  // Derived DSS Analytics
  const metrics = useMemo(
    () => computeDashboardMetrics(pupils, gaps, assessments, scores, filters),
    [pupils, gaps, assessments, scores, filters]
  );

  const subjectPerf = useMemo(
    () => computeSubjectPerformance(subjects, assessments, scores, pupils, gaps, filters),
    [subjects, assessments, scores, pupils, gaps, filters]
  );

  const prePostData = useMemo(
    () => computePrePostComparison(subjects, gaps, pupils, filters),
    [subjects, gaps, pupils, filters]
  );

  const enrichedGaps: EnrichedGapRow[] = useMemo(() => {
    return gaps
      .map((g) => {
        const pupil = pupilMap.get(g.pupilId);
        const subject = subjectMap.get(g.subjectId);
        const comp = competencyMap.get(g.competencyId);
        if (!pupil || !subject) return null;
        const section = sectionMap.get(pupil.sectionId);
        if (!section) return null;
        return {
          ...g,
          pupil,
          section,
          subject,
          competencyCode: comp?.code ?? 'COMP',
          competencyDescription: comp?.description ?? '',
        };
      })
      .filter((row): row is EnrichedGapRow => row !== null);
  }, [gaps, pupilMap, subjectMap, competencyMap, sectionMap]);

  const recentCriticalGaps = useMemo(() => {
    return enrichedGaps
      .filter((g) => {
        if (g.quarterId !== filters.quarterId) return false;
        if (g.status === 'Resolved' || g.status === 'Dismissed') return false;
        if (g.pupil.status !== 'Active') return false;
        if (filters.sectionId !== null && g.pupil.sectionId !== filters.sectionId) return false;
        if (filters.subjectId !== null && g.subjectId !== filters.subjectId) return false;
        return true;
      })
      .sort((a, b) => {
        const rankA = a.gapLevel === 'Critical Gap' ? 1 : 2;
        const rankB = b.gapLevel === 'Critical Gap' ? 1 : 2;
        if (rankA !== rankB) return rankA - rankB;
        return a.averageScore - b.averageScore;
      })
      .slice(0, 6);
  }, [enrichedGaps, filters]);

  const pendingApprovalsCount = teacherRequests.filter((r) => r.status === 'pending').length;

  // Handlers
  const handleRunDssScan = () => {
    const result = runDssScan(pupils, assessments, scores, gaps, filters.quarterId);
    setGaps(result.updatedGaps);
    showNotice(
      `DSS scan completed for ${currentQuarter.quarterName}: ${result.newCount} new gap(s) flagged, ${result.updatedCount} record(s) refreshed.`
    );
  };

  const handleEnrollPupil = (newPupil: Omit<Pupil, 'id'>) => {
    const nextId = pupils.reduce((m, p) => Math.max(m, p.id), 0) + 1;
    setPupils((prev) => [...prev, { id: nextId, ...newPupil }]);
    showNotice(`Enrolled ${newPupil.firstName} ${newPupil.lastName} (LRN ${newPupil.lrn}).`);
  };

  const handleCreateAssessment = (newAssessment: Omit<Assessment, 'id'>) => {
    const nextId = assessments.reduce((m, a) => Math.max(m, a.id), 0) + 1;
    setAssessments((prev) => [{ id: nextId, ...newAssessment }, ...prev]);
    setActiveView('scores');
    showNotice(`Created assessment "${newAssessment.title}". Ready for score entry.`);
  };

  const handleSaveScore = (assessmentId: number, pupilId: number, rawScore: number) => {
    setScores((prev) => {
      const idx = prev.findIndex(
        (s) => s.assessmentId === assessmentId && s.pupilId === pupilId
      );
      if (idx >= 0) {
        const copy = [...prev];
        copy[idx] = { ...copy[idx], rawScore };
        return copy;
      }
      const nextId = prev.reduce((m, s) => Math.max(m, s.id), 0) + 1;
      return [...prev, { id: nextId, assessmentId, pupilId, rawScore }];
    });
  };

  const handleUpdateGap = (updated: LearningGap) => {
    setGaps((prev) => prev.map((g) => (g.id === updated.id ? updated : g)));
    const p = pupilMap.get(updated.pupilId);
    showNotice(
      `Saved intervention decision for ${p ? `${p.firstName} ${p.lastName}` : 'pupil'} (${updated.status}).`
    );
  };

  const handleTeacherDecision = (id: number, decision: 'approved' | 'declined') => {
    setTeacherRequests((prev) =>
      prev.map((r) => (r.id === id ? { ...r, status: decision } : r))
    );
    showNotice(`Teacher registration request marked as ${decision}.`);
  };

  const navItems: { id: NavView; label: string; icon: React.ReactNode; badge?: number }[] = [
    {
      id: 'dashboard',
      label: 'Executive Dashboard',
      icon: <LayoutDashboard className="w-4 h-4 shrink-0" />,
    },
    {
      id: 'pupils',
      label: 'Pupils & Roster',
      icon: <Users className="w-4 h-4 shrink-0" />,
    },
    {
      id: 'scores',
      label: 'Assessments & Scores',
      icon: <Calculator className="w-4 h-4 shrink-0" />,
    },
    {
      id: 'decisions',
      label: 'Decision Queue',
      icon: <ClipboardCheck className="w-4 h-4 shrink-0" />,
      badge: gaps.filter(
        (g) => g.quarterId === filters.quarterId && g.status === 'Pending Review'
      ).length,
    },
    {
      id: 'progress',
      label: 'Progress Tracker',
      icon: <LineChart className="w-4 h-4 shrink-0" />,
    },
    {
      id: 'approvals',
      label: 'Teacher Approvals',
      icon: <UserCheck className="w-4 h-4 shrink-0" />,
      badge: pendingApprovalsCount,
    },
  ];

  const activeNavLabel = navItems.find((n) => n.id === activeView)?.label ?? 'Executive Dashboard';
  const hasCustomFilters =
    filters.sectionId !== null ||
    filters.subjectId !== null ||
    filters.quarterId !== activeQuarterDefault;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex">
      {/* Mobile Sidebar Backdrop */}
      {mobileNavOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/40 lg:hidden"
          onClick={() => setMobileNavOpen(false)}
        />
      )}

      {/* Workspace Sidebar (256px) */}
      <aside
        className={`fixed lg:sticky top-0 left-0 z-50 h-screen w-64 bg-white border-r border-slate-200 flex flex-col justify-between transition-transform duration-150 lg:translate-x-0 ${
          mobileNavOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div>
          <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              {!crestError ? (
                <img
                  src={SCHOOL_INFO.crestUrl}
                  alt="Diffun Central School Integrated SPED Center Crest"
                  referrerPolicy="no-referrer"
                  onError={() => setCrestError(true)}
                  className="w-10 h-10 rounded-full object-cover border border-slate-200 shrink-0 bg-white"
                />
              ) : (
                <div className="w-10 h-10 rounded-full bg-blue-50 border border-blue-200 flex items-center justify-center text-blue-700 font-bold text-xs shrink-0">
                  DCS
                </div>
              )}
              <div className="min-w-0">
                <div className="text-base font-bold tracking-tight text-slate-900 font-display truncate">
                  PupilSense
                </div>
                <div className="text-[11px] text-slate-500 truncate">
                  {SCHOOL_INFO.name}
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setMobileNavOpen(false)}
              className="lg:hidden p-1.5 rounded-lg text-slate-500 hover:bg-slate-100"
              aria-label="Close navigation"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <nav className="p-3 space-y-1" aria-label="Primary Workspace Navigation">
            {navItems.map((item) => {
              const isActive = activeView === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setActiveView(item.id);
                    setMobileNavOpen(false);
                  }}
                  className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-blue-50 text-blue-800'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                  }`}
                >
                  <span className="flex items-center gap-2.5 truncate">
                    {item.icon}
                    <span className="truncate">{item.label}</span>
                  </span>
                  {item.badge !== undefined && item.badge > 0 && (
                    <span className="text-xs font-semibold tabular-nums text-slate-500">
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="p-4 border-t border-slate-200 text-xs text-slate-500 space-y-1">
          <div className="font-semibold text-slate-700">{SCHOOL_INFO.subtitle}</div>
          <div>
            Est. {SCHOOL_INFO.established} · SY {SCHOOL_INFO.schoolYear}
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Contextual Top Header */}
        <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-slate-200 px-4 sm:px-8 py-3 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              className="lg:hidden p-2 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50"
              aria-label="Open navigation menu"
            >
              <Menu className="w-4 h-4" />
            </button>
            <div className="flex items-center gap-2 text-xs sm:text-sm text-slate-500 truncate">
              <span className="font-medium text-slate-700 hidden sm:inline">
                {SCHOOL_INFO.name}
              </span>
              <span className="hidden sm:inline" aria-hidden="true">
                /
              </span>
              <span className="font-semibold text-slate-900 truncate">
                {activeNavLabel}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={handleRunDssScan}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Run DSS Scan
            </button>
            <button
              type="button"
              onClick={() => setNewAssessmentOpen(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-blue-700 rounded-lg hover:bg-blue-800 transition-colors whitespace-nowrap shrink-0"
            >
              <ClipboardPlus className="w-3.5 h-3.5" />
              New Assessment
            </button>
          </div>
        </header>

        {/* Main Workspace Container */}
        <main className="flex-1 px-4 sm:px-8 py-6 max-w-[1360px] w-full mx-auto space-y-6">
          {notice && (
            <div className="bg-blue-50 border border-blue-200 rounded-xl px-4 py-3 flex items-center justify-between gap-4 text-sm text-blue-900">
              <span>{notice}</span>
              <button
                type="button"
                onClick={() => setNotice(null)}
                className="p-1 rounded-md text-blue-700 hover:bg-blue-100"
                aria-label="Dismiss notification"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          {activeView === 'dashboard' && (
            <div className="space-y-6">
              {/* Dashboard Welcome Header */}
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                <div>
                  <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 font-display text-balance">
                    Decision Support Dashboard
                  </h1>
                  <p className="text-sm text-slate-600 mt-1">
                    Real-time academic performance, learning gap detection, and intervention monitoring for{' '}
                    <strong className="text-slate-900">{currentQuarter.quarterName}</strong> (SY{' '}
                    {SCHOOL_INFO.schoolYear})
                  </p>
                </div>
                <div className="text-xs text-slate-500">
                  {SCHOOL_INFO.name} · {SCHOOL_INFO.subtitle}
                </div>
              </div>

              {/* Admin Pending Registration Alert */}
              {pendingApprovalsCount > 0 && (
                <div className="bg-amber-50 border border-amber-200 rounded-xl px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-start sm:items-center gap-3">
                    <UserPlus className="w-5 h-5 text-amber-700 shrink-0 mt-0.5 sm:mt-0" />
                    <div>
                      <div className="text-sm font-semibold text-amber-950">
                        Pending Teacher Registration Requests
                      </div>
                      <div className="text-xs text-amber-800 mt-0.5">
                        There are <strong className="tabular-nums">{pendingApprovalsCount}</strong> teacher registration request(s) waiting for administrative approval.
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveView('approvals')}
                    className="px-4 py-2 text-xs font-semibold text-amber-950 bg-amber-200/80 hover:bg-amber-200 rounded-lg transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto"
                  >
                    Review & Approve
                  </button>
                </div>
              )}

              {/* Teacher Quick Start & Action Shortcuts */}
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                <button
                  type="button"
                  onClick={() => setEnrollOpen(true)}
                  className="bg-white border border-slate-200 hover:border-blue-300 rounded-xl p-4 flex items-center gap-3.5 text-left transition-colors"
                >
                  <div className="w-10 h-10 rounded-lg bg-blue-50 text-blue-700 flex items-center justify-center shrink-0">
                    <UserPlus className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-slate-900 truncate">
                      1. Enroll Pupils
                    </div>
                    <div className="text-xs text-slate-500 truncate">
                      Add learners to class roster
                    </div>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setNewAssessmentOpen(true)}
                  className="bg-white border border-slate-200 hover:border-cyan-300 rounded-xl p-4 flex items-center gap-3.5 text-left transition-colors"
                >
                  <div className="w-10 h-10 rounded-lg bg-cyan-50 text-cyan-700 flex items-center justify-center shrink-0">
                    <ClipboardPlus className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-slate-900 truncate">
                      2. New Assessment
                    </div>
                    <div className="text-xs text-slate-500 truncate">
                      Quizzes, tasks & exams
                    </div>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveView('scores')}
                  className="bg-white border border-slate-200 hover:border-amber-300 rounded-xl p-4 flex items-center gap-3.5 text-left transition-colors"
                >
                  <div className="w-10 h-10 rounded-lg bg-amber-50 text-amber-700 flex items-center justify-center shrink-0">
                    <Calculator className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-slate-900 truncate">
                      3. Enter Scores
                    </div>
                    <div className="text-xs text-slate-500 truncate">
                      Input & compute percentages
                    </div>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveView('progress')}
                  className="bg-white border border-slate-200 hover:border-emerald-300 rounded-xl p-4 flex items-center gap-3.5 text-left transition-colors"
                >
                  <div className="w-10 h-10 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0">
                    <LineChart className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-slate-900 truncate">
                      4. Progress Tracker
                    </div>
                    <div className="text-xs text-slate-500 truncate">
                      Multi-term mastery graphs
                    </div>
                  </div>
                </button>
              </div>

              {/* Dynamic Filter Bar */}
              <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-wrap items-center gap-3">
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-700 mr-1">
                  <SlidersHorizontal className="w-4 h-4 text-slate-500" />
                  Filter Analytics:
                </div>

                <select
                  aria-label="Filter by Class Section"
                  value={filters.sectionId ?? ''}
                  onChange={(e) =>
                    setFilters((prev) => ({
                      ...prev,
                      sectionId: e.target.value === '' ? null : Number(e.target.value),
                    }))
                  }
                  className="px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white min-w-[190px] focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
                >
                  <option value="">All Class Sections</option>
                  {sections.map((sec) => (
                    <option key={sec.id} value={sec.id}>
                      {sec.gradeName} - {sec.name}
                    </option>
                  ))}
                </select>

                <select
                  aria-label="Filter by Subject"
                  value={filters.subjectId ?? ''}
                  onChange={(e) =>
                    setFilters((prev) => ({
                      ...prev,
                      subjectId: e.target.value === '' ? null : Number(e.target.value),
                    }))
                  }
                  className="px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white min-w-[175px] focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
                >
                  <option value="">All Subjects</option>
                  {subjects.map((sub) => (
                    <option key={sub.id} value={sub.id}>
                      {sub.name}
                    </option>
                  ))}
                </select>

                <select
                  aria-label="Filter by Quarter"
                  value={filters.quarterId}
                  onChange={(e) =>
                    setFilters((prev) => ({
                      ...prev,
                      quarterId: Number(e.target.value),
                    }))
                  }
                  className="px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white min-w-[160px] focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
                >
                  {quarters.map((q) => (
                    <option key={q.id} value={q.id}>
                      {q.quarterName} {q.isActive ? '(Active)' : ''}
                    </option>
                  ))}
                </select>

                {hasCustomFilters && (
                  <button
                    type="button"
                    onClick={() =>
                      setFilters({
                        sectionId: null,
                        subjectId: null,
                        quarterId: activeQuarterDefault,
                      })
                    }
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    Reset
                  </button>
                )}
              </div>

              {/* 6 High-Level Metric Stat Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
                <div className="bg-white border border-slate-200 rounded-xl p-4 flex items-start justify-between gap-3">
                  <div>
                    <div className="text-xs font-medium text-slate-500">
                      Total Enrolled Pupils
                    </div>
                    <div className="text-2xl font-bold text-slate-900 tabular-nums mt-1 font-display">
                      {metrics.totalPupils}
                    </div>
                    <div className="text-xs text-slate-400 mt-1">
                      Active enrolled learners
                    </div>
                  </div>
                  <div className="p-2 rounded-lg bg-blue-50 text-blue-700 shrink-0">
                    <Users className="w-4 h-4" />
                  </div>
                </div>

                <div className="bg-white border border-slate-200 rounded-xl p-4 flex items-start justify-between gap-3">
                  <div>
                    <div className="text-xs font-medium text-slate-500">
                      Critical Gaps (&lt; 60%)
                    </div>
                    <div className="text-2xl font-bold text-red-700 tabular-nums mt-1 font-display">
                      {metrics.criticalGaps}
                    </div>
                    <div className="text-xs text-slate-400 mt-1">
                      Urgent remediation needed
                    </div>
                  </div>
                  <div className="p-2 rounded-lg bg-red-50 text-red-600 shrink-0">
                    <AlertTriangle className="w-4 h-4" />
                  </div>
                </div>

                <div className="bg-white border border-slate-200 rounded-xl p-4 flex items-start justify-between gap-3">
                  <div>
                    <div className="text-xs font-medium text-slate-500">
                      Needs Support (60–74%)
                    </div>
                    <div className="text-2xl font-bold text-amber-700 tabular-nums mt-1 font-display">
                      {metrics.needsSupport}
                    </div>
                    <div className="text-xs text-slate-400 mt-1">
                      Supplemental exercises
                    </div>
                  </div>
                  <div className="p-2 rounded-lg bg-amber-50 text-amber-600 shrink-0">
                    <AlertCircle className="w-4 h-4" />
                  </div>
                </div>

                <div className="bg-white border border-slate-200 rounded-xl p-4 flex items-start justify-between gap-3">
                  <div>
                    <div className="text-xs font-medium text-slate-500">
                      Stable / Mastered (≥ 75%)
                    </div>
                    <div className="text-2xl font-bold text-emerald-700 tabular-nums mt-1 font-display">
                      {metrics.stablePupils}
                    </div>
                    <div className="text-xs text-slate-400 mt-1">
                      Performing satisfactorily
                    </div>
                  </div>
                  <div className="p-2 rounded-lg bg-emerald-50 text-emerald-600 shrink-0">
                    <CheckCircle2 className="w-4 h-4" />
                  </div>
                </div>

                <div className="bg-white border border-slate-200 rounded-xl p-4 flex items-start justify-between gap-3">
                  <div>
                    <div className="text-xs font-medium text-slate-500">
                      Active Interventions
                    </div>
                    <div className="text-2xl font-bold text-blue-700 tabular-nums mt-1 font-display">
                      {metrics.activeInterventions}
                    </div>
                    <div className="text-xs text-slate-400 mt-1">
                      Remediation in progress
                    </div>
                  </div>
                  <div className="p-2 rounded-lg bg-blue-50 text-blue-600 shrink-0">
                    <HeartHandshake className="w-4 h-4" />
                  </div>
                </div>

                <div className="bg-white border border-slate-200 rounded-xl p-4 flex items-start justify-between gap-3">
                  <div>
                    <div className="text-xs font-medium text-slate-500">
                      Resolution Success Rate
                    </div>
                    <div className="text-2xl font-bold text-emerald-700 tabular-nums mt-1 font-display">
                      {metrics.resolutionRate}%
                    </div>
                    <div className="text-xs text-slate-400 mt-1 tabular-nums">
                      {metrics.resolvedInterventions} gaps resolved
                    </div>
                  </div>
                  <div className="p-2 rounded-lg bg-emerald-50 text-emerald-600 shrink-0">
                    <Award className="w-4 h-4" />
                  </div>
                </div>
              </div>

              {/* Charts Grid */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <section className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-sm font-semibold text-slate-900 font-display">
                      Learning-Gap Classification Distribution
                    </h2>
                    <span className="text-xs text-slate-500">
                      {currentQuarter.quarterName}
                    </span>
                  </div>
                  <div className="flex-1 flex items-center">
                    <div className="w-full">
                      <GapDistributionChart
                        critical={metrics.criticalGaps}
                        support={metrics.needsSupport}
                        stable={metrics.stablePupils}
                      />
                    </div>
                  </div>
                </section>

                <section className="bg-white border border-slate-200 rounded-xl p-5">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-sm font-semibold text-slate-900 font-display">
                      Class Average Performance by Subject
                    </h2>
                    <span className="text-xs text-slate-500">
                      Mean Assessment %
                    </span>
                  </div>
                  <SubjectPerformanceChart data={subjectPerf} />
                </section>
              </div>

              {/* Pre vs Post Intervention Comparison */}
              <section className="bg-white border border-slate-200 rounded-xl p-5">
                <div className="flex items-center justify-between mb-3">
                  <h2 className="text-sm font-semibold text-slate-900 font-display">
                    Pre vs Post Intervention Progress Comparison
                  </h2>
                  <span className="text-xs text-slate-500">
                    Tracked Remediation Cohorts
                  </span>
                </div>
                <PrePostComparisonChart data={prePostData} />
              </section>

              {/* Pupils Requiring Teacher Attention Table */}
              <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
                <div className="px-5 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 text-red-600 shrink-0" />
                    <h2 className="text-sm font-semibold text-slate-900 font-display">
                      Pupils Requiring Teacher Attention
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveView('decisions')}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
                  >
                    <ClipboardCheck className="w-3.5 h-3.5" />
                    View All in Review Queue
                  </button>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                        <th className="py-3 px-4">Pupil Name & LRN</th>
                        <th className="py-3 px-4">Class Section</th>
                        <th className="py-3 px-4">Subject</th>
                        <th className="py-3 px-4 text-right">Mastery Score</th>
                        <th className="py-3 px-4">Gap Level</th>
                        <th className="py-3 px-4">Review Status</th>
                        <th className="py-3 px-4 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-sm">
                      {recentCriticalGaps.length === 0 ? (
                        <tr>
                          <td
                            colSpan={7}
                            className="py-10 text-center text-emerald-700 font-medium"
                          >
                            No active unaddressed learning gaps found for this filter.
                          </td>
                        </tr>
                      ) : (
                        recentCriticalGaps.map((rg) => (
                          <tr
                            key={rg.id}
                            className="hover:bg-slate-50/70 transition-colors"
                          >
                            <td className="py-3 px-4">
                              <div className="font-semibold text-slate-900">
                                {rg.pupil.lastName}, {rg.pupil.firstName}
                              </div>
                              <div className="text-xs text-slate-500 mt-0.5">
                                LRN:{' '}
                                <span className="font-mono tabular-nums">
                                  {rg.pupil.lrn}
                                </span>
                              </div>
                            </td>
                            <td className="py-3 px-4 text-slate-700">
                              {rg.section.gradeName} - {rg.section.name}
                            </td>
                            <td className="py-3 px-4">
                              <div className="font-medium text-slate-900">
                                {rg.subject.name}
                              </div>
                              <div className="text-xs font-mono text-slate-500">
                                {rg.competencyCode}
                              </div>
                            </td>
                            <td className="py-3 px-4 text-right">
                              <span
                                className={`font-bold tabular-nums ${
                                  rg.gapLevel === 'Critical Gap'
                                    ? 'text-red-700'
                                    : 'text-amber-700'
                                }`}
                              >
                                {formatPct(rg.averageScore)}
                              </span>
                            </td>
                            <td className="py-3 px-4">
                              <GapLevelBadge level={rg.gapLevel} />
                            </td>
                            <td className="py-3 px-4">
                              <GapStatusBadge status={rg.status} />
                            </td>
                            <td className="py-3 px-4 text-right">
                              <button
                                type="button"
                                onClick={() => setReviewingGap(rg)}
                                className="px-3.5 py-1.5 text-xs font-medium text-white bg-blue-700 rounded-lg hover:bg-blue-800 transition-colors whitespace-nowrap shrink-0"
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
              </section>
            </div>
          )}

          {activeView === 'pupils' && (
            <PupilsView
              pupils={pupils}
              sections={sections}
              gaps={gaps}
              onOpenEnroll={() => setEnrollOpen(true)}
            />
          )}

          {activeView === 'scores' && (
            <ScoreEntryView
              assessments={assessments}
              pupils={pupils}
              scores={scores}
              sections={sections}
              subjects={subjects}
              quarters={quarters}
              onSaveScore={handleSaveScore}
              onOpenNewAssessment={() => setNewAssessmentOpen(true)}
            />
          )}

          {activeView === 'decisions' && (
            <DecisionQueueView
              gapRows={enrichedGaps}
              onReviewGap={(row) => setReviewingGap(row)}
            />
          )}

          {activeView === 'progress' && (
            <ProgressTrackerView
              pupils={pupils}
              sections={sections}
              gaps={gaps}
              subjects={subjects}
            />
          )}

          {activeView === 'approvals' && (
            <TeacherApprovalsView
              requests={teacherRequests}
              onDecision={handleTeacherDecision}
            />
          )}
        </main>
      </div>

      {/* Modals */}
      {enrollOpen && (
        <EnrollPupilModal
          sections={sections}
          onClose={() => setEnrollOpen(false)}
          onSave={handleEnrollPupil}
        />
      )}

      {newAssessmentOpen && (
        <NewAssessmentModal
          sections={sections}
          subjects={subjects}
          quarters={quarters}
          competencies={competencies}
          defaultQuarterId={filters.quarterId}
          onClose={() => setNewAssessmentOpen(false)}
          onSave={handleCreateAssessment}
        />
      )}

      {reviewingGap && (
        <ReviewGapModal
          gapRow={reviewingGap}
          onClose={() => setReviewingGap(null)}
          onUpdateGap={handleUpdateGap}
        />
      )}
    </div>
  );
}
