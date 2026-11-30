import {
  Assessment,
  Competency,
  LearningGap,
  Pupil,
  Quarter,
  ScoreRecord,
  Section,
  Subject,
  TeacherRequest,
} from '../types/pupilsense';

export const SCHOOL_INFO = {
  name: 'Diffun Central School',
  subtitle: 'Integrated SPED Center',
  established: '1950',
  schoolYear: '2026–2027',
  crestUrl: './assets/aistudio/School_1739795a.jpg',
};

export const INITIAL_SECTIONS: Section[] = [
  { id: 1, name: 'Sampaguita', gradeName: 'Grade 1', levelOrder: 1 },
  { id: 2, name: 'Narra', gradeName: 'Grade 2', levelOrder: 2 },
  { id: 3, name: 'Molave', gradeName: 'Grade 3', levelOrder: 3 },
  { id: 4, name: 'Mahogany', gradeName: 'Grade 4', levelOrder: 4 },
  { id: 5, name: 'Acacia', gradeName: 'Grade 5', levelOrder: 5 },
  { id: 6, name: 'Inclusive Resource', gradeName: 'SPED', levelOrder: 6, isSped: true },
];

export const INITIAL_SUBJECTS: Subject[] = [
  { id: 1, name: 'Mathematics', code: 'MATH' },
  { id: 2, name: 'English', code: 'ENG' },
  { id: 3, name: 'Science', code: 'SCI' },
  { id: 4, name: 'Filipino', code: 'FIL' },
  { id: 5, name: 'Reading & Literacy', code: 'LIT' },
];

export const INITIAL_QUARTERS: Quarter[] = [
  { id: 1, quarterName: 'Quarter 1', orderNum: 1, isActive: false },
  { id: 2, quarterName: 'Quarter 2', orderNum: 2, isActive: true },
  { id: 3, quarterName: 'Quarter 3', orderNum: 3, isActive: false },
  { id: 4, quarterName: 'Quarter 4', orderNum: 4, isActive: false },
];

export const INITIAL_COMPETENCIES: Competency[] = [
  {
    id: 1,
    code: 'M3NS-Ia-1',
    subjectId: 1,
    description: 'Visualizes and solves multi-digit subtraction with regrouping',
  },
  {
    id: 2,
    code: 'EN3RC-If-j-2.8',
    subjectId: 2,
    description: 'Makes inferences and draws conclusions from short narrative texts',
  },
  {
    id: 3,
    code: 'S4MT-Ia-1',
    subjectId: 3,
    description: 'Classifies materials based on ability to absorb water, float, or decay',
  },
  {
    id: 4,
    code: 'F2WG-IIa-1',
    subjectId: 4,
    description: 'Nagagamit ang magalang na pananalita sa angkop na sitwasyon',
  },
  {
    id: 5,
    code: 'LIT-SPED-02',
    subjectId: 5,
    description: 'Decodes CVC and sight words with phonemic blending support',
  },
  {
    id: 6,
    code: 'M4NS-IIb-2',
    subjectId: 1,
    description: 'Solves routine word problems involving multiplication and division',
  },
];

export const INITIAL_PUPILS: Pupil[] = [
  { id: 1, lrn: '102481190012', firstName: 'Mateo', lastName: 'Bautista', sectionId: 3, status: 'Active' },
  { id: 2, lrn: '102481190024', firstName: 'Althea', lastName: 'Villanueva', sectionId: 3, status: 'Active' },
  { id: 3, lrn: '102481190037', firstName: 'Liam', lastName: 'Mendoza', sectionId: 6, status: 'Active', spedAccommodation: 'Visual Cue Cards & Extra Time' },
  { id: 4, lrn: '102481190041', firstName: 'Sofia', lastName: 'Ramos', sectionId: 4, status: 'Active' },
  { id: 5, lrn: '102481190058', firstName: 'Gabriel', lastName: 'Castillo', sectionId: 2, status: 'Active' },
  { id: 6, lrn: '102481190063', firstName: 'Chloe', lastName: 'Aquino', sectionId: 6, status: 'Active', spedAccommodation: 'Multisensory Phonics Support' },
  { id: 7, lrn: '102481190075', firstName: 'Ethan', lastName: 'Dela Cruz', sectionId: 1, status: 'Active' },
  { id: 8, lrn: '102481190089', firstName: 'Hannah', lastName: 'Soriano', sectionId: 5, status: 'Active' },
  { id: 9, lrn: '102481190094', firstName: 'Noah', lastName: 'Pascual', sectionId: 4, status: 'Active' },
  { id: 10, lrn: '102481190105', firstName: 'Kyla', lastName: 'Navarro', sectionId: 2, status: 'Active' },
  { id: 11, lrn: '102481190118', firstName: 'Rafael', lastName: 'Tomas', sectionId: 5, status: 'Active' },
  { id: 12, lrn: '102481190126', firstName: 'Bianca', lastName: 'Fernandez', sectionId: 1, status: 'Active' },
  { id: 13, lrn: '102481190134', firstName: 'Lucas', lastName: 'Valdez', sectionId: 6, status: 'Active', spedAccommodation: 'Tactile Math Manipulatives' },
  { id: 14, lrn: '102481190142', firstName: 'Mia', lastName: 'Domingo', sectionId: 3, status: 'Active' },
];

export const INITIAL_ASSESSMENTS: Assessment[] = [
  {
    id: 1,
    title: 'Q2 Subtraction & Regrouping Diagnostic',
    type: 'Diagnostic',
    subjectId: 1,
    sectionId: 3,
    quarterId: 2,
    competencyId: 1,
    maxScore: 40,
    dateConducted: '2026-11-12',
  },
  {
    id: 2,
    title: 'Q2 Reading Inference Check',
    type: 'Quiz',
    subjectId: 2,
    sectionId: 3,
    quarterId: 2,
    competencyId: 2,
    maxScore: 30,
    dateConducted: '2026-11-15',
  },
  {
    id: 3,
    title: 'Q2 Properties of Matter Task',
    type: 'Performance Task',
    subjectId: 3,
    sectionId: 4,
    quarterId: 2,
    competencyId: 3,
    maxScore: 50,
    dateConducted: '2026-11-18',
  },
  {
    id: 4,
    title: 'Q2 Phonemic Blending Evaluation',
    type: 'Diagnostic',
    subjectId: 5,
    sectionId: 6,
    quarterId: 2,
    competencyId: 5,
    maxScore: 25,
    dateConducted: '2026-11-20',
  },
  {
    id: 5,
    title: 'Q2 Filipino Polite Expressions',
    type: 'Quiz',
    subjectId: 4,
    sectionId: 2,
    quarterId: 2,
    competencyId: 4,
    maxScore: 30,
    dateConducted: '2026-11-21',
  },
  {
    id: 6,
    title: 'Q2 Multiplication & Division Mastery',
    type: 'Quarterly Exam',
    subjectId: 1,
    sectionId: 4,
    quarterId: 2,
    competencyId: 6,
    maxScore: 50,
    dateConducted: '2026-11-24',
  },
  {
    id: 7,
    title: 'Q1 Baseline Numeracy Check',
    type: 'Diagnostic',
    subjectId: 1,
    sectionId: 3,
    quarterId: 1,
    competencyId: 1,
    maxScore: 40,
    dateConducted: '2026-09-10',
  },
];

export const INITIAL_SCORES: ScoreRecord[] = [
  // Assessment 1 (Molave Math, max 40)
  { id: 1, assessmentId: 1, pupilId: 1, rawScore: 19 }, // 47.5%
  { id: 2, assessmentId: 1, pupilId: 2, rawScore: 34 }, // 85.0%
  { id: 3, assessmentId: 1, pupilId: 14, rawScore: 27 }, // 67.5%
  // Assessment 2 (Molave English, max 30)
  { id: 4, assessmentId: 2, pupilId: 1, rawScore: 24 }, // 80.0%
  { id: 5, assessmentId: 2, pupilId: 2, rawScore: 20 }, // 66.7%
  { id: 6, assessmentId: 2, pupilId: 14, rawScore: 26 }, // 86.7%
  // Assessment 3 (Mahogany Science, max 50)
  { id: 7, assessmentId: 3, pupilId: 4, rawScore: 26 }, // 52.0%
  { id: 8, assessmentId: 3, pupilId: 9, rawScore: 41 }, // 82.0%
  // Assessment 4 (SPED Reading & Literacy, max 25)
  { id: 9, assessmentId: 4, pupilId: 3, rawScore: 13 }, // 52.0%
  { id: 10, assessmentId: 4, pupilId: 6, rawScore: 17 }, // 68.0%
  { id: 11, assessmentId: 4, pupilId: 13, rawScore: 20 }, // 80.0%
  // Assessment 5 (Narra Filipino, max 30)
  { id: 12, assessmentId: 5, pupilId: 5, rawScore: 21 }, // 70.0%
  { id: 13, assessmentId: 5, pupilId: 10, rawScore: 27 }, // 90.0%
  // Assessment 6 (Mahogany Math, max 50)
  { id: 14, assessmentId: 6, pupilId: 4, rawScore: 39 }, // 78.0%
  { id: 15, assessmentId: 6, pupilId: 9, rawScore: 28 }, // 56.0%
  // Assessment 7 (Q1 Molave Math, max 40)
  { id: 16, assessmentId: 7, pupilId: 1, rawScore: 16 }, // 40.0%
  { id: 17, assessmentId: 7, pupilId: 2, rawScore: 31 }, // 77.5%
  { id: 18, assessmentId: 7, pupilId: 14, rawScore: 24 }, // 60.0%
];

export const INITIAL_LEARNING_GAPS: LearningGap[] = [
  {
    id: 1,
    pupilId: 1,
    subjectId: 1,
    competencyId: 1,
    quarterId: 2,
    averageScore: 47.5,
    preScore: 40.0,
    postScore: 68.0,
    gapLevel: 'Critical Gap',
    status: 'Intervention Active',
    interventionStrategy: 'Concrete-Pictorial-Abstract (CPA) Place Value Mat Remediation',
    teacherNotes: 'Struggles with borrowing across zero; scheduled 3x/week small-group math clinic.',
    updatedAt: '2026-11-26',
  },
  {
    id: 2,
    pupilId: 3,
    subjectId: 5,
    competencyId: 5,
    quarterId: 2,
    averageScore: 52.0,
    preScore: 44.0,
    postScore: 71.0,
    gapLevel: 'Critical Gap',
    status: 'Intervention Active',
    interventionStrategy: 'Orton-Gillingham Multisensory Sandpaper Letter & Blending Drills',
    teacherNotes: 'Responds well to tactile CVC cards during morning SPED pull-out session.',
    updatedAt: '2026-11-27',
  },
  {
    id: 3,
    pupilId: 4,
    subjectId: 3,
    competencyId: 3,
    quarterId: 2,
    averageScore: 52.0,
    preScore: 52.0,
    postScore: null,
    gapLevel: 'Critical Gap',
    status: 'Pending Review',
    updatedAt: '2026-11-25',
  },
  {
    id: 4,
    pupilId: 9,
    subjectId: 1,
    competencyId: 6,
    quarterId: 2,
    averageScore: 56.0,
    preScore: 56.0,
    postScore: null,
    gapLevel: 'Critical Gap',
    status: 'Pending Review',
    updatedAt: '2026-11-28',
  },
  {
    id: 5,
    pupilId: 2,
    subjectId: 2,
    competencyId: 2,
    quarterId: 2,
    averageScore: 66.7,
    preScore: 66.7,
    postScore: null,
    gapLevel: 'Needs Support',
    status: 'Pending Review',
    updatedAt: '2026-11-22',
  },
  {
    id: 6,
    pupilId: 14,
    subjectId: 1,
    competencyId: 1,
    quarterId: 2,
    averageScore: 67.5,
    preScore: 60.0,
    postScore: 78.0,
    gapLevel: 'Needs Support',
    status: 'Intervention Active',
    interventionStrategy: 'Guided Peer Tutoring & Take-Home Practice Strips',
    teacherNotes: 'Improved accuracy on two-digit regrouping; ready for reassessment.',
    updatedAt: '2026-11-26',
  },
  {
    id: 7,
    pupilId: 6,
    subjectId: 5,
    competencyId: 5,
    quarterId: 2,
    averageScore: 68.0,
    preScore: 58.0,
    postScore: 76.0,
    gapLevel: 'Needs Support',
    status: 'Intervention Active',
    interventionStrategy: 'Audio-Assisted Sight Word Fluency Loop',
    teacherNotes: 'Building stamina for 20-word passages with visual cue strips.',
    updatedAt: '2026-11-27',
  },
  {
    id: 8,
    pupilId: 5,
    subjectId: 4,
    competencyId: 4,
    quarterId: 2,
    averageScore: 70.0,
    preScore: 62.0,
    postScore: 83.0,
    gapLevel: 'Needs Support',
    status: 'Resolved',
    interventionStrategy: 'Role-Play Dialogue Cards (Po at Opo)',
    teacherNotes: 'Demonstrated mastery during oral conversational assessment.',
    updatedAt: '2026-11-28',
  },
  {
    id: 9,
    pupilId: 7,
    subjectId: 5,
    competencyId: 5,
    quarterId: 2,
    averageScore: 58.0,
    preScore: 52.0,
    postScore: 79.0,
    gapLevel: 'Critical Gap',
    status: 'Resolved',
    interventionStrategy: 'Daily 15-Minute Phonemic Awareness Station',
    teacherNotes: 'Achieved ≥75% mastery threshold on follow-up reading check.',
    updatedAt: '2026-11-25',
  },
  {
    id: 10,
    pupilId: 8,
    subjectId: 3,
    competencyId: 3,
    quarterId: 2,
    averageScore: 64.0,
    preScore: 60.0,
    postScore: 81.0,
    gapLevel: 'Needs Support',
    status: 'Resolved',
    interventionStrategy: 'Hands-On Lab Sorting Kit & Concept Map',
    teacherNotes: 'Closed conceptual gap on porous vs. non-porous materials.',
    updatedAt: '2026-11-24',
  },
  {
    id: 11,
    pupilId: 12,
    subjectId: 1,
    competencyId: 1,
    quarterId: 1,
    averageScore: 55.0,
    preScore: 55.0,
    postScore: 77.0,
    gapLevel: 'Critical Gap',
    status: 'Resolved',
    interventionStrategy: 'Number Line Hopping & Base-10 Blocks',
    teacherNotes: 'Resolved in Quarter 1 remediation cycle.',
    updatedAt: '2026-10-18',
  },
];

export const INITIAL_TEACHER_REQUESTS: TeacherRequest[] = [
  {
    id: 1,
    fullName: 'Elena M. Corpuz, LPT',
    email: 'elena.corpuz@diffuncentral.edu.ph',
    assignedGrade: 'Grade 3 - Molave',
    specialization: 'Elementary Mathematics & Numeracy',
    requestedAt: '2026-11-29',
    status: 'pending',
  },
  {
    id: 2,
    fullName: 'Marco Paolo D. Reyes, LPT',
    email: 'marco.reyes@diffuncentral.edu.ph',
    assignedGrade: 'SPED - Inclusive Resource',
    specialization: 'Special Education (Reading & Phonemic Intervention)',
    requestedAt: '2026-11-29',
    status: 'pending',
  },
];

export const INTERVENTION_RECOMMENDATIONS: Record<number, string[]> = {
  1: [
    'Concrete-Pictorial-Abstract (CPA) Place Value Mat Remediation',
    'Small-Group Guided Math Clinic (3x weekly, 20 mins)',
    'Visual Step-by-Step Regrouping Anchor Charts',
  ],
  2: [
    'Think-Aloud Inference Graphic Organizer',
    'Paired Buddy Reading with Sentence Starters',
    'Short Leveled Passage Comprehension Scaffolding',
  ],
  3: [
    'Hands-On Lab Sorting Kit & Concept Map',
    'Illustrated Science Vocabulary Flashcards',
    'Peer-Assisted Observation Journal',
  ],
  4: [
    'Role-Play Dialogue Cards (Po at Opo)',
    'Contextual Comic Strip Writing Prompts',
    'Audio Story Listening & Retelling',
  ],
  5: [
    'Orton-Gillingham Multisensory Sandpaper Letter & Blending Drills',
    'Audio-Assisted Sight Word Fluency Loop',
    'Tactile Phoneme Segmentation Tiles (SPED Tier 2)',
  ],
};
