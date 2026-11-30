export type GapLevel = 'Critical Gap' | 'Needs Support' | 'Stable';
export type GapStatus = 'Pending Review' | 'Intervention Active' | 'Resolved' | 'Dismissed';
export type AssessmentType = 'Quiz' | 'Performance Task' | 'Quarterly Exam' | 'Diagnostic';

export interface Section {
  id: number;
  name: string;
  gradeName: string;
  levelOrder: number;
  isSped?: boolean;
}

export interface Subject {
  id: number;
  name: string;
  code: string;
}

export interface Quarter {
  id: number;
  quarterName: string;
  orderNum: number;
  isActive: boolean;
}

export interface Competency {
  id: number;
  code: string;
  subjectId: number;
  description: string;
}

export interface Pupil {
  id: number;
  lrn: string;
  firstName: string;
  lastName: string;
  sectionId: number;
  status: 'Active' | 'Inactive';
  spedAccommodation?: string;
}

export interface Assessment {
  id: number;
  title: string;
  type: AssessmentType;
  subjectId: number;
  sectionId: number;
  quarterId: number;
  competencyId: number;
  maxScore: number;
  dateConducted: string;
}

export interface ScoreRecord {
  id: number;
  assessmentId: number;
  pupilId: number;
  rawScore: number;
}

export interface LearningGap {
  id: number;
  pupilId: number;
  subjectId: number;
  competencyId: number;
  quarterId: number;
  averageScore: number;
  preScore: number;
  postScore: number | null;
  gapLevel: GapLevel;
  status: GapStatus;
  interventionStrategy?: string;
  teacherNotes?: string;
  updatedAt: string;
}

export interface TeacherRequest {
  id: number;
  fullName: string;
  email: string;
  assignedGrade: string;
  specialization: string;
  requestedAt: string;
  status: 'pending' | 'approved' | 'declined';
}

export type NavView =
  | 'dashboard'
  | 'pupils'
  | 'scores'
  | 'decisions'
  | 'progress'
  | 'approvals';

export interface DashboardFilters {
  sectionId: number | null;
  subjectId: number | null;
  quarterId: number;
}
