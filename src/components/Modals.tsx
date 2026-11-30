import React, { useState } from 'react';
import { X } from 'lucide-react';
import { INTERVENTION_RECOMMENDATIONS } from '../data/initialData';
import {
  Assessment,
  AssessmentType,
  Competency,
  GapStatus,
  LearningGap,
  Pupil,
  Quarter,
  Section,
  Subject,
} from '../types/pupilsense';
import { classifyScore, EnrichedGapRow, formatPct } from '../utils/dssEngine';
import { GapLevelBadge } from './StatusBadge';

interface EnrollPupilModalProps {
  sections: Section[];
  onClose: () => void;
  onSave: (pupil: Omit<Pupil, 'id'>) => void;
}

export const EnrollPupilModal: React.FC<EnrollPupilModalProps> = ({
  sections,
  onClose,
  onSave,
}) => {
  const [lrn, setLrn] = useState('102481190');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [sectionId, setSectionId] = useState<number>(sections[0]?.id ?? 1);
  const [spedAccommodation, setSpedAccommodation] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!firstName.trim() || !lastName.trim() || lrn.trim().length < 6) {
      setError('Please enter a valid LRN (at least 6 digits), first name, and last name.');
      return;
    }
    onSave({
      lrn: lrn.trim(),
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      sectionId,
      status: 'Active',
      spedAccommodation: spedAccommodation.trim() || undefined,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/40 flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-labelledby="enroll-title">
      <div className="bg-white border border-slate-200 rounded-xl w-full max-w-lg shadow-lg">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
          <h2 id="enroll-title" className="text-base font-semibold text-slate-900 font-display">
            Enroll New Pupil
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
            aria-label="Close modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
              {error}
            </div>
          )}

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1.5">
              Learner Reference Number (LRN)
            </label>
            <input
              type="text"
              value={lrn}
              onChange={(e) => setLrn(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg font-mono focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
              placeholder="102481190150"
              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                First Name
              </label>
              <input
                type="text"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
                placeholder="e.g., Marco"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                Last Name
              </label>
              <input
                type="text"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
                placeholder="e.g., Evangelista"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1.5">
              Class Section
            </label>
            <select
              value={sectionId}
              onChange={(e) => setSectionId(Number(e.target.value))}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
            >
              {sections.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.gradeName} - {s.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1.5">
              SPED Accommodation (Optional)
            </label>
            <input
              type="text"
              value={spedAccommodation}
              onChange={(e) => setSpedAccommodation(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
              placeholder="e.g., Visual cue cards, extended time"
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-sm font-medium text-white bg-blue-700 rounded-lg hover:bg-blue-800 transition-colors whitespace-nowrap shrink-0"
            >
              Enroll Pupil
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

interface NewAssessmentModalProps {
  sections: Section[];
  subjects: Subject[];
  quarters: Quarter[];
  competencies: Competency[];
  defaultQuarterId: number;
  onClose: () => void;
  onSave: (assessment: Omit<Assessment, 'id'>) => void;
}

export const NewAssessmentModal: React.FC<NewAssessmentModalProps> = ({
  sections,
  subjects,
  quarters,
  competencies,
  defaultQuarterId,
  onClose,
  onSave,
}) => {
  const [title, setTitle] = useState('');
  const [type, setType] = useState<AssessmentType>('Quiz');
  const [sectionId, setSectionId] = useState<number>(sections[2]?.id ?? 1);
  const [subjectId, setSubjectId] = useState<number>(subjects[0]?.id ?? 1);
  const [quarterId, setQuarterId] = useState<number>(defaultQuarterId);
  const availableCompetencies = competencies.filter((c) => c.subjectId === subjectId);
  const [competencyId, setCompetencyId] = useState<number>(
    availableCompetencies[0]?.id ?? competencies[0]?.id ?? 1
  );
  const [maxScore, setMaxScore] = useState<number>(30);

  const handleSubjectChange = (nextSubId: number) => {
    setSubjectId(nextSubId);
    const match = competencies.find((c) => c.subjectId === nextSubId);
    if (match) setCompetencyId(match.id);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || maxScore <= 0) return;
    onSave({
      title: title.trim(),
      type,
      sectionId,
      subjectId,
      quarterId,
      competencyId,
      maxScore,
      dateConducted: new Date().toISOString().slice(0, 10),
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/40 flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-labelledby="ass-title">
      <div className="bg-white border border-slate-200 rounded-xl w-full max-w-lg shadow-lg">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
          <h2 id="ass-title" className="text-base font-semibold text-slate-900 font-display">
            Create New Assessment
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
            aria-label="Close modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1.5">
              Assessment Title
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
              placeholder="e.g., Q2 Fractions Concept Check"
              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                Assessment Type
              </label>
              <select
                value={type}
                onChange={(e) => setType(e.target.value as AssessmentType)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
              >
                <option value="Quiz">Quiz</option>
                <option value="Performance Task">Performance Task</option>
                <option value="Quarterly Exam">Quarterly Exam</option>
                <option value="Diagnostic">Diagnostic</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                Maximum Score
              </label>
              <input
                type="number"
                min={5}
                max={200}
                value={maxScore}
                onChange={(e) => setMaxScore(Number(e.target.value))}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg tabular-nums focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                Class Section
              </label>
              <select
                value={sectionId}
                onChange={(e) => setSectionId(Number(e.target.value))}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
              >
                {sections.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.gradeName} - {s.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                Subject
              </label>
              <select
                value={subjectId}
                onChange={(e) => handleSubjectChange(Number(e.target.value))}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
              >
                {subjects.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                Quarter
              </label>
              <select
                value={quarterId}
                onChange={(e) => setQuarterId(Number(e.target.value))}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
              >
                {quarters.map((q) => (
                  <option key={q.id} value={q.id}>
                    {q.quarterName}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                Target Competency
              </label>
              <select
                value={competencyId}
                onChange={(e) => setCompetencyId(Number(e.target.value))}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
              >
                {(availableCompetencies.length > 0 ? availableCompetencies : competencies).map(
                  (c) => (
                    <option key={c.id} value={c.id}>
                      {c.code}
                    </option>
                  )
                )}
              </select>
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-sm font-medium text-white bg-blue-700 rounded-lg hover:bg-blue-800 transition-colors whitespace-nowrap shrink-0"
            >
              Create & Enter Scores
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

interface ReviewGapModalProps {
  gapRow: EnrichedGapRow;
  onClose: () => void;
  onUpdateGap: (updated: LearningGap) => void;
}

export const ReviewGapModal: React.FC<ReviewGapModalProps> = ({
  gapRow,
  onClose,
  onUpdateGap,
}) => {
  const recommendations = INTERVENTION_RECOMMENDATIONS[gapRow.subjectId] ?? [];
  const [strategy, setStrategy] = useState(
    gapRow.interventionStrategy ?? recommendations[0] ?? ''
  );
  const [status, setStatus] = useState<GapStatus>(
    gapRow.status === 'Pending Review' ? 'Intervention Active' : gapRow.status
  );
  const [postScoreInput, setPostScoreInput] = useState<string>(
    gapRow.postScore !== null ? String(gapRow.postScore) : ''
  );
  const [notes, setNotes] = useState(gapRow.teacherNotes ?? '');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedPost =
      postScoreInput.trim() === '' ? null : Math.min(100, Math.max(0, Number(postScoreInput)));
    const nextAvg = parsedPost !== null ? parsedPost : gapRow.averageScore;
    const nextStatus =
      parsedPost !== null && parsedPost >= 75 ? 'Resolved' : status;

    onUpdateGap({
      id: gapRow.id,
      pupilId: gapRow.pupilId,
      subjectId: gapRow.subjectId,
      competencyId: gapRow.competencyId,
      quarterId: gapRow.quarterId,
      averageScore: nextAvg,
      preScore: gapRow.preScore,
      postScore: parsedPost,
      gapLevel: classifyScore(nextAvg),
      status: nextStatus,
      interventionStrategy: strategy.trim(),
      teacherNotes: notes.trim(),
      updatedAt: new Date().toISOString().slice(0, 10),
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/40 flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-labelledby="review-title">
      <div className="bg-white border border-slate-200 rounded-xl w-full max-w-xl shadow-lg max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
          <div>
            <h2 id="review-title" className="text-base font-semibold text-slate-900 font-display">
              Decision Support Review & Intervention
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              {gapRow.pupil.lastName}, {gapRow.pupil.firstName} · LRN {gapRow.pupil.lrn} · {gapRow.section.gradeName} - {gapRow.section.name}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
            aria-label="Close modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 p-4 bg-slate-50 border border-slate-200 rounded-lg">
            <div>
              <div className="text-xs text-slate-500">Subject & Competency</div>
              <div className="text-sm font-semibold text-slate-900 mt-0.5">
                {gapRow.subject.name}
              </div>
              <div className="text-xs font-mono text-slate-500 mt-0.5">
                {gapRow.competencyCode}
              </div>
            </div>
            <div>
              <div className="text-xs text-slate-500">Baseline / Current Score</div>
              <div className="text-lg font-bold text-slate-900 tabular-nums mt-0.5">
                {formatPct(gapRow.averageScore)}
              </div>
            </div>
            <div>
              <div className="text-xs text-slate-500">Classification</div>
              <div className="mt-1">
                <GapLevelBadge level={gapRow.gapLevel} />
              </div>
            </div>
          </div>

          <div className="text-xs text-slate-600">
            <span className="font-semibold text-slate-800">Competency Target: </span>
            {gapRow.competencyDescription}
          </div>

          {recommendations.length > 0 && (
            <div>
              <div className="text-xs font-medium text-slate-700 mb-2">
                Suggested Evidence-Based Strategies (Click to select)
              </div>
              <div className="space-y-1.5">
                {recommendations.map((rec) => (
                  <button
                    key={rec}
                    type="button"
                    onClick={() => setStrategy(rec)}
                    className={`w-full text-left px-3 py-2 rounded-lg text-xs border transition-colors ${
                      strategy === rec
                        ? 'border-blue-600 bg-blue-50 text-blue-900 font-medium'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {rec}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1.5">
              Assigned Intervention Strategy
            </label>
            <input
              type="text"
              value={strategy}
              onChange={(e) => setStrategy(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
              placeholder="Specify tailored intervention plan..."
              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                Decision Status
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as GapStatus)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
              >
                <option value="Pending Review">Pending Review</option>
                <option value="Intervention Active">Intervention Active</option>
                <option value="Resolved">Resolved (Mastery Achieved)</option>
                <option value="Dismissed">Dismissed</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                Post-Intervention Score % (Optional)
              </label>
              <input
                type="number"
                min={0}
                max={100}
                step="0.1"
                value={postScoreInput}
                onChange={(e) => setPostScoreInput(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg tabular-nums focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
                placeholder="e.g., 82.5"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1.5">
              Teacher Observation Notes
            </label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
              placeholder="Document pupil responsiveness and follow-up schedule..."
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-sm font-medium text-white bg-blue-700 rounded-lg hover:bg-blue-800 transition-colors whitespace-nowrap shrink-0"
            >
              Save Decision
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
