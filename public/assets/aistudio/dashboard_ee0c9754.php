<?php
/**
 * PupilSense - Main Decision Support Dashboard
 */

require_once __DIR__ . '/config/config.php';
require_once INCLUDES_PATH . '/dss_engine.php';
require_auth();

$db = getDB();
$dss = new PupilSenseDSS($db);

// Filter Parameters
$sectionFilter = isset($_GET['section_id']) && $_GET['section_id'] !== '' ? (int)$_GET['section_id'] : null;
$subjectFilter = isset($_GET['subject_id']) && $_GET['subject_id'] !== '' ? (int)$_GET['subject_id'] : null;
$quarterFilter = isset($_GET['quarter_id']) && $_GET['quarter_id'] !== '' ? (int)$_GET['quarter_id'] : null;

// Dropdown sources
if (!is_admin()) {
    $mySecIds = get_teacher_section_ids(current_user_id());
    if (!empty($mySecIds)) {
        $inSec = implode(',', array_map('intval', $mySecIds));
        $sections = $db->query("SELECT s.*, gl.name AS grade_name FROM sections s JOIN grade_levels gl ON s.grade_level_id = gl.id WHERE s.id IN ($inSec) ORDER BY gl.level_order ASC, s.name ASC")->fetchAll();
    } else {
        $sections = [];
    }
} else {
    $sections = $db->query("SELECT s.*, gl.name AS grade_name FROM sections s JOIN grade_levels gl ON s.grade_level_id = gl.id ORDER BY gl.level_order ASC, s.name ASC")->fetchAll();
}
$subjects = $db->query("SELECT s.*, gl.name AS grade_name FROM subjects s JOIN grade_levels gl ON s.grade_level_id = gl.id ORDER BY gl.level_order ASC, s.name ASC")->fetchAll();
$quarters = $db->query("SELECT * FROM quarters ORDER BY order_num ASC")->fetchAll();

$activeQuarter = get_active_quarter();
$activeYear = get_active_academic_year();
$currentQuarterId = $quarterFilter ?? (int)$activeQuarter['id'];
$teacherId = !is_admin() ? current_user_id() : null;

// Get DSS Dashboard Metrics & Chart Datasets
$metrics = $dss->getDashboardMetrics($sectionFilter, $currentQuarterId, $subjectFilter, $teacherId);
$subjectData = $dss->getSubjectPerformanceData($sectionFilter, $currentQuarterId, $teacherId);
$compData = $dss->getCompetencyMasteryData($sectionFilter, $subjectFilter, $currentQuarterId, $teacherId);
$prePostData = $dss->getPrePostComparisonData($sectionFilter, $teacherId);

// Fetch Recent Critical Learning Gaps
$recentGapsSql = "SELECT 
                    lg.*,
                    p.lrn,
                    p.first_name,
                    p.last_name,
                    gl.name AS grade_name,
                    sec.name AS section_name,
                    s.name AS subject_name,
                    c.code AS competency_code
                  FROM learning_gaps lg
                  JOIN pupils p ON lg.pupil_id = p.id
                  JOIN grade_levels gl ON p.grade_level_id = gl.id
                  JOIN sections sec ON p.section_id = sec.id
                  JOIN subjects s ON lg.subject_id = s.id
                  JOIN competencies c ON lg.competency_id = c.id
                  WHERE lg.quarter_id = ? AND lg.status NOT IN ('Resolved', 'Dismissed') AND p.status = 'Active'";
$rgParams = [$currentQuarterId];
if ($sectionFilter) {
    $recentGapsSql .= " AND p.section_id = ?";
    $rgParams[] = $sectionFilter;
}
if ($teacherId !== null) {
    $mySecIds = get_teacher_section_ids($teacherId);
    if (!empty($mySecIds)) {
        $inSec = implode(',', array_map('intval', $mySecIds));
        $recentGapsSql .= " AND (p.section_id IN ($inSec) OR p.created_by = ?)";
        $rgParams[] = $teacherId;
    } else {
        $recentGapsSql .= " AND p.created_by = ?";
        $rgParams[] = $teacherId;
    }
}
$recentGapsSql .= " ORDER BY CASE WHEN lg.gap_level = 'Critical Gap' THEN 1 ELSE 2 END ASC, lg.average_score ASC LIMIT 6";
$rgStmt = $db->prepare($recentGapsSql);
$rgStmt->execute($rgParams);
$recentGaps = $rgStmt->fetchAll();

// Check for pending registration requests if Admin
$pendingAdminRequests = 0;
if (is_admin()) {
    $pendingAdminRequests = (int)$db->query("SELECT COUNT(*) FROM users WHERE status = 'pending'")->fetchColumn();
}

$pageTitle = 'Executive Dashboard';
require_once INCLUDES_PATH . '/header.php';
?>

<!-- Dashboard Welcome Header -->
<div class="page-header">
  <div>
    <h1 class="page-title">Decision Support Dashboard</h1>
    <div class="page-subtitle">
      Real-time academic performance, learning gap detection, and intervention monitoring for <strong><?= e($activeQuarter['quarter_name']) ?></strong> (SY <?= e($activeYear['year_name']) ?>)
    </div>
  </div>
  <div class="page-actions">
    <a href="<?= BASE_URL ?>/modules/dss/analyze.php" class="btn btn-secondary btn-sm">
      <i class="ti ti-refresh"></i> Run DSS Scan
    </a>
    <a href="<?= BASE_URL ?>/modules/assessments/create.php" class="btn btn-primary btn-sm">
      <i class="ti ti-clipboard-plus"></i> New Assessment
    </a>
  </div>
</div>

<?php if (is_admin() && $pendingAdminRequests > 0): ?>
  <div class="alert alert-warning" style="margin-bottom: 1.5rem; display: flex; justify-content: space-between; align-items: center; border-left: 4px solid var(--warning);">
    <div style="display: flex; align-items: center; gap: 0.75rem;">
      <i class="ti ti-user-plus" style="font-size: 1.4rem; color: #b45309;"></i>
      <div>
        <strong style="color: #92400e;">Pending Teacher Registration Requests:</strong>
        <div style="font-size: 0.825rem; color: #78350f;">There are <strong><?= $pendingAdminRequests ?> teacher registration request(s)</strong> waiting for administrative approval.</div>
      </div>
    </div>
    <a href="<?= BASE_URL ?>/modules/users/index.php?tab=pending" class="btn btn-warning btn-sm" style="font-weight: 700; white-space: nowrap;">
      <i class="ti ti-checklist"></i> Review & Approve &rarr;
    </a>
  </div>
<?php endif; ?>

<!-- Teacher Quick Start & Action Shortcuts -->
<div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 1rem; margin-bottom: 1.5rem;">
  <a href="<?= BASE_URL ?>/modules/pupils/create.php" class="card" style="margin-bottom: 0; padding: 1.15rem; display: flex; align-items: center; gap: 1rem; text-decoration: none; border-left: 4px solid var(--primary); background: #fff;">
    <div style="width: 44px; height: 44px; border-radius: var(--radius-md); background: rgba(59, 130, 246, 0.12); color: var(--primary); display: flex; align-items: center; justify-content: center; font-size: 1.4rem; flex-shrink: 0;">
      <i class="ti ti-user-plus"></i>
    </div>
    <div>
      <strong style="color: var(--slate-900); font-size: 0.95rem; display: block;">1. Enroll Pupils</strong>
      <span style="font-size: 0.75rem; color: var(--slate-500);">Add learners to class roster</span>
    </div>
  </a>

  <a href="<?= BASE_URL ?>/modules/assessments/create.php" class="card" style="margin-bottom: 0; padding: 1.15rem; display: flex; align-items: center; gap: 1rem; text-decoration: none; border-left: 4px solid #06b6d4; background: #fff;">
    <div style="width: 44px; height: 44px; border-radius: var(--radius-md); background: rgba(6, 182, 212, 0.12); color: #0891b2; display: flex; align-items: center; justify-content: center; font-size: 1.4rem; flex-shrink: 0;">
      <i class="ti ti-clipboard-plus"></i>
    </div>
    <div>
      <strong style="color: var(--slate-900); font-size: 0.95rem; display: block;">2. New Assessment</strong>
      <span style="font-size: 0.75rem; color: var(--slate-500);">Quizzes, tasks & exams</span>
    </div>
  </a>

  <a href="<?= BASE_URL ?>/modules/assessments/scores.php" class="card" style="margin-bottom: 0; padding: 1.15rem; display: flex; align-items: center; gap: 1rem; text-decoration: none; border-left: 4px solid #f59e0b; background: #fff;">
    <div style="width: 44px; height: 44px; border-radius: var(--radius-md); background: rgba(245, 158, 11, 0.12); color: #d97706; display: flex; align-items: center; justify-content: center; font-size: 1.4rem; flex-shrink: 0;">
      <i class="ti ti-calculator"></i>
    </div>
    <div>
      <strong style="color: var(--slate-900); font-size: 0.95rem; display: block;">3. Enter Scores</strong>
      <span style="font-size: 0.75rem; color: var(--slate-500);">Input & compute percentages</span>
    </div>
  </a>

  <a href="<?= BASE_URL ?>/modules/progress/pupil_progress.php" class="card" style="margin-bottom: 0; padding: 1.15rem; display: flex; align-items: center; gap: 1rem; text-decoration: none; border-left: 4px solid #10b981; background: #fff;">
    <div style="width: 44px; height: 44px; border-radius: var(--radius-md); background: rgba(16, 185, 129, 0.12); color: #059669; display: flex; align-items: center; justify-content: center; font-size: 1.4rem; flex-shrink: 0;">
      <i class="ti ti-chart-dots"></i>
    </div>
    <div>
      <strong style="color: var(--slate-900); font-size: 0.95rem; display: block;">4. Progress Tracker</strong>
      <span style="font-size: 0.75rem; color: var(--slate-500);">Multi-term mastery graphs</span>
    </div>
  </a>
</div>

<!-- Dynamic Filter Bar -->
<div class="filter-bar">
  <form method="GET" action="" style="display: flex; gap: 0.75rem; align-items: center; flex-wrap: wrap; width: 100%;">
    <div style="font-weight: 700; color: var(--slate-700); font-size: 0.85rem;">
      <i class="ti ti-adjustments-horizontal"></i> Filter Analytics:
    </div>

    <div style="min-width: 180px;">
      <select name="section_id" class="form-select" onchange="this.form.submit()">
        <option value="">All Class Sections</option>
        <?php foreach ($sections as $sec): ?>
          <option value="<?= $sec['id'] ?>" <?= $sectionFilter == $sec['id'] ? 'selected' : '' ?>>
            <?= e($sec['grade_name']) ?> - <?= e($sec['name']) ?>
          </option>
        <?php endforeach; ?>
      </select>
    </div>

    <div style="min-width: 170px;">
      <select name="subject_id" class="form-select" onchange="this.form.submit()">
        <option value="">All Subjects</option>
        <?php foreach ($subjects as $s): ?>
          <option value="<?= $s['id'] ?>" <?= $subjectFilter == $s['id'] ? 'selected' : '' ?>>
            <?= e($s['grade_name']) ?> - <?= e($s['name']) ?>
          </option>
        <?php endforeach; ?>
      </select>
    </div>

    <div style="min-width: 150px;">
      <select name="quarter_id" class="form-select" onchange="this.form.submit()">
        <?php foreach ($quarters as $q): ?>
          <option value="<?= $q['id'] ?>" <?= $currentQuarterId == $q['id'] ? 'selected' : '' ?>>
            <?= e($q['quarter_name']) ?> <?= $q['is_active'] ? '(Active)' : '' ?>
          </option>
        <?php endforeach; ?>
      </select>
    </div>

    <button type="submit" class="btn btn-secondary btn-sm"><i class="ti ti-filter"></i> Apply</button>

    <?php if ($sectionFilter || $subjectFilter || $quarterFilter): ?>
      <a href="<?= BASE_URL ?>/dashboard.php" class="btn btn-secondary btn-sm">Reset</a>
    <?php endif; ?>
  </form>
</div>

<!-- High-Level Metric Stat Cards -->
<div class="stats-grid">
  <div class="stat-card stat-primary">
    <div>
      <div class="stat-label">Total Enrolled Pupils</div>
      <div class="stat-value"><?= $metrics['total_pupils'] ?></div>
      <div class="stat-meta">Active enrolled learners</div>
    </div>
    <div class="stat-icon"><i class="ti ti-users"></i></div>
  </div>

  <div class="stat-card stat-critical">
    <div>
      <div class="stat-label">Critical Gaps (&lt; 60%)</div>
      <div class="stat-value"><?= $metrics['critical_gaps'] ?></div>
      <div class="stat-meta">Urgent remediation needed</div>
    </div>
    <div class="stat-icon"><i class="ti ti-alert-triangle"></i></div>
  </div>

  <div class="stat-card stat-warning">
    <div>
      <div class="stat-label">Needs Support (60-74%)</div>
      <div class="stat-value"><?= $metrics['needs_support'] ?></div>
      <div class="stat-meta">Supplemental exercises</div>
    </div>
    <div class="stat-icon"><i class="ti ti-alert-circle"></i></div>
  </div>

  <div class="stat-card stat-stable">
    <div>
      <div class="stat-label">Stable / Mastered (&ge; 75%)</div>
      <div class="stat-value"><?= $metrics['stable_pupils'] ?></div>
      <div class="stat-meta">Performing satisfactorily</div>
    </div>
    <div class="stat-icon"><i class="ti ti-circle-check"></i></div>
  </div>

  <div class="stat-card stat-info">
    <div>
      <div class="stat-label">Active Interventions</div>
      <div class="stat-value"><?= $metrics['active_interventions'] ?></div>
      <div class="stat-meta">Remediation in progress</div>
    </div>
    <div class="stat-icon"><i class="ti ti-heart-handshake"></i></div>
  </div>

  <div class="stat-card stat-stable">
    <div>
      <div class="stat-label">Resolution Success Rate</div>
      <div class="stat-value"><?= $metrics['resolution_rate'] ?>%</div>
      <div class="stat-meta"><?= $metrics['resolved_interventions'] ?> gaps resolved</div>
    </div>
    <div class="stat-icon"><i class="ti ti-award"></i></div>
  </div>
</div>

<!-- Interactive Visual Charts Grid -->
<div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(360px, 1fr)); gap: 1.5rem; margin-bottom: 1.5rem;">
  <!-- Chart 1: Learning Gap Distribution -->
  <div class="card">
    <div class="card-header">
      <h3 class="card-title"><i class="ti ti-chart-pie"></i> Learning-Gap Classification Distribution</h3>
    </div>
    <div class="card-body">
      <div style="height: 270px; position: relative;">
        <canvas id="gapDistChart"></canvas>
      </div>
    </div>
  </div>

  <!-- Chart 2: Average Performance by Subject -->
  <div class="card">
    <div class="card-header">
      <h3 class="card-title"><i class="ti ti-chart-bar"></i> Class Average Performance by Subject</h3>
    </div>
    <div class="card-body">
      <div style="height: 270px; position: relative;">
        <canvas id="subjectPerfChart"></canvas>
      </div>
    </div>
  </div>
</div>

<!-- Chart 3: Pre vs Post Intervention Progress Comparison -->
<div class="card">
  <div class="card-header">
    <h3 class="card-title"><i class="ti ti-trending-up"></i> Pre vs Post Intervention Progress Comparison</h3>
  </div>
  <div class="card-body">
    <div style="height: 280px; position: relative;">
      <canvas id="prePostDashboardChart"></canvas>
    </div>
  </div>
</div>

<!-- Recent Critical Learning Gaps Feed -->
<div class="card">
  <div class="card-header" style="display: flex; justify-content: space-between; align-items: center;">
    <h3 class="card-title"><i class="ti ti-alert-triangle" style="color: var(--critical);"></i> Pupils Requiring Teacher Attention</h3>
    <a href="<?= BASE_URL ?>/modules/decisions/index.php" class="btn btn-secondary btn-sm">
      <i class="ti ti-checklist"></i> View All in Review Queue
    </a>
  </div>
  <div class="table-responsive">
    <table class="table-custom">
      <thead>
        <tr>
          <th>Pupil Name & LRN</th>
          <th>Class Section</th>
          <th>Subject</th>
          <th>Mastery Score</th>
          <th>Gap Level</th>
          <th>Review Status</th>
          <th style="text-align: right;">Action</th>
        </tr>
      </thead>
      <tbody>
        <?php if (empty($recentGaps)): ?>
          <tr><td colspan="7" style="text-align: center; color: var(--stable-dark); padding: 2rem;"><i class="ti ti-circle-check"></i> Great job! No active unaddressed learning gaps found.</td></tr>
        <?php else: ?>
          <?php foreach ($recentGaps as $rg): ?>
            <tr>
              <td>
                <strong><?= e($rg['last_name']) ?>, <?= e($rg['first_name']) ?></strong>
                <div style="font-size: 0.75rem; color: var(--slate-500);">LRN: <code><?= e($rg['lrn']) ?></code></div>
              </td>
              <td><?= e($rg['grade_name']) ?> - <?= e($rg['section_name']) ?></td>
              <td>
                <strong><?= e($rg['subject_name']) ?></strong>
              </td>
              <td>
                <strong style="color: <?= $rg['gap_level'] === 'Critical Gap' ? 'var(--critical)' : 'var(--warning)' ?>; font-size: 1rem;">
                  <?= format_pct($rg['average_score']) ?>
                </strong>
              </td>
              <td><?= get_gap_badge($rg['gap_level']) ?></td>
              <td><?= get_gap_status_badge($rg['status']) ?></td>
              <td style="text-align: right;">
                <a href="<?= BASE_URL ?>/modules/decisions/review.php?gap_id=<?= $rg['id'] ?>" class="btn btn-primary btn-sm">
                  <i class="ti ti-edit"></i> Review & Decide
                </a>
              </td>
            </tr>
          <?php endforeach; ?>
        <?php endif; ?>
      </tbody>
    </table>
  </div>
</div>

<!-- Chart.js Initializers -->
<script>
  function renderDashboardCharts() {
    if (typeof window.PupilSenseCharts === 'undefined' || typeof Chart === 'undefined') {
      setTimeout(renderDashboardCharts, 50);
      return;
    }

    // 1. Render Gap Distribution Chart
    const critical = <?= (int)$metrics['critical_gaps'] ?>;
    const support  = <?= (int)$metrics['needs_support'] ?>;
    const stable   = <?= (int)$metrics['stable_pupils'] ?>;
    window.PupilSenseCharts.renderGapDistribution('gapDistChart', critical, support, stable);

    // 2. Render Subject Performance Chart
    const subLabels = <?= json_encode($subjectData['labels']) ?>;
    const subScores = <?= json_encode($subjectData['scores']) ?>;
    const subColors = <?= json_encode($subjectData['colors']) ?>;
    window.PupilSenseCharts.renderSubjectPerformance('subjectPerfChart', subLabels, subScores, subColors);

    // 3. Render Pre vs Post Progress Comparison Chart
    const prePostLabels = <?= json_encode($prePostData['labels']) ?>;
    const preScores = <?= json_encode($prePostData['pre_scores']) ?>;
    const postScores = <?= json_encode($prePostData['post_scores']) ?>;
    window.PupilSenseCharts.renderPrePostComparison('prePostDashboardChart', prePostLabels, preScores, postScores);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', renderDashboardCharts);
  } else {
    renderDashboardCharts();
  }
</script>

<?php require_once INCLUDES_PATH . '/footer.php'; ?>
