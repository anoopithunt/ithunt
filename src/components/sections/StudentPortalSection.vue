<template>
  <div class="container student-portal-root" style="padding: 2.5rem 1.25rem 5rem; min-height: 85vh;">
    <!-- ================================================================= -->
    <!-- LOGGED IN VIEW: Full Student Dashboard                            -->
    <!-- ================================================================= -->
    <div v-if="studentUser" class="student-dashboard-wrap anim-stagger-1">
      <!-- 1. Top Executive Welcome Banner -->
      <div class="student-welcome-banner">
        <div class="student-welcome-main">
          <div class="student-avatar-badge">
            <span class="avatar-icon">🎓</span>
            <span class="online-indicator" title="Student Session Active"></span>
          </div>
          <div>
            <div class="student-welcome-badge">
              <span>● STUDENT ACCOUNT ACTIVE</span>
              <span class="reg-pill">ID: {{ studentUser.registrationNo || 'ITH-2026-001' }}</span>
            </div>
            <h1 class="student-welcome-name">
              Hi, <span class="text-gradient">{{ studentUser.candidateName || 'Student' }}</span>
            </h1>
            <div class="student-welcome-meta">
              <span>📚 {{ studentUser.course || '3-Month MERN Stack Web Engineer' }}</span>
              <span class="meta-dot">•</span>
              <span>⏰ Batch: {{ studentUser.batchTiming || 'Morning 10:00 AM - 01:00 PM' }}</span>
              <span class="meta-dot">•</span>
              <span style="color: #10b981; font-weight: 700;">✓ {{ studentUser.status || 'Active & Confirmed' }}</span>
            </div>
          </div>
        </div>

        <div class="student-banner-actions">
          <button v-if="showIdCardBtn" class="btn-secondary id-card-btn" @click="showIdCardModal = true" title="View Virtual Student ID Card">
            <span>🪪 My ID Card</span>
          </button>
          <button class="btn-secondary student-logout-btn" @click="handleLogout" title="Sign out of student dashboard">
            <span>🚪 Logout</span>
          </button>
        </div>
      </div>

      <!-- Personal SuperAdmin Notice Banner -->
      <div 
        v-if="activeNoticeBanner && !isAccountRestricted" 
        class="student-personal-notice anim-stagger-1"
        :class="'notice-theme-' + (activeNoticeBanner.type || 'info')"
      >
        <div class="notice-icon-box">
          <span v-if="activeNoticeBanner.type === 'urgent'">🚨</span>
          <span v-else-if="activeNoticeBanner.type === 'warning'">⚠️</span>
          <span v-else-if="activeNoticeBanner.type === 'success'">✅</span>
          <span v-else>📢</span>
        </div>
        <div class="notice-content-box">
          <div class="notice-header-row">
            <span class="notice-type-tag">{{ (activeNoticeBanner.type || 'NOTICE').toUpperCase() }}</span>
            <strong class="notice-head-title">{{ activeNoticeBanner.title || 'Official Announcement' }}</strong>
          </div>
          <p class="notice-message-text">{{ activeNoticeBanner.message }}</p>
        </div>
      </div>

      <!-- Account On Hold / Suspension Screen -->
      <div v-if="isAccountRestricted" class="account-restricted-card anim-stagger-1">
        <div class="restricted-icon-wrap">
          <span v-if="accountRestrictionType === 'SUSPENDED'">🚫</span>
          <span v-else>⏸️</span>
        </div>
        <div class="restricted-badge" :style="{ background: accountRestrictionType === 'SUSPENDED' ? 'rgba(239, 68, 68, 0.2)' : 'rgba(245, 158, 11, 0.2)', color: accountRestrictionType === 'SUSPENDED' ? '#ef4444' : '#f59e0b' }">
          {{ accountRestrictionType === 'SUSPENDED' ? 'PORTAL ACCESS REVOKED' : 'ACCOUNT TEMPORARILY ON HOLD' }}
        </div>
        <h2 class="restricted-title">
          {{ accountRestrictionType === 'SUSPENDED' ? 'Student Account Suspended' : 'Student Portal Restricted' }}
        </h2>
        <div class="restricted-reason-box">
          <div class="reason-label">Official Administrative Notice:</div>
          <p class="reason-text">
            {{ activeStudent.dashboardControls?.holdReason || activeStudent.holdReason || 'Your dashboard access has been placed on hold by IT HUNT administration. Please visit the admin desk or contact office support to resolve this status.' }}
          </p>
        </div>
        <div class="restricted-contact-actions">
          <a 
            href="https://wa.me/919795771806?text=Hello%20IT%20HUNT%20Administration,%20my%20student%20portal%20access%20is%20on%20hold.%20Registration%20No:%20" 
            target="_blank" 
            rel="noopener noreferrer" 
            class="btn-primary"
            style="background: #22c55e; border-color: #22c55e; color: #fff;"
          >
            <span>💬 Contact Admin on WhatsApp</span>
          </a>
          <button class="btn-secondary" @click="handleLogout">
            <span>🚪 Logout</span>
          </button>
        </div>
      </div>

      <!-- Normal Unrestricted Tabs Section -->
      <template v-else>
        <!-- 2. Dashboard Sub-Navigation Tabs -->
        <nav class="dashboard-tab-nav" aria-label="Student Dashboard Sections">
          <button 
            v-for="tab in studentTabs" 
            :key="tab.id"
            class="dash-nav-btn"
            :class="{ active: currentTab === tab.id }"
            @click="currentTab = tab.id"
          >
            <span class="dash-tab-icon">{{ tab.icon }}</span>
            <span class="dash-tab-label">{{ tab.label }}</span>
            <span v-if="tab.badge" class="dash-tab-badge">{{ tab.badge }}</span>
          </button>
        </nav>

      <!-- =============================================================== -->
      <!-- TAB 1: OVERVIEW & ACADEMIC HIGHLIGHTS                           -->
      <!-- =============================================================== -->
      <section v-if="currentTab === 'overview'" class="dash-tab-content">
        <!-- 4 Top KPI Cards -->
        <!-- Dynamic KPI Cards Grid -->
        <div class="overview-kpi-grid">
          <!-- Card 1: Course -->
          <div class="kpi-card" @click="isTabEnabled('course') ? currentTab = 'course' : null">
            <div class="kpi-icon-wrap" style="background: rgba(249, 115, 22, 0.15); color: var(--color-ai-orange);">
              📚
            </div>
            <div class="kpi-details">
              <div class="kpi-label">Enrolled Program</div>
              <div class="kpi-val">{{ activeStudent.course || studentUser.course || 'MERN Stack Web Engineer' }}</div>
              <div class="kpi-sub" style="color: #10b981;">Progress: {{ displayCourseProgress }}% Completed →</div>
            </div>
          </div>

          <!-- Card 2: Attendance -->
          <div v-if="isTabEnabled('attendance')" class="kpi-card" @click="currentTab = 'attendance'">
            <div class="kpi-icon-wrap" style="background: rgba(16, 185, 129, 0.15); color: #10b981;">
              📋
            </div>
            <div class="kpi-details">
              <div class="kpi-label">Overall Attendance</div>
              <div class="kpi-val text-gradient">{{ displayAttendanceRate }}</div>
              <div class="kpi-sub" style="color: #10b981;">✓ Eligible for Certification</div>
            </div>
          </div>

          <!-- Card 3: Scoreboard / Results -->
          <div v-if="isTabEnabled('scoreboard')" class="kpi-card" @click="currentTab = 'scoreboard'">
            <div class="kpi-icon-wrap" style="background: rgba(250, 204, 21, 0.15); color: var(--color-ai-yellow);">
              🏆
            </div>
            <div class="kpi-details">
              <div class="kpi-label">Latest Exam Score</div>
              <div class="kpi-val">{{ displayExamScore }} <span class="badge-rank">{{ displayBatchRank }}</span></div>
              <div class="kpi-sub" style="color: var(--color-ai-yellow);">{{ displayGrade }} →</div>
            </div>
          </div>

          <!-- Card 4: Next Public Holiday -->
          <div v-if="isTabEnabled('calendar')" class="kpi-card" @click="currentTab = 'calendar'">
            <div class="kpi-icon-wrap" style="background: rgba(6, 182, 212, 0.15); color: var(--color-ai-cyan);">
              📅
            </div>
            <div class="kpi-details">
              <div class="kpi-label">Upcoming Public Holiday</div>
              <div class="kpi-val">{{ nextUpcomingHoliday ? nextUpcomingHoliday.name : 'Festival Break' }}</div>
              <div class="kpi-sub" style="color: var(--color-ai-cyan);">
                {{ nextUpcomingHoliday ? formatHolidayDate(nextUpcomingHoliday.date) : '2026 Academic Calendar' }} →
              </div>
            </div>
          </div>

          <!-- Card 5: Certificate & QR Verification -->
          <div v-if="isTabEnabled('certificates')" class="kpi-card" @click="currentTab = 'certificates'">
            <div class="kpi-icon-wrap" style="background: rgba(16, 185, 129, 0.15); color: #10b981;">
              🏅
            </div>
            <div class="kpi-details">
              <div class="kpi-label">Official Certificate</div>
              <div class="kpi-val" style="color: #34d399;">Active & Verified ✓</div>
              <div class="kpi-sub" style="color: #38bdf8;">Scan & Verify QR Code →</div>
            </div>
          </div>
        </div>

        <!-- Two Column Overview Layout -->
        <div class="overview-dual-grid">
          <!-- Left: Current Learning Progress & Timetable -->
          <div class="dash-panel">
            <div class="panel-header">
              <div class="panel-title">
                <span>🚀</span> Current Syllabus & Lab Status
              </div>
              <button class="panel-link-btn" @click="currentTab = 'course'">View Full Syllabus →</button>
            </div>

            <div class="module-highlight-card">
              <div class="module-badge-row">
                <span class="status-pill status-ongoing">● Current Active Module</span>
                <span class="week-pill">Week 8 - 9</span>
              </div>
              <h3 class="module-title">Module 4: MongoDB, Mongoose & Cloud Databases</h3>
              <p class="module-desc">
                Covering document data modeling, aggregation pipelines, Firestore hybrid sync, and ACID transactions.
              </p>

              <!-- Progress Bar -->
              <div class="progress-bar-wrap">
                <div class="progress-label-row">
                  <span>Module Progress</span>
                  <strong>75%</strong>
                </div>
                <div class="progress-track">
                  <div class="progress-fill" style="width: 75%;"></div>
                </div>
              </div>
            </div>

            <!-- Today's Class Schedule -->
            <div class="schedule-card">
              <div class="schedule-header">
                <span class="badge-today">TODAY'S LAB SESSION</span>
                <span class="schedule-time">{{ displayBatchTiming }}</span>
              </div>
              <div class="schedule-topic">
                <strong>Topic:</strong> Mongoose Aggregation & Pipeline Optimization
              </div>
              <div class="schedule-mentor">
                <strong>Mentor:</strong> {{ activeStudent.mentor || studentUser.mentor || 'Mr. Lakshman Singh Chauhan' }} (Lead Architect)
              </div>
              <div class="schedule-room">
                <strong>Location:</strong> {{ displayLabPc }}, Holagarh Campus
              </div>
            </div>
          </div>

          <!-- Right: Quick Scoreboard & Attendance Glance -->
          <div class="dash-panel">
            <div class="panel-header">
              <div class="panel-title">
                <span>🏆</span> Batch Scoreboard & Top Performers
              </div>
              <button class="panel-link-btn" @click="currentTab = 'scoreboard'">Full Scoreboard →</button>
            </div>

            <div class="mini-scoreboard-list">
              <div 
                v-for="(res, idx) in allExamResults.slice(0, 4)" 
                :key="res.registrationNo"
                class="mini-score-item"
                :class="{ 'is-current-user': isCurrentStudent(res) }"
              >
                <div class="mini-rank-pill">#{{ res.rank }}</div>
                <div class="mini-student-info">
                  <div class="mini-student-name">
                    {{ res.studentName }}
                    <span v-if="isCurrentStudent(res)" class="you-badge">YOU</span>
                  </div>
                  <div class="mini-student-course">{{ res.course }}</div>
                </div>
                <div class="mini-score-right">
                  <div class="mini-score-val">{{ res.marksObtained }}/{{ res.maxMarks }}</div>
                  <div class="mini-score-grade">{{ res.grade }}</div>
                </div>
              </div>
            </div>

            <!-- Quick Holiday Reminder Widget -->
            <div class="quick-holiday-widget" @click="currentTab = 'calendar'">
              <div class="quick-holiday-icon">🏖️</div>
              <div>
                <div class="quick-holiday-title">
                  Public Holidays Calendar (2026)
                </div>
                <div class="quick-holiday-desc">
                  All Gazetted, Festival, & National holidays marked for your batch. Click to inspect calendar.
                </div>
              </div>
              <div class="quick-holiday-arrow">→</div>
            </div>
          </div>
        </div>
      </section>

      <!-- =============================================================== -->
      <!-- TAB 2: CERTIFICATES & QR VERIFICATION                           -->
      <!-- =============================================================== -->
      <section v-else-if="currentTab === 'certificates'" class="dash-tab-content anim-stagger-2">
        <div class="dash-panel">
          <div class="panel-header">
            <div>
              <h2 class="panel-title" style="font-size: 1.4rem;">
                <span>🏅</span> Official Verified Certificates & QR Verification
              </h2>
              <p class="panel-subtitle">
                Inspect, download, and verify your official course completion & experience credentials. Each certificate is linked to the live IT HUNT cloud registry.
              </p>
            </div>
            <div style="display: flex; gap: 0.5rem; flex-wrap: wrap;">
              <button type="button" class="btn-primary" @click="$emit('open-cv-modal')">
                <span>📄 Generate Professional CV</span>
              </button>
              <button type="button" class="btn-secondary" @click="loadStudentCertificates">
                <span>🔄 Refresh Records</span>
              </button>
            </div>
          </div>

          <div v-if="loadingCerts" style="padding: 2.5rem; text-align: center; color: var(--text-muted);">
            <div style="font-size: 1.5rem; margin-bottom: 0.5rem;">⏳</div>
            <div>Loading verified credentials from IT HUNT Registry...</div>
          </div>

          <div v-else-if="studentCertificates.length === 0" style="padding: 2rem; text-align: center; background: rgba(15, 23, 42, 0.4); border-radius: 12px; border: 1px dashed var(--border-cyber);">
            <div style="font-size: 2rem; margin-bottom: 0.5rem;">📜</div>
            <div style="font-weight: 700; color: #f8fafc; font-size: 1.1rem;">No Certificate Records Found</div>
            <p style="color: var(--text-muted); font-size: 0.85rem; max-width: 450px; margin: 0.4rem auto 1rem;">
              Your academic coursework is currently active. Once your course or internship is verified by the Academic Directorate, your certificate will appear here with an official QR code.
            </p>
          </div>

          <!-- Certificate Cards Grid -->
          <div v-else class="cert-display-grid">
            <div 
              v-for="cert in studentCertificates" 
              :key="cert.id || cert.certNo"
              class="cert-item-card"
            >
              <!-- Card Top Header -->
              <div class="cert-item-header">
                <div>
                  <span class="cert-type-pill" :class="cert.type === 'experience' ? 'exp' : 'course'">
                    {{ cert.type === 'experience' ? '💼 Experience Letter' : '🎓 Course Certificate' }}
                  </span>
                  <h3 class="cert-item-title">{{ cert.course || cert.role || 'Full Stack Software Engineering' }}</h3>
                  <div class="cert-item-id">Serial No: <code>{{ cert.certNo }}</code></div>
                </div>
                <div>
                  <span class="cert-status-badge">✓ Active & Verified</span>
                </div>
              </div>

              <!-- Card Body: Details + QR -->
              <div class="cert-item-body">
                <div class="cert-details-col">
                  <div class="cert-meta-row">
                    <span class="meta-k">Candidate Name:</span>
                    <span class="meta-v">{{ cert.studentName || cert.candidateName }}</span>
                  </div>
                  <div class="cert-meta-row">
                    <span class="meta-k">Academic Grade:</span>
                    <span class="meta-v" style="color: var(--color-ai-yellow); font-weight: 700;">{{ cert.grade || cert.performance || 'Grade A+ (Distinction)' }}</span>
                  </div>
                  <div class="cert-meta-row">
                    <span class="meta-k">Program Duration:</span>
                    <span class="meta-v">{{ cert.duration || '6 Months' }} {{ cert.startDate ? `(${cert.startDate} – ${cert.endDate})` : '' }}</span>
                  </div>
                  <div class="cert-meta-row">
                    <span class="meta-k">Date of Issuance:</span>
                    <span class="meta-v">{{ cert.issueDate }}</span>
                  </div>
                  <div class="cert-meta-row">
                    <span class="meta-k">Signatory:</span>
                    <span class="meta-v">{{ cert.authorizedSignatory || 'Er. Lakshman Singh Chauhan (Director)' }}</span>
                  </div>
                  <div class="cert-meta-row">
                    <span class="meta-k">Accreditation:</span>
                    <span class="meta-v" style="color: #38bdf8;">ISO 9001:2015 Accredited</span>
                  </div>
                </div>

                <!-- QR Scan Station -->
                <div class="cert-qr-station" @click="handleOpenVerifyUrl(cert)" title="Click or scan with phone to verify live in registry">
                  <div class="cert-qr-frame">
                    <img 
                      v-if="certQrDataUrls[cert.certNo || cert.id]" 
                      :src="certQrDataUrls[cert.certNo || cert.id]" 
                      :alt="'Verification QR for ' + cert.certNo" 
                      class="cert-qr-img"
                    />
                    <div v-else class="qr-gen-box">Generating...</div>
                  </div>
                  <div class="cert-qr-caption">
                    <strong>SCAN TO VERIFY 🔍</strong>
                    <span>Point phone camera here</span>
                  </div>
                </div>
              </div>

              <!-- Card Actions -->
              <div class="cert-item-actions">
                <button type="button" class="btn-primary cert-act-btn" @click="handlePreviewStudentCert(cert)">
                  <span>👁️ Preview Certificate</span>
                </button>
                <button type="button" class="btn-secondary cert-act-btn" @click="handleDownloadStudentCertPdf(cert)">
                  <span>📜 Download Official PDF</span>
                </button>
                <button type="button" class="btn-secondary cert-act-btn" @click="handleOpenVerifyUrl(cert)">
                  <span>🔍 Verify Online ↗</span>
                </button>
                <button type="button" class="btn-secondary cert-act-btn" @click="handleCopyVerifyUrl(cert)">
                  <span>🔗 Copy Link</span>
                </button>
              </div>
            </div>
          </div>

          <!-- Bottom: Self-Service Credential Verification Scanner -->
          <div class="cert-verify-terminal">
            <div class="terminal-head">
              <span style="font-size: 1.25rem;">🔍</span>
              <div>
                <h4 style="font-size: 1rem; font-weight: 800; color: #f8fafc; margin: 0;">
                  Live Credential Verification Terminal
                </h4>
                <p style="font-size: 0.8rem; color: var(--text-muted); margin: 0.2rem 0 0 0;">
                  Verify any IT HUNT course certificate or experience letter against the central cloud registry.
                </p>
              </div>
            </div>

            <form @submit.prevent="handleSearchVerification" class="verify-terminal-form">
              <input 
                type="text" 
                v-model="verifySearchInput" 
                placeholder="Enter Certificate Serial (e.g. ITH-CERT-2026-001 or ITH-EXP-2026-8808)" 
                class="verify-terminal-input"
                required
              />
              <button type="submit" class="btn-primary verify-btn" :disabled="verifyLoading">
                <span>{{ verifyLoading ? 'Verifying...' : 'Verify Credential 🔍' }}</span>
              </button>
            </form>

            <div v-if="verifyError" class="verify-error-msg">
              ⚠ {{ verifyError }}
            </div>

            <div v-if="verifyResult" class="verify-success-card anim-stagger-1">
              <div class="verify-success-header">
                <span class="badge-verified">✓ AUTHENTIC & ACTIVE RECORD</span>
                <span style="font-family: var(--font-mono); font-size: 0.85rem; color: #38bdf8;">{{ verifyResult.certNo }}</span>
              </div>
              <div class="verify-quick-grid">
                <div><strong>Candidate:</strong> {{ verifyResult.studentName || verifyResult.candidateName }}</div>
                <div><strong>Program/Role:</strong> {{ verifyResult.course || verifyResult.role }}</div>
                <div><strong>Grade:</strong> {{ verifyResult.grade || verifyResult.performance }}</div>
                <div><strong>Issued:</strong> {{ verifyResult.issueDate }}</div>
              </div>
              <div style="margin-top: 0.85rem; display: flex; gap: 0.75rem;">
                <button type="button" class="btn-primary" style="font-size: 0.8rem; padding: 0.4rem 1rem;" @click="handleOpenVerifyUrl(verifyResult)">
                  View Full Verification Transcript ↗
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- =============================================================== -->
      <!-- TAB 2: STUDENT PROFILE & EDIT DETAILS                           -->
      <!-- =============================================================== -->
      <section v-else-if="currentTab === 'profile'" class="dash-tab-content">
        <div class="dash-panel">
          <div class="panel-header">
            <div>
              <h2 class="panel-title" style="font-size: 1.4rem;">
                <span>👤</span> Student Official Details & Profile Editor
              </h2>
              <p class="panel-subtitle">
                Keep your candidate information updated for academic verification, NIELIT project filing, and certification.
              </p>
            </div>
            <button type="button" class="btn-secondary" @click="showIdCardModal = true">
              <span>🪪 Preview ID Card</span>
            </button>
          </div>

          <!-- Quick Readonly Card Snapshot -->
          <div class="profile-snapshot-grid">
            <div class="snapshot-item">
              <div class="snap-lbl">Student Registration ID</div>
              <div class="snap-val" style="color: var(--color-ai-orange); font-family: var(--font-mono);">
                {{ studentUser.registrationNo || 'ITH-2026-001' }}
              </div>
            </div>
            <div class="snapshot-item">
              <div class="snap-lbl">Admission Date</div>
              <div class="snap-val">{{ studentUser.admissionDate || '15 Jan 2026' }}</div>
            </div>
            <div class="snapshot-item">
              <div class="snap-lbl">Enrollment Status</div>
              <div class="snap-val" style="color: #10b981;">{{ studentUser.status || 'Active & Confirmed ✓' }}</div>
            </div>
            <div class="snapshot-item">
              <div class="snap-lbl">Batch Allocation</div>
              <div class="snap-val">{{ studentUser.batchCode || 'ITH-MERN-B1' }} ({{ studentUser.batchTiming || '10 AM - 1 PM' }})</div>
            </div>
          </div>

          <!-- Edit Profile Form -->
          <form @submit.prevent="saveProfileUpdates" class="student-edit-form">
            <div class="form-grid-2">
              <div class="form-group">
                <label class="form-label">Full Candidate Name <span class="req">*</span></label>
                <input type="text" v-model="editForm.candidateName" required class="form-control">
              </div>

              <div class="form-group">
                <label class="form-label">Father's Name <span class="req">*</span></label>
                <input type="text" v-model="editForm.fatherName" required class="form-control">
              </div>

              <div class="form-group">
                <label class="form-label">Mother's Name <span class="req">*</span></label>
                <input type="text" v-model="editForm.motherName" required class="form-control">
              </div>

              <div class="form-group">
                <label class="form-label">Date of Birth (DOB) <span class="req">*</span></label>
                <input type="date" v-model="editForm.dob" required class="form-control">
              </div>

              <div class="form-group">
                <label class="form-label">Gender <span class="req">*</span></label>
                <select v-model="editForm.gender" class="form-control" required>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div class="form-group">
                <label class="form-label">Contact Mobile Number <span class="req">*</span></label>
                <input type="tel" v-model="editForm.mobile" pattern="[0-9]{10}" required class="form-control">
              </div>

              <div class="form-group">
                <label class="form-label">Email Address <span class="req">*</span></label>
                <input type="email" v-model="editForm.email" required class="form-control">
              </div>

              <div class="form-group">
                <label class="form-label">District / City <span class="req">*</span></label>
                <input type="text" v-model="editForm.district" required class="form-control">
              </div>

              <div class="form-group" style="grid-column: 1 / -1;">
                <label class="form-label">Permanent Residential Address <span class="req">*</span></label>
                <textarea v-model="editForm.address" rows="3" required class="form-control"></textarea>
              </div>
            </div>

            <div class="form-footer-actions">
              <div v-if="successMsg" class="success-alert-pill">
                ✓ {{ successMsg }}
              </div>
              <button type="submit" class="btn-primary save-btn">
                <span>Save & Update Profile Details 💾</span>
              </button>
            </div>
          </form>
        </div>

        <!-- Student Security & Password Management Card -->
        <div class="dash-panel" style="margin-top: 2rem;">
          <div class="panel-header">
            <div>
              <h3 class="panel-title" style="font-size: 1.3rem;">
                <span>🔐</span> Student Security & Login Password
              </h3>
              <p class="panel-subtitle">
                Your registered email is your student User ID. Choose a unique password and keep it private.
              </p>
            </div>
            <span class="status-pill status-active">
              User ID: {{ studentUser.email }}
            </span>
          </div>

          <form @submit.prevent="handlePasswordChange" class="student-password-form">
            <div class="form-grid-3">
              <div class="form-group">
                <label class="form-label">Current Password <span class="req">*</span></label>
                <div class="password-input-wrap">
                  <input 
                    :type="showOldPass ? 'text' : 'password'" 
                    v-model="passwordForm.oldPassword" 
                    required 
                    class="form-control" 
                    placeholder="Enter your current password"
                  >
                  <button type="button" class="eye-toggle-btn" @click="showOldPass = !showOldPass" :title="showOldPass ? 'Hide' : 'Show'">
                    {{ showOldPass ? '🙈' : '👁️' }}
                  </button>
                </div>
              </div>

              <div class="form-group">
                <label class="form-label">New Password <span class="req">*</span></label>
                <div class="password-input-wrap">
                  <input 
                    :type="showNewPass ? 'text' : 'password'" 
                    v-model="passwordForm.newPassword" 
                    required 
                    minlength="6"
                    class="form-control" 
                    placeholder="New password (min. 6 chars)"
                  >
                  <button type="button" class="eye-toggle-btn" @click="showNewPass = !showNewPass" :title="showNewPass ? 'Hide' : 'Show'">
                    {{ showNewPass ? '🙈' : '👁️' }}
                  </button>
                </div>
              </div>

              <div class="form-group">
                <label class="form-label">Confirm New Password <span class="req">*</span></label>
                <div class="password-input-wrap">
                  <input 
                    :type="showConfirmPass ? 'text' : 'password'" 
                    v-model="passwordForm.confirmPassword" 
                    required 
                    minlength="6"
                    class="form-control" 
                    placeholder="Confirm new password"
                  >
                  <button type="button" class="eye-toggle-btn" @click="showConfirmPass = !showConfirmPass" :title="showConfirmPass ? 'Hide' : 'Show'">
                    {{ showConfirmPass ? '🙈' : '👁️' }}
                  </button>
                </div>
              </div>
            </div>

            <div v-if="passwordError" class="login-error-alert" style="margin-top: 1.25rem;">
              <span style="font-size: 1.2rem;">⚠️</span>
              <div>{{ passwordError }}</div>
            </div>

            <div v-if="passwordSuccess" class="success-alert-pill" style="margin-top: 1.25rem; display: inline-block;">
              ✓ {{ passwordSuccess }}
            </div>

            <div style="margin-top: 1.5rem; display: flex; justify-content: flex-end;">
              <button type="submit" class="btn-primary save-btn" :disabled="isChangingPass">
                <span v-if="isChangingPass" class="spinner-inline"></span>
                <span>{{ isChangingPass ? 'Updating Password...' : 'Update & Save New Password 🔒' }}</span>
              </button>
            </div>
          </form>
        </div>
      </section>

      <!-- =============================================================== -->
      <!-- TAB 3: COURSE ENROLL STATUS & DETAILED SYLLABUS                 -->
      <!-- =============================================================== -->
      <section v-else-if="currentTab === 'course'" class="dash-tab-content">
        <div class="dash-panel" style="margin-bottom: 2rem;">
          <div class="panel-header">
            <div>
              <h2 class="panel-title" style="font-size: 1.4rem;">
                <span>📚</span> Course Enrollment Status & Academic Ledger
              </h2>
              <p class="panel-subtitle">
                Official accreditation, syllabus progression, and fee receipt record.
              </p>
            </div>
            <span class="status-pill status-active">✓ Enrollment Confirmed</span>
          </div>

          <!-- Course Header Card -->
          <div class="course-master-card">
            <div class="course-master-top">
              <div>
                <span class="program-tag">PROFESSIONAL DIPLOMA & INTERNSHIP</span>
                <h3 class="course-name">{{ studentUser.course || '3-Month MERN Stack Web Engineer' }}</h3>
                <p class="course-mentor-text">
                  Supervised by: <strong>{{ studentUser.mentor || 'Mr. Lakshman Singh Chauhan' }}</strong> (Lead Software Architect & Director)
                </p>
              </div>
              <div class="course-completion-circle">
                <div class="circle-val">70%</div>
                <div class="circle-lbl">Completed</div>
              </div>
            </div>

            <div class="course-meta-pills">
              <div class="meta-pill">
                <span class="meta-icon">⏳</span>
                <span>Duration: 12 Weeks (90 Days)</span>
              </div>
              <div class="meta-pill">
                <span class="meta-icon">🏢</span>
                <span>Batch: {{ studentUser.batchCode || 'ITH-MERN-B1' }}</span>
              </div>
              <div class="meta-pill">
                <span class="meta-icon">⏰</span>
                <span>Hours: {{ displayBatchTiming }}</span>
              </div>
              <div class="meta-pill">
                <span class="meta-icon">📍</span>
                <span>Station: {{ displayLabPc }}</span>
              </div>
            </div>

            <!-- Fee Status Ledger Row -->
            <div class="fee-ledger-box">
              <div class="fee-col">
                <div class="fee-lbl">Total Program Fee</div>
                <div class="fee-val">{{ displayTotalFee }}</div>
              </div>
              <div class="fee-col">
                <div class="fee-lbl">Fee Paid to Date</div>
                <div class="fee-val" style="color: #10b981;">{{ displayFeePaid }}</div>
              </div>
              <div class="fee-col">
                <div class="fee-lbl">Balance Due</div>
                <div class="fee-val" style="color: #64748b;">{{ displayFeePending }}</div>
              </div>
              <div class="fee-col fee-status-col">
                <div class="fee-lbl">Ledger Status</div>
                <span 
                  class="status-pill"
                  :style="{
                    background: displayFeeStatus.toLowerCase().includes('paid') ? 'rgba(16, 185, 129, 0.15)' : 'rgba(245, 158, 11, 0.15)',
                    color: displayFeeStatus.toLowerCase().includes('paid') ? '#10b981' : '#f59e0b',
                    borderColor: displayFeeStatus.toLowerCase().includes('paid') ? 'rgba(16, 185, 129, 0.3)' : 'rgba(245, 158, 11, 0.3)',
                    fontWeight: '700'
                  }"
                >
                  ✓ {{ displayFeeStatus }}
                </span>
              </div>
            </div>
          </div>
        </div>

        <!-- Detailed Modular Syllabus Breakdown -->
        <div class="dash-panel">
          <div class="panel-header">
            <h3 class="panel-title">
              <span>📋</span> Modular Syllabus & Curriculum Checklist
            </h3>
            <span style="font-size: 0.85rem; color: var(--text-muted);">4 of 6 Modules Completed</span>
          </div>

          <div class="modules-accordion">
            <div 
              v-for="mod in courseModules" 
              :key="mod.id" 
              class="module-card-item"
              :class="'mod-' + mod.status.toLowerCase().replace(' ', '-')"
            >
              <div class="mod-header-row">
                <div class="mod-title-col">
                  <div class="mod-status-indicator">
                    <span v-if="mod.status === 'Completed'" style="color: #10b981;">✓</span>
                    <span v-else-if="mod.status === 'In Progress'" style="color: var(--color-ai-orange);">🔄</span>
                    <span v-else style="color: var(--text-muted);">⏳</span>
                  </div>
                  <div>
                    <h4 class="mod-title">{{ mod.title }}</h4>
                    <span class="mod-duration">{{ mod.duration }} • Evaluation Grade: <strong>{{ mod.grade }}</strong></span>
                  </div>
                </div>

                <span 
                  class="status-pill"
                  :class="{
                    'status-done': mod.status === 'Completed',
                    'status-ongoing': mod.status === 'In Progress',
                    'status-pending': mod.status === 'Upcoming'
                  }"
                >
                  {{ mod.status }}
                </span>
              </div>

              <!-- Topic tags -->
              <div class="topic-tag-list">
                <span v-for="(top, ti) in mod.topics" :key="ti" class="topic-tag">
                  {{ top }}
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- =============================================================== -->
      <!-- TAB 4: ACADEMIC CALENDAR WITH MARKED PUBLIC HOLIDAYS            -->
      <!-- =============================================================== -->
      <section v-else-if="currentTab === 'calendar'" class="dash-tab-content">
        <div class="dash-panel" style="margin-bottom: 2rem;">
          <div class="panel-header calendar-nav-header">
            <div>
              <h2 class="panel-title" style="font-size: 1.4rem;">
                <span>📅</span> 2026 Academic Calendar & Public Holidays
              </h2>
              <p class="panel-subtitle">
                Official Indian public holidays, festival breaks, and institute lab schedules. Marked in colorful badges.
              </p>
            </div>

            <!-- Month Controls -->
            <div class="cal-controls">
              <button class="cal-nav-btn" @click="prevMonth" title="Previous Month">‹</button>
              <span class="current-month-display">{{ monthNames[calMonth] }} {{ calYear }}</span>
              <button class="cal-nav-btn" @click="nextMonth" title="Next Month">›</button>
              <button class="cal-today-btn" @click="setToday">Today</button>
            </div>
          </div>

          <!-- Interactive Calendar Grid Layout -->
          <div class="calendar-layout-grid">
            <!-- Left: Calendar Matrix -->
            <div class="cal-matrix-card">
              <!-- Weekday Headers -->
              <div class="cal-weekdays-row">
                <div v-for="d in ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']" :key="d" class="weekday-cell" :class="{ 'weekend-head': d === 'Sun' }">
                  {{ d }}
                </div>
              </div>

              <!-- Month Days Grid -->
              <div class="cal-days-grid">
                <!-- Padding days from previous month -->
                <div 
                  v-for="p in calendarDays.prefixDays" 
                  :key="'pad-' + p" 
                  class="cal-day-cell cal-day-muted"
                >
                  <span class="day-num">{{ p }}</span>
                </div>

                <!-- Active Month Days -->
                <div 
                  v-for="dayObj in calendarDays.monthDays" 
                  :key="dayObj.dateString"
                  class="cal-day-cell"
                  :class="{
                    'is-holiday': dayObj.holiday,
                    'is-sunday': dayObj.isSunday,
                    'is-selected': selectedDate === dayObj.dateString,
                    'is-today': dayObj.isToday
                  }"
                  @click="selectDate(dayObj)"
                >
                  <div class="day-num-row">
                    <span class="day-num">{{ dayObj.dayNumber }}</span>
                    <span v-if="dayObj.isToday" class="today-marker">TODAY</span>
                  </div>

                  <!-- Holiday Chip if marked -->
                  <div v-if="dayObj.holiday" class="cal-holiday-chip" :style="{ backgroundColor: dayObj.holiday.color + '25', borderColor: dayObj.holiday.color }">
                    <span class="holiday-chip-text">{{ dayObj.holiday.name }}</span>
                  </div>
                  <div v-else-if="dayObj.isSunday" class="weekend-tag">
                    Off
                  </div>
                </div>
              </div>

              <!-- Legend Bar -->
              <div class="cal-legend-bar">
                <span class="legend-item">
                  <span class="legend-dot" style="background: #f97316;"></span> Public / Gazetted Holiday
                </span>
                <span class="legend-item">
                  <span class="legend-dot" style="background: #a855f7;"></span> Festival Break
                </span>
                <span class="legend-item">
                  <span class="legend-dot" style="background: #3b82f6;"></span> Lab / Class Day
                </span>
                <span class="legend-item">
                  <span class="legend-dot" style="background: #64748b;"></span> Sunday / Off
                </span>
              </div>
            </div>

            <!-- Right: Selected Day Details Inspector -->
            <div class="cal-inspector-card">
              <div class="inspector-header">
                <span class="inspector-tag">DATE INSPECTOR</span>
                <h3 class="inspector-date">{{ formatInspectorDate(selectedDate) }}</h3>
              </div>

              <!-- Case A: Date has Public Holiday -->
              <div v-if="selectedHoliday" class="holiday-detail-box" :style="{ borderColor: selectedHoliday.color }">
                <div class="holiday-type-pill" :style="{ background: selectedHoliday.color + '30', color: selectedHoliday.color }">
                  {{ selectedHoliday.badge }}
                </div>
                <h4 class="holiday-detail-name">{{ selectedHoliday.name }}</h4>
                <p class="holiday-detail-desc">{{ selectedHoliday.desc }}</p>
                <div class="holiday-detail-notice">
                  🏖️ <strong>Academy Status:</strong> Institute Closed for Public Holiday.
                </div>
              </div>

              <!-- Case B: Regular Sunday -->
              <div v-else-if="isDateSunday(selectedDate)" class="regular-day-box">
                <div class="holiday-type-pill" style="background: rgba(100, 116, 139, 0.2); color: #94a3b8;">
                  WEEKEND
                </div>
                <h4 class="regular-day-title">Sunday Weekend Break</h4>
                <p class="regular-day-desc">
                  Scheduled institute rest day. Self-paced coding assignments & optional doubt clearing sessions.
                </p>
              </div>

              <!-- Case C: Regular Class / Lab Day -->
              <div v-else class="regular-day-box">
                <div class="holiday-type-pill" style="background: rgba(16, 185, 129, 0.2); color: #10b981;">
                  WORKING DAY
                </div>
                <h4 class="regular-day-title">Regular Lab & Theory Class</h4>
                <p class="regular-day-desc">
                  Session timings: 10:00 AM - 01:00 PM. Workstation Lab Session #04.
                </p>
              </div>

              <!-- Upcoming Holidays Quick List -->
              <div class="upcoming-holidays-box">
                <h4 class="upcoming-head">🌟 Upcoming 2026 Public Holidays</h4>
                <div class="upcoming-list">
                  <div 
                    v-for="hol in publicHolidaysList.slice(0, 5)" 
                    :key="hol.date" 
                    class="upcoming-item"
                    @click="jumpToHoliday(hol)"
                  >
                    <div class="upcoming-date-badge" :style="{ color: hol.color }">
                      {{ formatShortDate(hol.date) }}
                    </div>
                    <div class="upcoming-info">
                      <div class="upcoming-name">{{ hol.name }}</div>
                      <div class="upcoming-type">{{ hol.day }} • {{ hol.type }}</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- =============================================================== -->
      <!-- TAB 5: SCOREBOARD & ALL STUDENT EXAM RESULTS                    -->
      <!-- =============================================================== -->
      <section v-else-if="currentTab === 'scoreboard'" class="dash-tab-content">
        <div class="dash-panel">
          <div class="panel-header scoreboard-header-wrap">
            <div>
              <h2 class="panel-title" style="font-size: 1.4rem;">
                <span>🏆</span> Batch Exam Scoreboard & Leaderboard
              </h2>
              <p class="panel-subtitle">
                Official marks & rankings for all enrolled students in the batch assessment.
              </p>
            </div>

            <!-- Exam Selector Dropdown -->
            <div class="exam-selector-wrap">
              <label class="exam-sel-lbl">Select Exam:</label>
              <select v-model="selectedExamId" class="form-control exam-select">
                <option v-for="ex in availableExams" :key="ex.id" :value="ex.id">
                  {{ ex.title }}
                </option>
              </select>
            </div>
          </div>

          <!-- Current Student Personal Scorecard Highlight -->
          <div class="personal-scorecard-card">
            <div class="personal-score-left">
              <span class="score-badge">YOUR PERSONAL PERFORMANCE RECORD</span>
              <h3 class="personal-score-name">
                {{ currentStudentResult ? currentStudentResult.studentName : (studentUser.candidateName || 'Student') }}
                <span class="you-pill">LOGGED IN</span>
              </h3>
              <div class="personal-score-meta">
                Exam: <strong>{{ currentExamTitle }}</strong> | Roll No: {{ studentUser.registrationNo || 'ITH-2026-001' }}
              </div>
            </div>

            <div class="personal-score-stats">
              <div class="score-stat-box">
                <div class="stat-lbl">Batch Rank</div>
                <div class="stat-val rank-val text-gradient">
                  #{{ currentStudentResult ? currentStudentResult.rank : 3 }}
                </div>
              </div>
              <div class="score-stat-box">
                <div class="stat-lbl">Total Marks</div>
                <div class="stat-val">
                  {{ currentStudentResult ? currentStudentResult.marksObtained : 94 }} <span class="max-denom">/ 100</span>
                </div>
              </div>
              <div class="score-stat-box">
                <div class="stat-lbl">Percentage</div>
                <div class="stat-val" style="color: #10b981;">
                  {{ currentStudentResult ? currentStudentResult.percentage : 94 }}%
                </div>
              </div>
              <div class="score-stat-box">
                <div class="stat-lbl">Grade</div>
                <div class="stat-val" style="color: var(--color-ai-yellow);">
                  {{ currentStudentResult ? currentStudentResult.grade.split(' ')[0] : 'A+' }}
                </div>
              </div>
            </div>
          </div>

          <!-- Search & Filter Controls -->
          <div class="scoreboard-filter-row">
            <div class="search-input-wrap">
              <span class="search-icon">🔍</span>
              <input 
                type="text" 
                v-model="studentFilterQuery" 
                placeholder="Search student by name or Reg No..."
                class="form-control scoreboard-search"
              >
            </div>
            <div class="score-count-badge">
              Displaying {{ filteredScoreboard.length }} Registered Students
            </div>
          </div>

          <!-- All Students Scoreboard Table -->
          <div class="table-responsive">
            <table class="scoreboard-table">
              <thead>
                <tr>
                  <th style="width: 70px; text-align: center;">Rank</th>
                  <th>Student Name & Reg No</th>
                  <th>Course / Program</th>
                  <th style="text-align: center;">Marks (100)</th>
                  <th style="text-align: center;">Percentage</th>
                  <th style="text-align: center;">Grade</th>
                  <th style="text-align: center;">Result</th>
                  <th>Distinction / Honor</th>
                </tr>
              </thead>
              <tbody>
                <tr 
                  v-for="res in filteredScoreboard" 
                  :key="res.registrationNo"
                  :class="{ 'highlight-current-student': isCurrentStudent(res) }"
                >
                  <!-- Rank -->
                  <td style="text-align: center;">
                    <span 
                      class="rank-badge"
                      :class="{
                        'rank-1': res.rank === 1,
                        'rank-2': res.rank === 2,
                        'rank-3': res.rank === 3
                      }"
                    >
                      {{ res.rank === 1 ? '🥇 1' : res.rank === 2 ? '🥈 2' : res.rank === 3 ? '🥉 3' : '#' + res.rank }}
                    </span>
                  </td>

                  <!-- Student Details -->
                  <td>
                    <div class="table-student-name">
                      <span>{{ res.avatar || '👨‍💻' }}</span>
                      <strong>{{ res.studentName }}</strong>
                      <span v-if="isCurrentStudent(res)" class="you-badge">YOU</span>
                    </div>
                    <div class="table-reg-no">{{ res.registrationNo }}</div>
                  </td>

                  <!-- Course -->
                  <td>
                    <span class="table-course-pill">{{ res.course }}</span>
                  </td>

                  <!-- Marks -->
                  <td style="text-align: center; font-weight: 800; font-family: var(--font-mono); font-size: 1rem;">
                    {{ res.marksObtained }} / {{ res.maxMarks }}
                  </td>

                  <!-- Percentage -->
                  <td style="text-align: center; font-weight: 700; color: #10b981;">
                    {{ res.percentage }}%
                  </td>

                  <!-- Grade -->
                  <td style="text-align: center;">
                    <span class="grade-pill" :class="'grade-' + res.grade.charAt(0)">
                      {{ res.grade }}
                    </span>
                  </td>

                  <!-- Result -->
                  <td style="text-align: center;">
                    <span class="status-pill status-done">✓ {{ res.status }}</span>
                  </td>

                  <!-- Distinction -->
                  <td>
                    <span class="distinction-tag">{{ res.distinction }}</span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <!-- =============================================================== -->
      <!-- TAB 6: ATTENDANCE SHEET & DAILY LOG                             -->
      <!-- =============================================================== -->
      <section v-else-if="currentTab === 'attendance'" class="dash-tab-content">
        <!-- Attendance Stats Summary Cards -->
        <div class="attendance-kpi-grid">
          <div class="kpi-card">
            <div class="kpi-icon-wrap" style="background: rgba(16, 185, 129, 0.15); color: #10b981;">
              📊
            </div>
            <div class="kpi-details">
              <div class="kpi-label">Cumulative Attendance</div>
              <div class="kpi-val text-gradient">{{ attendanceData.overallPercentage }}%</div>
              <div class="kpi-sub" style="color: #10b981;">Required: 75% Minimum</div>
            </div>
          </div>

          <div class="kpi-card">
            <div class="kpi-icon-wrap" style="background: rgba(59, 130, 246, 0.15); color: #3b82f6;">
              📅
            </div>
            <div class="kpi-details">
              <div class="kpi-label">Total Institute Days</div>
              <div class="kpi-val">{{ attendanceData.totalSessions }} Sessions</div>
              <div class="kpi-sub">{{ attendanceData.currentMonth }}</div>
            </div>
          </div>

          <div class="kpi-card">
            <div class="kpi-icon-wrap" style="background: rgba(16, 185, 129, 0.15); color: #10b981;">
              ✅
            </div>
            <div class="kpi-details">
              <div class="kpi-label">Present Days</div>
              <div class="kpi-val" style="color: #10b981;">{{ attendanceData.presentCount }} Days</div>
              <div class="kpi-sub">On-Time Lab Punches</div>
            </div>
          </div>

          <div class="kpi-card">
            <div class="kpi-icon-wrap" style="background: rgba(239, 68, 68, 0.15); color: #ef4444;">
              ⚠️
            </div>
            <div class="kpi-details">
              <div class="kpi-label">Absences / Leaves</div>
              <div class="kpi-val">{{ attendanceData.absentCount }} Abs • {{ attendanceData.leaveCount }} Leave</div>
              <div class="kpi-sub" style="color: #f59e0b;">Approved on file</div>
            </div>
          </div>
        </div>

        <!-- Monthly Punch Card Visual Grid -->
        <div class="dash-panel" style="margin-bottom: 2rem;">
          <div class="panel-header">
            <div>
              <h3 class="panel-title">
                <span>🟢</span> Monthly Attendance Punch Matrix ({{ attendanceData.currentMonth }})
              </h3>
              <p class="panel-subtitle">
                Visual day-by-day punch record. Verified by biometric card reader at IT HUNT laboratory.
              </p>
            </div>
            <div class="punch-legend">
              <span class="p-leg"><span class="leg-box leg-p"></span> Present</span>
              <span class="p-leg"><span class="leg-box leg-a"></span> Absent</span>
              <span class="p-leg"><span class="leg-box leg-l"></span> Leave</span>
              <span class="p-leg"><span class="leg-box leg-h"></span> Holiday</span>
              <span class="p-leg"><span class="leg-box leg-off"></span> Sunday</span>
            </div>
          </div>

          <!-- Day-by-Day Punch Tiles (1 - 31) -->
          <div class="punch-matrix-grid">
            <div 
              v-for="log in dailyAttendance" 
              :key="log.date"
              class="punch-tile"
              :class="'punch-' + log.status.toLowerCase()"
              :title="log.date + ' (' + log.day + '): ' + log.status + ' - ' + log.topic"
            >
              <div class="punch-date-num">{{ parseInt(log.date.split('-')[2]) }}</div>
              <div class="punch-status-code">
                {{ log.status === 'Present' ? 'P' : log.status === 'Absent' ? 'A' : log.status === 'Leave' ? 'L' : log.status === 'Holiday' ? 'H' : 'OFF' }}
              </div>
            </div>
          </div>
        </div>

        <!-- Detailed Daily Attendance Sheet Table -->
        <div class="dash-panel">
          <div class="panel-header">
            <div>
              <h3 class="panel-title">
                <span>📋</span> Daily Attendance & Lab Session Sheet
              </h3>
              <p class="panel-subtitle">
                Complete audit log with punch-in, punch-out, topics, and lab hours.
              </p>
            </div>
            <button type="button" class="btn-secondary" @click="printAttendanceSheet">
              <span>🖨️ Export Attendance Sheet</span>
            </button>
          </div>

          <div class="table-responsive">
            <table class="attendance-table">
              <thead>
                <tr>
                  <th>Date & Day</th>
                  <th>Session Curriculum Topic</th>
                  <th style="text-align: center;">In Time</th>
                  <th style="text-align: center;">Out Time</th>
                  <th style="text-align: center;">Lab Hours</th>
                  <th style="text-align: center;">Punch Status</th>
                </tr>
              </thead>
              <tbody>
                <tr 
                  v-for="item in dailyAttendance" 
                  :key="item.date"
                  :class="{ 'row-holiday': item.status === 'Holiday', 'row-weekend': item.status === 'OFF' }"
                >
                  <!-- Date & Day -->
                  <td>
                    <strong>{{ formatLogDate(item.date) }}</strong>
                    <div class="text-dim" style="font-size: 0.78rem;">{{ item.day }}</div>
                  </td>

                  <!-- Curriculum Topic -->
                  <td>
                    <span :style="{ fontWeight: item.status === 'Holiday' ? '700' : 'normal', color: item.status === 'Holiday' ? 'var(--color-ai-orange)' : 'inherit' }">
                      {{ item.topic }}
                    </span>
                  </td>

                  <!-- In Time -->
                  <td style="text-align: center; font-family: var(--font-mono); font-size: 0.85rem;">
                    {{ item.timeIn }}
                  </td>

                  <!-- Out Time -->
                  <td style="text-align: center; font-family: var(--font-mono); font-size: 0.85rem;">
                    {{ item.timeOut }}
                  </td>

                  <!-- Lab Hours -->
                  <td style="text-align: center; font-weight: 700;">
                    {{ item.hours }}
                  </td>

                  <!-- Status -->
                  <td style="text-align: center;">
                    <span 
                      class="punch-badge"
                      :class="'p-badge-' + item.status.toLowerCase()"
                    >
                      {{ item.status }}
                    </span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <!-- =============================================================== -->
      <!-- TAB 8: ONLINE EXAM & ASSESSMENT CENTER                           -->
      <!-- =============================================================== -->
      <section v-else-if="currentTab === 'exams'" class="dash-tab-content anim-stagger-2">
        <!-- Top Exam Center KPI Summary -->
        <div class="overview-kpi-grid" style="margin-bottom: 2rem;">
          <div class="kpi-card">
            <div class="kpi-icon-wrap" style="background: rgba(59, 130, 246, 0.15); color: #3b82f6;">
              📝
            </div>
            <div class="kpi-details">
              <div class="kpi-label">Available Exams</div>
              <div class="kpi-val text-gradient">{{ examStats.totalAvailable }} Tests</div>
              <div class="kpi-sub">Curriculum Benchmarked</div>
            </div>
          </div>

          <div class="kpi-card">
            <div class="kpi-icon-wrap" style="background: rgba(16, 185, 129, 0.15); color: #10b981;">
              ✅
            </div>
            <div class="kpi-details">
              <div class="kpi-label">Completed Tests</div>
              <div class="kpi-val" style="color: #10b981;">{{ examStats.totalCompleted }} / {{ examStats.totalAvailable }}</div>
              <div class="kpi-sub">{{ examStats.passedCount }} Passed Assessments</div>
            </div>
          </div>

          <div class="kpi-card">
            <div class="kpi-icon-wrap" style="background: rgba(249, 115, 22, 0.15); color: var(--color-ai-orange);">
              🎯
            </div>
            <div class="kpi-details">
              <div class="kpi-label">Average Score</div>
              <div class="kpi-val">{{ examStats.avgScore }}%</div>
              <div class="kpi-sub">Across All Submissions</div>
            </div>
          </div>

          <div class="kpi-card">
            <div class="kpi-icon-wrap" style="background: rgba(168, 85, 247, 0.15); color: #a855f7;">
              🏅
            </div>
            <div class="kpi-details">
              <div class="kpi-label">Certification Status</div>
              <div class="kpi-val" style="color: #a855f7;">{{ examStats.passedCount >= 2 ? 'Eligible' : 'In Progress' }}</div>
              <div class="kpi-sub">Min 50% Pass Mark</div>
            </div>
          </div>
        </div>

        <!-- Available Exams Catalog Grid -->
        <div class="dash-panel" style="margin-bottom: 2.5rem;">
          <div class="panel-header">
            <div>
              <h3 class="panel-title">
                <span>💻</span> Online Module Assessments & Tests
              </h3>
              <p class="panel-subtitle">
                Select an exam module below to test your technical competency. Your chosen options, scores, and timestamps are recorded and visible to your mentors and teachers.
              </p>
            </div>
          </div>

          <div class="exam-grid-container">
            <div 
              v-for="exam in examList" 
              :key="exam.id" 
              class="exam-catalog-card anim-hover-glow"
            >
              <div class="exam-card-top-row">
                <span class="exam-subject-badge">{{ exam.subject }}</span>
                <span 
                  v-if="getExamProgressForStudent(exam.id).status === 'Completed'"
                  class="exam-status-pill completed"
                >
                  ✓ Score: {{ getExamProgressForStudent(exam.id).bestScore }}%
                </span>
                <span v-else class="exam-status-pill pending">
                  ● Ready to Take
                </span>
              </div>

              <h4 class="exam-card-title">{{ exam.title }}</h4>
              <p class="exam-card-desc">{{ exam.description }}</p>

              <div class="exam-specs-row">
                <span class="spec-item" title="Exam Duration">⏱️ {{ exam.durationMinutes }} Mins</span>
                <span class="spec-item" title="Total Questions">❓ {{ exam.totalQuestions }} MCQs</span>
                <span class="spec-item" title="Passing Marks">🎯 {{ exam.passingPercentage }}% Pass</span>
                <span class="spec-item" title="Total Marks">💯 {{ exam.totalPossibleMarks }} Marks</span>
              </div>

              <div class="exam-actions-row">
                <button 
                  v-if="getExamProgressForStudent(exam.id).status !== 'Completed'"
                  class="btn-primary start-exam-btn" 
                  @click="startExam(exam)"
                >
                  <span>Start Online Exam 🚀</span>
                </button>
                <template v-else>
                  <button 
                    class="btn-secondary retake-exam-btn" 
                    @click="startExam(exam)" 
                    title="Retake this assessment to improve score"
                  >
                    <span>🔁 Retake</span>
                  </button>
                  <button 
                    class="btn-primary review-exam-btn" 
                    @click="openSubmissionReview(getExamProgressForStudent(exam.id).latest)"
                  >
                    <span>Inspect Answers 👁️</span>
                  </button>
                </template>
              </div>
            </div>
          </div>
        </div>

        <!-- Student Exam History & Selected Options Table -->
        <div class="dash-panel">
          <div class="panel-header">
            <div>
              <h3 class="panel-title">
                <span>📋</span> My Exam Submission History & Answer Sheets
              </h3>
              <p class="panel-subtitle">
                Review your submitted exams, scores, and question-by-question option selections.
              </p>
            </div>
            <span class="badge-accent">{{ studentSubmissions.length }} Submissions on Record</span>
          </div>

          <div v-if="studentSubmissions.length === 0" class="empty-state-box" style="text-align: center; padding: 3rem 1.5rem;">
            <div style="font-size: 3rem; margin-bottom: 0.75rem;">📝</div>
            <h4 style="margin-bottom: 0.5rem; font-size: 1.15rem;">No Exam Submissions Yet</h4>
            <p style="color: var(--text-muted); font-size: 0.9rem; max-width: 480px; margin: 0 auto 1.5rem;">
              You have not attempted any online tests yet. Choose an exam from the modules above to assess your programming skills.
            </p>
            <button class="btn-primary" @click="startExam(examList[0])">
              <span>Start First Exam: {{ examList[0]?.title }} 🚀</span>
            </button>
          </div>

          <div v-else class="table-responsive">
            <table class="data-table">
              <thead>
                <tr>
                  <th>Exam Title & Subject</th>
                  <th>Submitted At</th>
                  <th style="text-align: center;">Score</th>
                  <th style="text-align: center;">Percentage</th>
                  <th style="text-align: center;">Status</th>
                  <th style="text-align: right;">Action</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="sub in studentSubmissions" :key="sub.id">
                  <td>
                    <strong style="color: var(--color-white); font-size: 0.95rem;">{{ sub.examTitle }}</strong>
                    <div class="text-dim" style="font-size: 0.8rem;">Attempt ID: {{ sub.id }}</div>
                  </td>
                  <td>
                    <div style="font-size: 0.9rem; font-weight: 600;">{{ new Date(sub.submittedAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) }}</div>
                    <div class="text-dim" style="font-size: 0.78rem;">{{ new Date(sub.submittedAt).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }) }}</div>
                  </td>
                  <td style="text-align: center; font-family: var(--font-mono); font-weight: 700; font-size: 0.95rem;">
                    {{ sub.totalScore }} / {{ sub.totalPossibleMarks }}
                  </td>
                  <td style="text-align: center;">
                    <span 
                      class="score-pill"
                      :style="{
                        background: sub.passed ? 'rgba(16, 185, 129, 0.15)' : 'rgba(239, 68, 68, 0.15)',
                        color: sub.passed ? '#10b981' : '#ef4444',
                        border: '1px solid ' + (sub.passed ? 'rgba(16, 185, 129, 0.3)' : 'rgba(239, 68, 68, 0.3)')
                      }"
                    >
                      {{ sub.percentage }}%
                    </span>
                  </td>
                  <td style="text-align: center;">
                    <span 
                      class="punch-badge"
                      :class="sub.passed ? 'p-badge-present' : 'p-badge-absent'"
                    >
                      {{ sub.passed ? 'PASSED' : 'FAILED' }}
                    </span>
                  </td>
                  <td style="text-align: right;">
                    <button 
                      class="btn-secondary" 
                      style="padding: 0.35rem 0.85rem; font-size: 0.82rem;"
                      @click="openSubmissionReview(sub)"
                      title="Inspect questions and selected options"
                    >
                      <span>Inspect Options 👁️</span>
                    </button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>
      </template>
    </div>

    <!-- ================================================================= -->
    <!-- LOGGED OUT VIEW: Quick Redirect to Unified Login                  -->
    <!-- ================================================================= -->
    <div v-else class="student-auth-wrap anim-stagger-1" style="max-width: 520px; margin: 2rem auto; text-align: center; background: var(--bg-card-glass); border: 1px solid var(--border-cyber); padding: 3.5rem 2rem; border-radius: var(--radius-xl);">
      <div style="font-size: 3.5rem; margin-bottom: 1rem;">🎓</div>
      <h2 style="font-family: var(--font-heading); font-size: 1.75rem; margin-bottom: 0.75rem;">
        Student Session Not Active
      </h2>
      <p style="color: var(--text-muted); font-size: 0.95rem; margin-bottom: 2rem; line-height: 1.6;">
        Please sign in through the unified login portal to access your personalized course details, academic calendar, batch scoreboard, and attendance sheet.
      </p>
      <button class="btn-primary" style="padding: 0.9rem 2.25rem; font-size: 1rem;" @click="$emit('go-to-login')">
        <span>Go to Unified Login Portal 🔐</span>
      </button>
    </div>

    <!-- ================================================================= -->
    <!-- MODAL: Virtual Student ID Card                                    -->
    <!-- ================================================================= -->
    <div v-if="showIdCardModal" class="modal-backdrop" @click.self="showIdCardModal = false">
      <div class="id-card-modal anim-scale-up">
        <div class="id-card-wrap">
          <!-- Card Header -->
          <div class="id-card-top">
            <div class="id-brand-row">
              <div class="id-brand-logo">IT HUNT</div>
              <span class="id-brand-sub">SOFTWARE ACADEMY</span>
            </div>
            <div class="id-badge-chip">STUDENT ID</div>
          </div>

          <!-- Card Body -->
          <div class="id-card-body">
            <div class="id-photo-col">
              <div class="id-photo-box">
                🎓
              </div>
              <div class="id-status-pill">VERIFIED</div>
            </div>

            <div class="id-details-col">
              <h4 class="id-student-name">{{ studentUser?.candidateName || 'Student Name' }}</h4>
              <div class="id-reg-line">
                REG NO: <strong>{{ studentUser?.registrationNo || 'ITH-2026-001' }}</strong>
              </div>
              <div class="id-course-line">
                COURSE: <strong>{{ studentUser?.course || 'MERN Stack Web Engineer' }}</strong>
              </div>
              <div class="id-detail-row">
                <span>DOB: {{ studentUser?.dob || '2003-08-14' }}</span>
                <span>BLOOD: B+</span>
              </div>
              <div class="id-detail-row">
                <span>PHONE: {{ studentUser?.mobile || '9876543210' }}</span>
              </div>
              <div class="id-detail-row">
                <span>CAMPUS: Holagarh, Prayagraj</span>
              </div>
            </div>
          </div>

          <!-- Card Barcode Footer -->
          <div class="id-card-barcode-footer">
            <div class="barcode-strip">
              ||||| | |||| ||| |||||| || |||| ||| ||||| ||| |||||||
            </div>
            <div class="barcode-no">{{ studentUser?.registrationNo || 'ITH-2026-001' }} • ISO 9001:2015</div>
          </div>
        </div>

        <div style="margin-top: 1.5rem; text-align: center;">
          <button class="btn-secondary" @click="showIdCardModal = false">
            Close ID Card Preview ✕
          </button>
        </div>
      </div>
    </div>

    <!-- Certificate Preview Modal -->
    <CertificatePreviewModal 
      v-if="showCertPreviewModal && selectedCertForPreview"
      :certData="selectedCertForPreview"
      @close="showCertPreviewModal = false"
    />

    <!-- ================================================================= -->
    <!-- MODAL 1: LIVE INTERACTIVE ONLINE EXAM PLAYER                      -->
    <!-- ================================================================= -->
    <div v-if="activeExamModal && activeExam" class="modal-backdrop exam-player-backdrop">
      <div class="exam-player-modal anim-scale-up">
        <!-- Exam Top Header -->
        <div class="exam-player-header">
          <div class="exam-header-meta">
            <span class="exam-header-badge">LIVE TEST IN PROGRESS</span>
            <h3 class="exam-header-title">{{ activeExam.title }}</h3>
            <span class="exam-header-sub">{{ activeExam.subject }} • Passing Criteria: {{ activeExam.passingPercentage }}%</span>
          </div>

          <!-- Countdown Timer -->
          <div class="exam-timer-widget" :class="{ 'timer-warning': examSecondsRemaining <= 120 }">
            <div class="timer-label">TIME LEFT</div>
            <div class="timer-digits">⏱️ {{ formatExamTimer }}</div>
          </div>

          <button class="exam-close-btn" @click="closeExamModal" title="Cancel and Exit Test">✕</button>
        </div>

        <!-- Question Number Navigation Palette -->
        <div class="exam-palette-bar">
          <div class="palette-label">Question Palette:</div>
          <div class="palette-btn-row">
            <button 
              v-for="(q, idx) in activeExam.questions" 
              :key="q.id"
              class="palette-btn"
              :class="{
                'current': currentQIndex === idx,
                'answered': !!selectedAnswers[q.id],
                'unanswered': !selectedAnswers[q.id] && currentQIndex !== idx
              }"
              @click="currentQIndex = idx"
              :title="selectedAnswers[q.id] ? `Question ${idx + 1}: Answered (${selectedAnswers[q.id]})` : `Question ${idx + 1}: Not Answered`"
            >
              {{ idx + 1 }}
            </button>
          </div>
          <div class="palette-legend">
            <span class="pal-leg"><span class="leg-dot dot-current"></span> Current</span>
            <span class="pal-leg"><span class="leg-dot dot-answered"></span> Answered ({{ answeredCount }})</span>
            <span class="pal-leg"><span class="leg-dot dot-unanswered"></span> Left ({{ activeExam.questions.length - answeredCount }})</span>
          </div>
        </div>

        <!-- Question Content Body -->
        <div class="exam-player-body" v-if="currentQuestion">
          <div class="question-stem-card">
            <div class="question-index-row">
              <span class="q-num-chip">Question {{ currentQIndex + 1 }} of {{ activeExam.questions.length }}</span>
              <span class="q-mark-chip">+{{ currentQuestion.marks || 1 }} Mark</span>
            </div>
            <h4 class="question-text">{{ currentQuestion.question }}</h4>
          </div>

          <!-- 4 Multiple Choice Options (A, B, C, D) -->
          <div class="options-grid">
            <div 
              v-for="opt in currentQuestion.options" 
              :key="opt.key"
              class="option-card"
              :class="{ 'selected': selectedAnswers[currentQuestion.id] === opt.key }"
              @click="selectAnswer(currentQuestion.id, opt.key)"
            >
              <div class="option-key-bubble">{{ opt.key }}</div>
              <div class="option-content-text">{{ opt.text }}</div>
              <div class="option-radio-check">
                <span v-if="selectedAnswers[currentQuestion.id] === opt.key">✓</span>
              </div>
            </div>
          </div>
        </div>

        <!-- Player Bottom Controls -->
        <div class="exam-player-footer">
          <div class="footer-left-actions">
            <button 
              class="btn-secondary nav-arrow-btn" 
              :disabled="currentQIndex === 0"
              @click="currentQIndex--"
            >
              <span>← Previous</span>
            </button>
            <button 
              v-if="currentQuestion && selectedAnswers[currentQuestion.id]"
              class="btn-text-clear"
              @click="clearAnswer(currentQuestion.id)"
            >
              Clear Choice ↺
            </button>
          </div>

          <div class="footer-right-actions">
            <button 
              v-if="currentQIndex < activeExam.questions.length - 1"
              class="btn-secondary nav-arrow-btn"
              @click="currentQIndex++"
            >
              <span>Next →</span>
            </button>

            <button 
              class="btn-primary submit-final-btn"
              :disabled="isSubmittingExam"
              @click="confirmAndSubmitExam(false)"
            >
              <span>{{ isSubmittingExam ? 'Submitting...' : `Submit Exam (${answeredCount}/${activeExam.questions.length} Answered) ✅` }}</span>
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- ================================================================= -->
    <!-- MODAL 2: DETAILED EXAM REVIEW & SELECTED OPTIONS INSPECTION        -->
    <!-- ================================================================= -->
    <div v-if="showReviewModal && selectedSubmissionForReview" class="modal-backdrop review-modal-backdrop" @click.self="showReviewModal = false">
      <div class="exam-review-modal anim-scale-up">
        <!-- Header -->
        <div class="review-modal-header">
          <div>
            <span class="exam-header-badge">EVALUATION & ANSWER SHEET</span>
            <h3 class="review-title">{{ selectedSubmissionForReview.examTitle }}</h3>
            <p class="review-sub">
              Candidate: <strong>{{ selectedSubmissionForReview.studentName }}</strong> (Roll No: {{ selectedSubmissionForReview.studentRoll }}) • Submitted: {{ new Date(selectedSubmissionForReview.submittedAt).toLocaleString('en-IN') }}
            </p>
          </div>
          <button class="exam-close-btn" @click="showReviewModal = false">✕</button>
        </div>

        <!-- Score Banner -->
        <div class="review-score-banner" :class="selectedSubmissionForReview.passed ? 'banner-passed' : 'banner-failed'">
          <div class="score-banner-left">
            <div class="score-percentage">{{ selectedSubmissionForReview.percentage }}%</div>
            <div class="score-label">Overall Exam Score</div>
          </div>
          <div class="score-banner-right">
            <div class="score-stat-row">
              <span>Total Score:</span>
              <strong>{{ selectedSubmissionForReview.totalScore }} / {{ selectedSubmissionForReview.totalPossibleMarks }} Marks</strong>
            </div>
            <div class="score-stat-row">
              <span>Result Status:</span>
              <strong :style="{ color: selectedSubmissionForReview.passed ? '#10b981' : '#ef4444' }">
                {{ selectedSubmissionForReview.passed ? '✓ PASSED (Benchmark Met)' : '✗ FAILED (Retake Recommended)' }}
              </strong>
            </div>
            <div class="score-stat-row">
              <span>Passing Threshold:</span>
              <span>50% Required</span>
            </div>
          </div>
        </div>

        <!-- Question Breakdown with Selected Option Highlights -->
        <div class="review-questions-list">
          <div class="review-list-header">
            <h4 style="margin: 0; font-size: 1.1rem; color: #fff;">Detailed Question & Option Breakdown</h4>
            <span class="badge-accent">{{ selectedSubmissionForReview.questions?.length }} Questions Evaluated</span>
          </div>

          <div 
            v-for="(q, qIdx) in selectedSubmissionForReview.questions" 
            :key="q.id"
            class="review-question-card"
            :class="{
              'q-correct': q.isCorrect,
              'q-incorrect': !q.isCorrect && q.studentSelectedOption,
              'q-skipped': !q.studentSelectedOption
            }"
          >
            <div class="review-q-top">
              <div class="review-q-num">
                <span class="q-badge">Q{{ qIdx + 1 }}</span>
                <span class="q-status-tag" v-if="q.isCorrect" style="color: #10b981; background: rgba(16, 185, 129, 0.15);">
                  ✓ Correct (+{{ q.marksEarned || q.marks }} Marks)
                </span>
                <span class="q-status-tag" v-else-if="q.studentSelectedOption" style="color: #ef4444; background: rgba(239, 68, 68, 0.15);">
                  ✗ Incorrect (0 Marks)
                </span>
                <span class="q-status-tag" v-else style="color: #f59e0b; background: rgba(245, 158, 11, 0.15);">
                  ⚠️ Not Attempted (0 Marks)
                </span>
              </div>
              <span class="q-mark-tag">{{ q.marks || 1 }} Mark</span>
            </div>

            <div class="review-q-title">{{ q.question }}</div>

            <!-- Options Grid with Clear Indicators -->
            <div class="review-options-grid">
              <div 
                v-for="opt in q.options" 
                :key="opt.key"
                class="review-opt-box"
                :class="{
                  'student-chosen-correct': q.studentSelectedOption === opt.key && q.correctOption === opt.key,
                  'student-chosen-wrong': q.studentSelectedOption === opt.key && q.correctOption !== opt.key,
                  'is-correct-target': q.correctOption === opt.key && q.studentSelectedOption !== opt.key
                }"
              >
                <div class="opt-box-key">{{ opt.key }}</div>
                <div class="opt-box-text">{{ opt.text }}</div>
                <div class="opt-box-indicator">
                  <span v-if="q.studentSelectedOption === opt.key && q.correctOption === opt.key" class="tag-opt-match">
                    ✓ Your Answer (Correct)
                  </span>
                  <span v-else-if="q.studentSelectedOption === opt.key" class="tag-opt-wrong">
                    ✗ Your Selected Option
                  </span>
                  <span v-else-if="q.correctOption === opt.key" class="tag-opt-target">
                    ✓ Correct Answer
                  </span>
                </div>
              </div>
            </div>

            <!-- Concept Explanation Box -->
            <div v-if="q.explanation" class="review-explanation-card">
              <div class="exp-title">💡 Explanation & Technical Concept:</div>
              <div class="exp-body">{{ q.explanation }}</div>
            </div>
          </div>
        </div>

        <!-- Review Footer -->
        <div class="review-modal-footer">
          <button class="btn-secondary" @click="showReviewModal = false">
            Close Answer Sheet ✕
          </button>
        </div>
      </div>
    </div>

    <!-- Success Toast Notification -->
    <div v-if="successMsg" class="success-toast anim-fade-in" style="position: fixed; bottom: 2rem; right: 2rem; z-index: 9999; background: #10b981; color: white; padding: 0.85rem 1.5rem; border-radius: var(--radius-md); box-shadow: 0 10px 25px rgba(0,0,0,0.3); font-weight: 600; font-size: 0.9rem;">
      {{ successMsg }}
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed, watch, onMounted, onUnmounted } from 'vue';
import QRCode from 'qrcode';
import { changeStudentPassword, API } from '../../utils/apiClient.js';
import CertificatePreviewModal from '../modals/CertificatePreviewModal.vue';
import { generateCourseCertificatePdf, generateExperienceCertificatePdf } from '../../utils/certificatePdfGenerator.js';
import { 
  PUBLIC_HOLIDAYS_2026, 
  ALL_STUDENT_EXAM_RESULTS, 
  AVAILABLE_EXAMS,
  COURSE_MODULES_DATA,
  ATTENDANCE_SUMMARY,
  DAILY_ATTENDANCE_LOG,
  DEFAULT_DEMO_STUDENT
} from '../../data/studentAcademicData.js';
import {
  EXAM_QUESTION_BANKS,
  getStoredExamSubmissions,
  saveExamSubmission,
  gradeExam
} from '../../data/examQuestionsData.js';

const props = defineProps({
  content: { type: Object, required: true },
  studentUser: { type: Object, default: null }
});

const emit = defineEmits([
  'student-login', 
  'student-signup', 
  'update-student-profile', 
  'student-logout',
  'go-to-login',
  'open-cv-modal'
]);

// Sub-Navigation Master Tabs
const masterStudentTabs = [
  { id: 'overview', label: 'Overview', icon: '📊' },
  { id: 'exams', label: 'My Exams', icon: '📝', badge: 'Open' },
  { id: 'certificates', label: 'Certificates', icon: '🏅', badge: 'QR' },
  { id: 'profile', label: 'My Details', icon: '👤' },
  { id: 'course', label: 'My Course', icon: '📚' },
  { id: 'calendar', label: 'Holidays', icon: '📅' },
  { id: 'scoreboard', label: 'My Results', icon: '🏆' },
  { id: 'attendance', label: 'Attendance', icon: '📋' }
];

// Reactive Student State with Dynamic Dashboard Controls
const activeStudent = ref({ ...(props.studentUser || {}) });

const syncLatestStudentProfile = async () => {
  const targetId = activeStudent.value?.id || activeStudent.value?.registrationNo || activeStudent.value?.userId || activeStudent.value?.enrollmentNumber;
  if (!targetId) return;
  try {
    const res = await API.getStudent(targetId);
    if (res?.success && (res.data || res.student)) {
      const fresh = res.data || res.student;
      activeStudent.value = { ...activeStudent.value, ...fresh };
      try {
        localStorage.setItem('ithunt_student_user', JSON.stringify(activeStudent.value));
      } catch (_) {}
    }
  } catch (e) {
    console.warn('Could not refresh student profile from backend:', e.message);
  }
};

// Dynamic Tabs based on SuperAdmin Controls
const studentTabs = computed(() => {
  const controls = activeStudent.value?.dashboardControls?.visibleTabs;
  if (!controls) return masterStudentTabs;

  return masterStudentTabs.filter(tab => {
    if (tab.id === 'overview') return controls.overview !== false;
    if (tab.id === 'exams') return controls.exams !== false;
    if (tab.id === 'certificates') return controls.certificates !== false;
    if (tab.id === 'profile') return true; // Profile is always accessible
    if (tab.id === 'course') return controls.syllabus !== false;
    if (tab.id === 'calendar') return controls.holidays !== false;
    if (tab.id === 'scoreboard') return controls.examScores !== false;
    if (tab.id === 'attendance') return controls.attendance !== false;
    return true;
  });
});

const isTabEnabled = (tabId) => {
  return studentTabs.value.some(t => t.id === tabId);
};

const currentTab = ref('overview');

// Fallback currentTab if hidden by admin
watch(studentTabs, (tabs) => {
  if (tabs.length > 0 && !tabs.some(t => t.id === currentTab.value)) {
    currentTab.value = tabs[0].id;
  }
}, { immediate: true });

const showIdCardBtn = computed(() => {
  return activeStudent.value?.dashboardControls?.visibleTabs?.idCard !== false;
});

// Personal Notice Banner
const activeNoticeBanner = computed(() => {
  const banner = activeStudent.value?.dashboardControls?.noticeBanner;
  if (banner && banner.enabled && (banner.title || banner.message)) {
    return banner;
  }
  return null;
});

// Account Status Restriction
const isAccountRestricted = computed(() => {
  const status = (
    activeStudent.value?.dashboardControls?.accountStatus ||
    activeStudent.value?.accountStatus ||
    activeStudent.value?.academicStatus ||
    ''
  ).toUpperCase();
  return status === 'ON_HOLD' || status === 'SUSPENDED';
});

const accountRestrictionType = computed(() => {
  const status = (
    activeStudent.value?.dashboardControls?.accountStatus ||
    activeStudent.value?.accountStatus ||
    activeStudent.value?.academicStatus ||
    ''
  ).toUpperCase();
  return status === 'SUSPENDED' ? 'SUSPENDED' : 'ON_HOLD';
});

// Dynamic Academic & Fee Overrides
const displayAttendanceRate = computed(() => {
  return activeStudent.value?.dashboardControls?.academicMetrics?.attendanceRate || 
         (attendanceData?.overallPercentage ? attendanceData.overallPercentage + '%' : '92%');
});

const displayExamScore = computed(() => {
  return activeStudent.value?.dashboardControls?.academicMetrics?.examScore || '94 / 100';
});

const displayBatchRank = computed(() => {
  return activeStudent.value?.dashboardControls?.academicMetrics?.batchRank || 'Rank #3';
});

const displayGrade = computed(() => {
  return activeStudent.value?.dashboardControls?.academicMetrics?.grade || 'Grade A+ (Distinction)';
});

const displayCourseProgress = computed(() => {
  const val = activeStudent.value?.dashboardControls?.academicMetrics?.courseProgress;
  return val !== undefined ? val : 70;
});

const displayLabPc = computed(() => {
  return activeStudent.value?.dashboardControls?.academicMetrics?.labPcNumber || 'Workstation #04 (Lab A)';
});

const displayBatchTiming = computed(() => {
  return activeStudent.value?.dashboardControls?.academicMetrics?.batchTiming || 
         activeStudent.value?.batchTiming || 
         'Morning 10:00 AM - 01:00 PM';
});

const displayFeeStatus = computed(() => {
  return activeStudent.value?.dashboardControls?.feeLedger?.feeStatus || 
         activeStudent.value?.feeStatus || 
         'Verified & Paid';
});

const displayTotalFee = computed(() => {
  return activeStudent.value?.dashboardControls?.feeLedger?.totalFee || 
         (activeStudent.value?.totalFee ? '₹' + Number(activeStudent.value.totalFee).toLocaleString() : '₹15,000');
});

const displayFeePaid = computed(() => {
  return activeStudent.value?.dashboardControls?.feeLedger?.feePaid || 
         activeStudent.value?.amountPaid || 
         (activeStudent.value?.paidFee ? '₹' + Number(activeStudent.value.paidFee).toLocaleString() : '₹15,000');
});

const displayFeePending = computed(() => {
  return activeStudent.value?.dashboardControls?.feeLedger?.feePending || 
         (activeStudent.value?.balanceFee ? '₹' + Number(activeStudent.value.balanceFee).toLocaleString() : '₹0');
});
const showIdCardModal = ref(false);
const successMsg = ref('');

// Certificates & QR Verification State
const studentCertificates = ref([]);
const loadingCerts = ref(false);
const showCertPreviewModal = ref(false);
const selectedCertForPreview = ref(null);
const certQrDataUrls = ref({});

// Verification Terminal State
const verifySearchInput = ref('');
const verifyResult = ref(null);
const verifyLoading = ref(false);
const verifyError = ref('');

const loadStudentCertificates = async () => {
  if (!props.studentUser) return;
  loadingCerts.value = true;
  try {
    const res = await API.getCertificates();
    const all = res.data || res.certificates || [];
    const regNo = (props.studentUser.registrationNo || props.studentUser.id || '').toLowerCase();
    const name = (props.studentUser.candidateName || props.studentUser.studentName || props.studentUser.name || '').toLowerCase();
    const email = (props.studentUser.email || '').toLowerCase();

    // Find any certificate issued to this student
    let matches = all.filter(c => {
      const cReg = (c.registrationNo || c.studentId || '').toLowerCase();
      const cName = (c.studentName || c.candidateName || '').toLowerCase();
      const cEmail = (c.email || '').toLowerCase();
      const cNo = (c.certNo || '').toLowerCase();
      return (regNo && cReg === regNo) || 
             (regNo && cNo.includes(regNo)) ||
             (email && cEmail === email) ||
             (name && cName && (cName.includes(name) || name.includes(cName)));
    });

    // If no custom certificate has been created by admin yet, generate the student's official enrolled program completion record
    if (matches.length === 0) {
      const defaultCertNo = `ITH-CERT-2026-${String(props.studentUser.registrationNo || '001').replace(/[^0-9]/g, '').slice(-3) || '101'}`;
      matches = [{
        id: defaultCertNo,
        certNo: defaultCertNo,
        certificateNumber: defaultCertNo,
        type: 'course',
        studentName: props.studentUser.candidateName || 'Student Candidate',
        candidateName: props.studentUser.candidateName || 'Student Candidate',
        course: props.studentUser.course || 'Full Stack MERN Stack & Cloud Engineering',
        courseName: props.studentUser.course || 'Full Stack MERN Stack & Cloud Engineering',
        duration: '6 Months',
        grade: 'Grade A+ (Distinction)',
        issueDate: props.studentUser.admissionDate || new Date().toLocaleDateString('en-GB'),
        authorizedSignatory: 'Er. Lakshman Singh Chauhan',
        status: 'Verified & Active',
        verificationUrl: `https://ithunt.vercel.app/api/certificates/verify/${defaultCertNo}`
      }];
    }

    studentCertificates.value = matches;

    // Generate real scannable QR codes for each certificate
    for (const cert of matches) {
      const cNo = cert.certNo || cert.id;
      const verifyUrl = cert.verificationUrl || `https://ithunt.vercel.app/api/certificates/verify/${cNo}`;
      try {
        certQrDataUrls.value[cNo] = await QRCode.toDataURL(verifyUrl, {
          errorCorrectionLevel: 'M',
          margin: 1,
          width: 256,
          color: { dark: '#0f172a', light: '#ffffff' }
        });
      } catch (qrErr) {
        console.warn('Failed to generate student cert QR:', qrErr);
      }
    }
  } catch (err) {
    console.warn('Failed to load student certificates:', err);
  } finally {
    loadingCerts.value = false;
  }
};

watch(() => props.studentUser, (newVal) => {
  if (newVal) {
    activeStudent.value = { ...activeStudent.value, ...newVal };
  }
  syncLatestStudentProfile();
  loadStudentCertificates();
}, { immediate: true, deep: true });

const handlePreviewStudentCert = (cert) => {
  selectedCertForPreview.value = cert;
  showCertPreviewModal.value = true;
};

const handleDownloadStudentCertPdf = async (cert) => {
  if (cert.type === 'experience') {
    await generateExperienceCertificatePdf(cert);
  } else {
    await generateCourseCertificatePdf(cert);
  }
};

const handleOpenVerifyUrl = (cert) => {
  const url = cert.verificationUrl || `https://ithunt.vercel.app/api/certificates/verify/${cert.certNo}`;
  window.open(url, '_blank');
};

const handleCopyVerifyUrl = async (cert) => {
  const url = cert.verificationUrl || `https://ithunt.vercel.app/api/certificates/verify/${cert.certNo}`;
  try {
    await navigator.clipboard.writeText(url);
    successMsg.value = `✓ Verification link for ${cert.certNo} copied to clipboard!`;
    setTimeout(() => { successMsg.value = ''; }, 3000);
  } catch (e) {
    console.warn(e);
  }
};

const handleSearchVerification = async () => {
  const query = verifySearchInput.value.trim();
  if (!query) return;
  verifyLoading.value = true;
  verifyError.value = '';
  verifyResult.value = null;

  try {
    const res = await API.verifyCertificate(query);
    if (res && res.valid && (res.data || res.certificate)) {
      verifyResult.value = res.data || res.certificate;
    } else {
      verifyError.value = `Certificate "${query}" was not found in the verified registry.`;
    }
  } catch (err) {
    verifyError.value = `Certificate "${query}" is not found or has been revoked.`;
  } finally {
    verifyLoading.value = false;
  }
};

// Scoreboard & Exam Results Data
const availableExams = ref(AVAILABLE_EXAMS);
const selectedExamId = ref('mern-arch');
const allExamResults = ref(ALL_STUDENT_EXAM_RESULTS);
const studentFilterQuery = ref('');

// Course Curriculum Modules
const courseModules = ref(COURSE_MODULES_DATA);

// Attendance Data
const attendanceData = ref(ATTENDANCE_SUMMARY);
const dailyAttendance = ref(DAILY_ATTENDANCE_LOG);

// Public Holidays Data
const publicHolidaysList = ref(PUBLIC_HOLIDAYS_2026);

// Calendar State (Current date: March 2026)
const calYear = ref(2026);
const calMonth = ref(2); // 0-indexed: 2 is March
const selectedDate = ref('2026-03-04'); // default on Holi

const monthNames = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

// Profile Edit Form
const editForm = reactive({
  candidateName: '',
  fatherName: '',
  motherName: '',
  dob: '',
  gender: 'Male',
  mobile: '',
  email: '',
  district: 'Prayagraj',
  address: '',
  course: ''
});

// Watch studentUser and populate editForm
watch(() => props.studentUser, (newVal) => {
  if (newVal) {
    Object.assign(editForm, {
      candidateName: newVal.candidateName || '',
      fatherName: newVal.fatherName || 'Mr. Rajendra Verma',
      motherName: newVal.motherName || 'Mrs. Shanti Verma',
      dob: newVal.dob || '2003-08-14',
      gender: newVal.gender || 'Male',
      mobile: newVal.mobile || '9876543210',
      email: newVal.email || 'student@ithunt.com',
      district: newVal.district || 'Prayagraj',
      address: newVal.address || 'Near Holagarh Block, Prayagraj, Uttar Pradesh - 212503',
      course: newVal.course || '3-Month MERN Stack Web Engineer'
    });
  }
}, { immediate: true });

// Check if a result row belongs to currently logged-in student
const isCurrentStudent = (result) => {
  if (!props.studentUser) return false;
  const userReg = (props.studentUser.registrationNo || '').toLowerCase();
  const resReg = (result.registrationNo || '').toLowerCase();
  const userName = (props.studentUser.candidateName || '').toLowerCase();
  const resName = (result.studentName || '').toLowerCase();
  return (userReg && userReg === resReg) || (userName && userName === resName);
};

// Logged-in Student's Scorecard in currently selected exam
const currentStudentResult = computed(() => {
  const match = allExamResults.value.find(r => isCurrentStudent(r));
  return match || allExamResults.value.find(r => r.registrationNo === 'ITH-2026-001') || allExamResults.value[2];
});

const currentExamTitle = computed(() => {
  const found = availableExams.value.find(e => e.id === selectedExamId.value);
  return found ? found.title : 'Full-Stack Architecture & API Mastery Exam';
});

// Filtered Scoreboard Table
const filteredScoreboard = computed(() => {
  const q = studentFilterQuery.value.toLowerCase().trim();
  if (!q) return allExamResults.value;
  return allExamResults.value.filter(s => 
    (s.studentName && s.studentName.toLowerCase().includes(q)) ||
    (s.registrationNo && s.registrationNo.toLowerCase().includes(q)) ||
    (s.course && s.course.toLowerCase().includes(q))
  );
});

// Upcoming Next Public Holiday
const nextUpcomingHoliday = computed(() => {
  const todayStr = '2026-03-01';
  return publicHolidaysList.value.find(h => h.date >= todayStr) || publicHolidaysList.value[0];
});

// Calendar Month Grid Calculation
const calendarDays = computed(() => {
  const year = calYear.value;
  const month = calMonth.value;

  const firstDayIndex = new Date(year, month, 1).getDay();
  const totalDaysInMonth = new Date(year, month + 1, 0).getDate();
  const prevMonthTotalDays = new Date(year, month, 0).getDate();

  const prefixDays = [];
  for (let i = firstDayIndex - 1; i >= 0; i--) {
    prefixDays.push(prevMonthTotalDays - i);
  }

  const monthDays = [];
  for (let d = 1; d <= totalDaysInMonth; d++) {
    const monthStr = String(month + 1).padStart(2, '0');
    const dayStr = String(d).padStart(2, '0');
    const dateString = `${year}-${monthStr}-${dayStr}`;

    const holidayMatch = publicHolidaysList.value.find(h => h.date === dateString);
    const dayOfWeek = new Date(year, month, d).getDay();

    monthDays.push({
      dayNumber: d,
      dateString,
      isSunday: dayOfWeek === 0,
      isToday: dateString === '2026-03-01',
      holiday: holidayMatch || null
    });
  }

  return { prefixDays, monthDays };
});

const selectedHoliday = computed(() => {
  return publicHolidaysList.value.find(h => h.date === selectedDate.value) || null;
});

const isDateSunday = (dateStr) => {
  if (!dateStr) return false;
  const parts = dateStr.split('-');
  return new Date(parseInt(parts[0]), parseInt(parts[1]) - 1, parseInt(parts[2])).getDay() === 0;
};

// Calendar Navigation
const prevMonth = () => {
  if (calMonth.value === 0) {
    calMonth.value = 11;
    calYear.value--;
  } else {
    calMonth.value--;
  }
};

const nextMonth = () => {
  if (calMonth.value === 11) {
    calMonth.value = 0;
    calYear.value++;
  } else {
    calMonth.value++;
  }
};

const setToday = () => {
  calYear.value = 2026;
  calMonth.value = 2; // March
  selectedDate.value = '2026-03-04';
};

const selectDate = (dayObj) => {
  selectedDate.value = dayObj.dateString;
};

const jumpToHoliday = (hol) => {
  const parts = hol.date.split('-');
  calYear.value = parseInt(parts[0]);
  calMonth.value = parseInt(parts[1]) - 1;
  selectedDate.value = hol.date;
};

// Date Format Helpers
const formatHolidayDate = (dateStr) => {
  if (!dateStr) return '';
  const parts = dateStr.split('-');
  const d = new Date(parseInt(parts[0]), parseInt(parts[1]) - 1, parseInt(parts[2]));
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
};

const formatInspectorDate = (dateStr) => {
  if (!dateStr) return 'Select a date';
  const parts = dateStr.split('-');
  const d = new Date(parseInt(parts[0]), parseInt(parts[1]) - 1, parseInt(parts[2]));
  return d.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
};

const formatShortDate = (dateStr) => {
  if (!dateStr) return '';
  const parts = dateStr.split('-');
  const d = new Date(parseInt(parts[0]), parseInt(parts[1]) - 1, parseInt(parts[2]));
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
};

const formatLogDate = (dateStr) => {
  if (!dateStr) return '';
  const parts = dateStr.split('-');
  const d = new Date(parseInt(parts[0]), parseInt(parts[1]) - 1, parseInt(parts[2]));
  return d.toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' });
};

// Profile Update Handler
const saveProfileUpdates = () => {
  successMsg.value = '';
  emit('update-student-profile', { ...editForm });
  successMsg.value = 'Your student profile information has been saved successfully!';
  setTimeout(() => { successMsg.value = ''; }, 4500);
};

// Print / Export Helpers
const printAttendanceSheet = () => {
  window.print();
};

// Password Change State
const passwordForm = reactive({
  oldPassword: '',
  newPassword: '',
  confirmPassword: ''
});
const showOldPass = ref(false);
const showNewPass = ref(false);
const showConfirmPass = ref(false);
const isChangingPass = ref(false);
const passwordError = ref('');
const passwordSuccess = ref('');

const handlePasswordChange = async () => {
  passwordError.value = '';
  passwordSuccess.value = '';

  const oldPass = passwordForm.oldPassword;
  const newPass = passwordForm.newPassword;
  const confPass = passwordForm.confirmPassword;

  if (!oldPass) {
    passwordError.value = 'Please enter your current password.';
    return;
  }
  if (!newPass || newPass.length < 12) {
    passwordError.value = 'New password must be at least 12 characters long.';
    return;
  }
  if (newPass !== confPass) {
    passwordError.value = 'New password and confirmation do not match.';
    return;
  }

  isChangingPass.value = true;
  try {
    const studentEmail = props.studentUser?.email || props.studentUser?.userId;
    const res = await changeStudentPassword(studentEmail, oldPass, newPass);

    if (res && res.success) {
      passwordSuccess.value = res.message || 'Password successfully updated! Use your new password for all future sign-ins.';
      passwordForm.oldPassword = '';
      passwordForm.newPassword = '';
      passwordForm.confirmPassword = '';
      setTimeout(() => { passwordSuccess.value = ''; }, 6000);
    } else {
      passwordError.value = res?.error || 'Failed to update password.';
    }
  } catch (err) {
    passwordError.value = err.message || 'Error changing password.';
  } finally {
    isChangingPass.value = false;
  }
};

// =========================================================================
// ONLINE EXAM SYSTEM STATE & LOGIC
// =========================================================================
const examList = ref(EXAM_QUESTION_BANKS);
const storedSubmissions = ref([]);

const refreshExamSubmissions = () => {
  storedSubmissions.value = getStoredExamSubmissions();
};

const onExamSubmittedGlobalEvent = () => {
  refreshExamSubmissions();
};

onMounted(() => {
  refreshExamSubmissions();
  window.addEventListener('ithunt_exam_submitted', onExamSubmittedGlobalEvent);
});

onUnmounted(() => {
  window.removeEventListener('ithunt_exam_submitted', onExamSubmittedGlobalEvent);
  if (examTimerInterval.value) {
    clearInterval(examTimerInterval.value);
  }
});

// Current student identifiers
const currentStudentRoll = computed(() => {
  return activeStudent.value?.registrationNo || props.studentUser?.registrationNo || 'ITH-2026-001';
});

const currentStudentName = computed(() => {
  return activeStudent.value?.candidateName || props.studentUser?.candidateName || 'Student';
});

// All submissions by this student
const studentSubmissions = computed(() => {
  const roll = currentStudentRoll.value.toLowerCase().trim();
  const email = (activeStudent.value?.email || props.studentUser?.email || '').toLowerCase().trim();
  return storedSubmissions.value.filter(s => {
    const sRoll = (s.studentRoll || s.studentId || '').toLowerCase().trim();
    const sEmail = (s.studentEmail || '').toLowerCase().trim();
    return (roll && sRoll === roll) || (email && sEmail === email);
  }).sort((a, b) => new Date(b.submittedAt) - new Date(a.submittedAt));
});

// Overview exam stats for KPI cards
const examStats = computed(() => {
  const totalAvailable = examList.value.length;
  const submissions = studentSubmissions.value;
  const completedExamIds = new Set(submissions.map(s => s.examId));
  const totalCompleted = completedExamIds.size;
  const passedCount = submissions.filter(s => s.passed).length;
  const avgScore = submissions.length > 0 
    ? Math.round(submissions.reduce((acc, s) => acc + s.percentage, 0) / submissions.length)
    : 0;

  return {
    totalAvailable,
    totalCompleted,
    passedCount,
    avgScore
  };
});

// Exam Player State
const activeExamModal = ref(false);
const activeExam = ref(null);
const currentQIndex = ref(0);
const selectedAnswers = ref({}); // { [questionId]: 'A' | 'B' | 'C' | 'D' }
const examSecondsRemaining = ref(0);
const examTimerInterval = ref(null);
const isSubmittingExam = ref(false);

// Exam Review Modal State
const showReviewModal = ref(false);
const selectedSubmissionForReview = ref(null);

const formatExamTimer = computed(() => {
  const mins = Math.floor(examSecondsRemaining.value / 60);
  const secs = examSecondsRemaining.value % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
});

const currentQuestion = computed(() => {
  if (!activeExam.value || !activeExam.value.questions) return null;
  return activeExam.value.questions[currentQIndex.value] || null;
});

const answeredCount = computed(() => {
  return Object.keys(selectedAnswers.value).filter(k => !!selectedAnswers.value[k]).length;
});

const getExamProgressForStudent = (examId) => {
  const attempts = studentSubmissions.value.filter(s => s.examId === examId);
  if (attempts.length === 0) return { status: 'Not Attempted', attempts: 0, bestScore: null, latest: null };
  const best = attempts.reduce((max, curr) => curr.percentage > (max?.percentage || 0) ? curr : max, attempts[0]);
  return {
    status: 'Completed',
    attempts: attempts.length,
    bestScore: best.percentage,
    passed: best.passed,
    latest: attempts[0]
  };
};

const startExam = (exam) => {
  activeExam.value = exam;
  currentQIndex.value = 0;
  selectedAnswers.value = {};
  examSecondsRemaining.value = exam.durationMinutes * 60;
  activeExamModal.value = true;

  if (examTimerInterval.value) clearInterval(examTimerInterval.value);
  examTimerInterval.value = setInterval(() => {
    if (examSecondsRemaining.value > 0) {
      examSecondsRemaining.value--;
    } else {
      clearInterval(examTimerInterval.value);
      alert('Time is up! Submitting exam automatically.');
      confirmAndSubmitExam(true);
    }
  }, 1000);
};

const selectAnswer = (questionId, optionKey) => {
  selectedAnswers.value[questionId] = optionKey;
};

const clearAnswer = (questionId) => {
  delete selectedAnswers.value[questionId];
};

const confirmAndSubmitExam = (force = false) => {
  if (!activeExam.value) return;

  const totalQuestions = activeExam.value.questions.length;
  const answered = answeredCount.value;

  if (!force && answered < totalQuestions) {
    const proceed = confirm(`You have answered ${answered} out of ${totalQuestions} questions. Are you sure you want to finish and submit now?`);
    if (!proceed) return;
  }

  isSubmittingExam.value = true;
  if (examTimerInterval.value) {
    clearInterval(examTimerInterval.value);
    examTimerInterval.value = null;
  }

  const studentInfo = {
    studentId: currentStudentRoll.value,
    studentName: currentStudentName.value,
    studentEmail: activeStudent.value?.email || props.studentUser?.email || '',
    studentRoll: currentStudentRoll.value,
    batch: activeStudent.value?.batchTiming || props.studentUser?.batchTiming || activeStudent.value?.course || 'MERN Stack Web Engineer'
  };

  const graded = gradeExam(activeExam.value, selectedAnswers.value, studentInfo);
  saveExamSubmission(graded);
  refreshExamSubmissions();

  isSubmittingExam.value = false;
  activeExamModal.value = false;
  activeExam.value = null;

  // Immediately display the results and answer options review
  selectedSubmissionForReview.value = graded;
  showReviewModal.value = true;
};

const closeExamModal = () => {
  if (confirm('Are you sure you want to exit the exam? Your progress will be discarded.')) {
    if (examTimerInterval.value) {
      clearInterval(examTimerInterval.value);
      examTimerInterval.value = null;
    }
    activeExamModal.value = false;
    activeExam.value = null;
  }
};

const openSubmissionReview = (submission) => {
  selectedSubmissionForReview.value = submission;
  showReviewModal.value = true;
};

const handleLogout = () => {
  emit('student-logout');
};
</script>

<style scoped>
.student-portal-root {
  position: relative;
  z-index: 1;
}

.form-grid-3 {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: 1.25rem;
}

.password-input-wrap {
  position: relative;
  display: flex;
  align-items: center;
}

.password-input-wrap input {
  padding-right: 2.75rem;
}

.eye-toggle-btn {
  position: absolute;
  right: 0.75rem;
  background: transparent;
  border: none;
  cursor: pointer;
  font-size: 1rem;
  padding: 0.25rem;
}

.student-dashboard-wrap {
  width: 100%;
  max-width: 1180px;
  margin: 0 auto;
}

/* 1. Welcome Banner */
.student-welcome-banner {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 1.5rem;
  background: var(--bg-card-glass);
  border: 1px solid var(--border-cyber-glow);
  backdrop-filter: blur(20px);
  -webkit-backdrop-filter: blur(20px);
  border-radius: var(--radius-xl);
  padding: 1.75rem 2rem;
  margin-bottom: 2rem;
  box-shadow: 0 20px 45px -10px rgba(0, 0, 0, 0.5), 0 0 25px rgba(249, 115, 22, 0.12);
}

.student-welcome-main {
  display: flex;
  align-items: center;
  gap: 1.25rem;
  flex-wrap: wrap;
}

.student-avatar-badge {
  position: relative;
  width: 68px;
  height: 68px;
  border-radius: 50%;
  background: linear-gradient(135deg, rgba(249, 115, 22, 0.25), rgba(250, 204, 21, 0.15));
  border: 2px solid var(--color-ai-orange);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 2.2rem;
  box-shadow: 0 0 20px rgba(249, 115, 22, 0.3);
}

.online-indicator {
  position: absolute;
  bottom: 2px;
  right: 2px;
  width: 14px;
  height: 14px;
  border-radius: 50%;
  background: #10b981;
  border: 2px solid var(--bg-dark);
}

.student-welcome-badge {
  display: inline-flex;
  align-items: center;
  gap: 0.6rem;
  font-size: 0.76rem;
  font-weight: 800;
  color: var(--color-ai-orange);
  font-family: var(--font-mono);
  margin-bottom: 0.35rem;
}

.reg-pill {
  background: rgba(249, 115, 22, 0.15);
  border: 1px solid rgba(249, 115, 22, 0.35);
  padding: 0.15rem 0.6rem;
  border-radius: var(--radius-full);
  color: var(--color-ai-yellow);
}

.student-welcome-name {
  font-family: var(--font-heading);
  font-size: 1.85rem;
  font-weight: 800;
  line-height: 1.2;
  margin-bottom: 0.35rem;
}

.student-welcome-meta {
  display: flex;
  align-items: center;
  gap: 0.6rem;
  font-size: 0.86rem;
  color: var(--text-muted);
  flex-wrap: wrap;
}

.meta-dot {
  color: var(--text-dim);
}

.student-banner-actions {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  flex-wrap: wrap;
}

.id-card-btn {
  font-size: 0.85rem;
  padding: 0.55rem 1.15rem;
}

.student-logout-btn {
  font-size: 0.85rem;
  padding: 0.55rem 1.15rem;
  border-color: rgba(239, 68, 68, 0.35);
  color: #fca5a5;
}

.student-logout-btn:hover {
  background: rgba(239, 68, 68, 0.15);
  color: #ef4444;
}

/* 2. Dashboard Navigation Bar */
.dashboard-tab-nav {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  background: var(--bg-card-glass);
  border: 1px solid var(--border-cyber);
  backdrop-filter: blur(16px);
  padding: 0.45rem;
  border-radius: var(--radius-lg);
  margin-bottom: 2rem;
  overflow-x: auto;
  scrollbar-width: thin;
}

.dash-nav-btn {
  display: flex;
  align-items: center;
  gap: 0.55rem;
  padding: 0.65rem 1.15rem;
  border-radius: var(--radius-md);
  border: 1px solid transparent;
  background: transparent;
  color: var(--text-muted);
  font-size: 0.88rem;
  font-weight: 700;
  cursor: pointer;
  white-space: nowrap;
  transition: all 0.2s ease;
}

.dash-nav-btn:hover {
  color: var(--text-main);
  background: rgba(255, 255, 255, 0.05);
}

.dash-nav-btn.active {
  background: linear-gradient(135deg, rgba(249, 115, 22, 0.18), rgba(250, 204, 21, 0.1));
  border-color: rgba(249, 115, 22, 0.4);
  color: var(--color-ai-yellow);
  box-shadow: 0 4px 15px rgba(249, 115, 22, 0.15);
}

.dash-tab-badge {
  background: rgba(249, 115, 22, 0.2);
  color: var(--color-ai-orange);
  font-size: 0.7rem;
  padding: 0.1rem 0.45rem;
  border-radius: var(--radius-full);
}

/* Common Panel Styling */
.dash-panel {
  background: var(--bg-card-glass);
  border: 1px solid var(--border-cyber);
  backdrop-filter: blur(16px);
  border-radius: var(--radius-xl);
  padding: 2rem;
  box-shadow: 0 15px 35px -10px rgba(0, 0, 0, 0.4);
}

.panel-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 1.75rem;
  flex-wrap: wrap;
  gap: 1rem;
}

.panel-title {
  font-family: var(--font-heading);
  font-size: 1.25rem;
  font-weight: 800;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin-bottom: 0.25rem;
}

.panel-subtitle {
  font-size: 0.86rem;
  color: var(--text-muted);
}

.panel-link-btn {
  background: transparent;
  border: none;
  color: var(--color-ai-cyan);
  font-weight: 700;
  font-size: 0.85rem;
  cursor: pointer;
  transition: all 0.2s;
}

.panel-link-btn:hover {
  color: var(--color-ai-yellow);
  text-decoration: underline;
}

/* KPI Cards */
.overview-kpi-grid,
.attendance-kpi-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: 1.25rem;
  margin-bottom: 2rem;
}

.kpi-card {
  background: var(--bg-card-glass);
  border: 1px solid var(--border-cyber);
  border-radius: var(--radius-lg);
  padding: 1.35rem 1.5rem;
  display: flex;
  align-items: center;
  gap: 1.1rem;
  cursor: pointer;
  transition: all 0.25s ease;
}

.kpi-card:hover {
  transform: translateY(-3px);
  border-color: rgba(249, 115, 22, 0.45);
  box-shadow: 0 12px 25px -8px rgba(0, 0, 0, 0.6), 0 0 20px rgba(249, 115, 22, 0.15);
}

.kpi-icon-wrap {
  width: 52px;
  height: 52px;
  border-radius: var(--radius-md);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.6rem;
  flex-shrink: 0;
}

.kpi-label {
  font-size: 0.78rem;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  color: var(--text-muted);
  font-weight: 700;
  margin-bottom: 0.25rem;
}

.kpi-val {
  font-family: var(--font-heading);
  font-size: 1.35rem;
  font-weight: 800;
  line-height: 1.2;
  margin-bottom: 0.25rem;
}

.badge-rank {
  font-size: 0.8rem;
  padding: 0.15rem 0.55rem;
  background: rgba(250, 204, 21, 0.15);
  border: 1px solid rgba(250, 204, 21, 0.35);
  border-radius: var(--radius-full);
  color: var(--color-ai-yellow);
  font-family: var(--font-mono);
}

.kpi-sub {
  font-size: 0.8rem;
  font-weight: 600;
}

/* Dual Grid */
.overview-dual-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1.75rem;
}

@media (max-width: 900px) {
  .overview-dual-grid {
    grid-template-columns: 1fr;
  }
}

.module-highlight-card {
  background: rgba(0, 0, 0, 0.25);
  border: 1px solid var(--border-cyber);
  border-radius: var(--radius-lg);
  padding: 1.5rem;
  margin-bottom: 1.25rem;
}

.module-badge-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 0.65rem;
}

.week-pill {
  font-size: 0.76rem;
  font-family: var(--font-mono);
  color: var(--text-muted);
}

.module-title {
  font-size: 1.1rem;
  font-weight: 800;
  margin-bottom: 0.5rem;
}

.module-desc {
  font-size: 0.85rem;
  color: var(--text-muted);
  line-height: 1.55;
  margin-bottom: 1.25rem;
}

.progress-bar-wrap {
  margin-top: 0.75rem;
}

.progress-label-row {
  display: flex;
  justify-content: space-between;
  font-size: 0.8rem;
  color: var(--text-muted);
  margin-bottom: 0.35rem;
}

.progress-track {
  width: 100%;
  height: 8px;
  background: rgba(255, 255, 255, 0.08);
  border-radius: var(--radius-full);
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  background: linear-gradient(90deg, var(--color-ai-orange), var(--color-ai-yellow));
  border-radius: var(--radius-full);
  transition: width 0.5s ease;
}

.schedule-card {
  background: rgba(249, 115, 22, 0.07);
  border: 1px dashed rgba(249, 115, 22, 0.35);
  border-radius: var(--radius-lg);
  padding: 1.25rem;
  font-size: 0.86rem;
  line-height: 1.6;
}

.schedule-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 0.5rem;
}

.badge-today {
  font-size: 0.74rem;
  font-weight: 800;
  font-family: var(--font-mono);
  color: var(--color-ai-orange);
}

.schedule-time {
  font-weight: 700;
  color: var(--color-ai-yellow);
}

/* Mini Scoreboard */
.mini-scoreboard-list {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  margin-bottom: 1.25rem;
}

.mini-score-item {
  display: flex;
  align-items: center;
  gap: 0.9rem;
  padding: 0.75rem 1rem;
  background: rgba(0, 0, 0, 0.25);
  border: 1px solid var(--border-cyber);
  border-radius: var(--radius-md);
  transition: all 0.2s;
}

.mini-score-item.is-current-user {
  background: rgba(249, 115, 22, 0.12);
  border-color: var(--color-ai-orange);
}

.mini-rank-pill {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.08);
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 800;
  font-size: 0.82rem;
  font-family: var(--font-mono);
  flex-shrink: 0;
}

.mini-student-info {
  flex: 1;
}

.mini-student-name {
  font-size: 0.88rem;
  font-weight: 700;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.you-badge {
  font-size: 0.68rem;
  font-weight: 900;
  padding: 0.1rem 0.4rem;
  background: linear-gradient(135deg, var(--color-ai-orange), #ea580c);
  color: #fff;
  border-radius: var(--radius-full);
}

.mini-student-course {
  font-size: 0.76rem;
  color: var(--text-dim);
}

.mini-score-right {
  text-align: right;
}

.mini-score-val {
  font-size: 0.92rem;
  font-weight: 800;
  font-family: var(--font-mono);
  color: #10b981;
}

.mini-score-grade {
  font-size: 0.74rem;
  color: var(--text-muted);
}

.quick-holiday-widget {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 1rem 1.25rem;
  background: rgba(6, 182, 212, 0.08);
  border: 1px solid rgba(6, 182, 212, 0.3);
  border-radius: var(--radius-lg);
  cursor: pointer;
  transition: all 0.25s;
}

.quick-holiday-widget:hover {
  background: rgba(6, 182, 212, 0.15);
  border-color: var(--color-ai-cyan);
}

.quick-holiday-icon {
  font-size: 1.75rem;
  flex-shrink: 0;
}

.quick-holiday-title {
  font-size: 0.9rem;
  font-weight: 700;
  color: var(--color-ai-cyan);
  margin-bottom: 0.2rem;
}

.quick-holiday-desc {
  font-size: 0.8rem;
  color: var(--text-muted);
}

.quick-holiday-arrow {
  font-size: 1.25rem;
  color: var(--color-ai-cyan);
  font-weight: 800;
}

/* Profile Form */
.profile-snapshot-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1rem;
  background: rgba(0, 0, 0, 0.25);
  border: 1px solid var(--border-cyber);
  border-radius: var(--radius-lg);
  padding: 1.25rem 1.5rem;
  margin-bottom: 2rem;
}

.snap-lbl {
  font-size: 0.75rem;
  text-transform: uppercase;
  color: var(--text-muted);
  margin-bottom: 0.25rem;
}

.snap-val {
  font-size: 0.95rem;
  font-weight: 700;
}

.student-edit-form {
  margin-top: 1rem;
}

.form-grid-2 {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1.25rem;
}

@media (max-width: 768px) {
  .form-grid-2 {
    grid-template-columns: 1fr;
  }
}

.form-footer-actions {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 1rem;
  margin-top: 2rem;
  padding-top: 1.5rem;
  border-top: 1px solid var(--border-cyber);
}

.success-alert-pill {
  color: #10b981;
  font-weight: 700;
  font-size: 0.9rem;
}

.save-btn {
  padding: 0.85rem 2rem;
  font-size: 0.95rem;
}

/* Course Master Card */
.course-master-card {
  background: rgba(0, 0, 0, 0.3);
  border: 1px solid var(--border-cyber-glow);
  border-radius: var(--radius-lg);
  padding: 2rem;
}

.course-master-top {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 1.5rem;
  margin-bottom: 1.5rem;
  flex-wrap: wrap;
}

.program-tag {
  font-size: 0.74rem;
  font-weight: 800;
  font-family: var(--font-mono);
  color: var(--color-ai-orange);
  letter-spacing: 0.5px;
}

.course-name {
  font-family: var(--font-heading);
  font-size: 1.6rem;
  font-weight: 800;
  margin: 0.3rem 0 0.5rem;
}

.course-mentor-text {
  font-size: 0.88rem;
  color: var(--text-muted);
}

.course-completion-circle {
  width: 90px;
  height: 90px;
  border-radius: 50%;
  border: 4px solid var(--color-ai-orange);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  background: rgba(249, 115, 22, 0.1);
  box-shadow: 0 0 20px rgba(249, 115, 22, 0.25);
  flex-shrink: 0;
}

.circle-val {
  font-family: var(--font-heading);
  font-size: 1.4rem;
  font-weight: 800;
  line-height: 1;
}

.circle-lbl {
  font-size: 0.7rem;
  color: var(--text-muted);
}

.course-meta-pills {
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;
  margin-bottom: 1.75rem;
}

.meta-pill {
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  padding: 0.4rem 0.85rem;
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid var(--border-cyber);
  border-radius: var(--radius-full);
  font-size: 0.82rem;
}

.fee-ledger-box {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
  gap: 1.25rem;
  background: rgba(15, 23, 42, 0.6);
  border: 1px solid var(--border-cyber);
  border-radius: var(--radius-md);
  padding: 1.25rem;
}

.fee-lbl {
  font-size: 0.75rem;
  color: var(--text-muted);
  margin-bottom: 0.2rem;
}

.fee-val {
  font-size: 1.25rem;
  font-weight: 800;
  font-family: var(--font-mono);
}

.fee-badge-paid {
  display: inline-block;
  padding: 0.25rem 0.75rem;
  background: rgba(16, 185, 129, 0.2);
  border: 1px solid #10b981;
  color: #10b981;
  border-radius: var(--radius-full);
  font-size: 0.8rem;
  font-weight: 800;
}

/* Modules Accordion */
.modules-accordion {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.module-card-item {
  background: rgba(0, 0, 0, 0.25);
  border: 1px solid var(--border-cyber);
  border-radius: var(--radius-lg);
  padding: 1.25rem 1.5rem;
  transition: all 0.2s;
}

.module-card-item.mod-in-progress {
  border-color: var(--color-ai-orange);
  background: rgba(249, 115, 22, 0.06);
}

.mod-header-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 1rem;
  margin-bottom: 1rem;
}

.mod-title-col {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.mod-status-indicator {
  width: 34px;
  height: 34px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.06);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.1rem;
  flex-shrink: 0;
}

.mod-title {
  font-size: 1.05rem;
  font-weight: 800;
  margin-bottom: 0.2rem;
}

.mod-duration {
  font-size: 0.8rem;
  color: var(--text-muted);
}

.topic-tag-list {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  margin-top: 0.5rem;
}

.topic-tag {
  background: rgba(255, 255, 255, 0.04);
  border: 1px solid var(--border-cyber);
  padding: 0.3rem 0.75rem;
  border-radius: var(--radius-full);
  font-size: 0.78rem;
  color: var(--text-muted);
}

/* CALENDAR STYLING */
.calendar-layout-grid {
  display: grid;
  grid-template-columns: 1.6fr 1fr;
  gap: 1.75rem;
}

@media (max-width: 960px) {
  .calendar-layout-grid {
    grid-template-columns: 1fr;
  }
}

.cal-controls {
  display: flex;
  align-items: center;
  gap: 0.6rem;
}

.cal-nav-btn {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.08);
  border: 1px solid var(--border-cyber);
  color: var(--text-main);
  font-size: 1.3rem;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s;
}

.cal-nav-btn:hover {
  background: var(--color-ai-orange);
  color: #fff;
}

.current-month-display {
  font-family: var(--font-heading);
  font-size: 1.1rem;
  font-weight: 800;
  min-width: 140px;
  text-align: center;
}

.cal-today-btn {
  padding: 0.35rem 0.85rem;
  border-radius: var(--radius-full);
  background: rgba(249, 115, 22, 0.15);
  border: 1px solid rgba(249, 115, 22, 0.4);
  color: var(--color-ai-yellow);
  font-size: 0.8rem;
  font-weight: 700;
  cursor: pointer;
}

.cal-matrix-card {
  background: rgba(0, 0, 0, 0.3);
  border: 1px solid var(--border-cyber);
  border-radius: var(--radius-lg);
  padding: 1.25rem;
}

.cal-weekdays-row {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  gap: 0.4rem;
  text-align: center;
  font-size: 0.8rem;
  font-weight: 800;
  color: var(--text-muted);
  margin-bottom: 0.6rem;
  padding-bottom: 0.4rem;
  border-bottom: 1px solid var(--border-cyber);
}

.weekday-cell.weekend-head {
  color: #ef4444;
}

.cal-days-grid {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  gap: 0.4rem;
}

.cal-day-cell {
  min-height: 84px;
  background: rgba(255, 255, 255, 0.02);
  border: 1px solid var(--border-cyber);
  border-radius: var(--radius-md);
  padding: 0.4rem;
  cursor: pointer;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  transition: all 0.2s;
}

.cal-day-cell:hover {
  background: rgba(255, 255, 255, 0.08);
  border-color: var(--color-ai-cyan);
}

.cal-day-cell.cal-day-muted {
  opacity: 0.3;
  pointer-events: none;
}

.cal-day-cell.is-holiday {
  background: rgba(249, 115, 22, 0.12);
  border-color: rgba(249, 115, 22, 0.6);
  box-shadow: 0 0 10px rgba(249, 115, 22, 0.15);
}

.cal-day-cell.is-sunday {
  background: rgba(239, 68, 68, 0.04);
}

.cal-day-cell.is-selected {
  outline: 2px solid var(--color-ai-yellow);
  box-shadow: 0 0 15px rgba(250, 204, 21, 0.3);
}

.day-num-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.day-num {
  font-size: 0.85rem;
  font-weight: 700;
}

.today-marker {
  font-size: 0.62rem;
  font-weight: 900;
  padding: 0.05rem 0.3rem;
  background: var(--color-ai-cyan);
  color: #000;
  border-radius: var(--radius-full);
}

.cal-holiday-chip {
  padding: 0.2rem 0.35rem;
  border-radius: var(--radius-sm);
  border: 1px solid;
  font-size: 0.68rem;
  font-weight: 800;
  line-height: 1.15;
  margin-top: 0.25rem;
  overflow: hidden;
  text-overflow: ellipsis;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
}

.weekend-tag {
  font-size: 0.65rem;
  color: #ef4444;
  font-weight: 700;
}

.cal-legend-bar {
  display: flex;
  flex-wrap: wrap;
  gap: 1rem;
  margin-top: 1.25rem;
  padding-top: 0.85rem;
  border-top: 1px solid var(--border-cyber);
  font-size: 0.78rem;
  color: var(--text-muted);
}

.legend-item {
  display: flex;
  align-items: center;
  gap: 0.4rem;
}

.legend-dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
}

/* Inspector Card */
.cal-inspector-card {
  background: rgba(0, 0, 0, 0.3);
  border: 1px solid var(--border-cyber);
  border-radius: var(--radius-lg);
  padding: 1.5rem;
}

.inspector-tag {
  font-size: 0.72rem;
  font-weight: 800;
  font-family: var(--font-mono);
  color: var(--color-ai-cyan);
}

.inspector-date {
  font-family: var(--font-heading);
  font-size: 1.2rem;
  font-weight: 800;
  margin: 0.3rem 0 1.25rem;
}

.holiday-detail-box {
  background: rgba(249, 115, 22, 0.08);
  border: 1px solid;
  border-radius: var(--radius-md);
  padding: 1.25rem;
  margin-bottom: 1.5rem;
}

.holiday-type-pill {
  display: inline-block;
  padding: 0.2rem 0.65rem;
  border-radius: var(--radius-full);
  font-size: 0.74rem;
  font-weight: 800;
  margin-bottom: 0.65rem;
}

.holiday-detail-name {
  font-size: 1.25rem;
  font-weight: 800;
  margin-bottom: 0.5rem;
}

.holiday-detail-desc {
  font-size: 0.85rem;
  color: var(--text-muted);
  line-height: 1.55;
  margin-bottom: 0.85rem;
}

.holiday-detail-notice {
  font-size: 0.82rem;
  padding: 0.5rem 0.75rem;
  background: rgba(0, 0, 0, 0.3);
  border-radius: var(--radius-sm);
  color: var(--color-ai-yellow);
}

.regular-day-box {
  background: rgba(255, 255, 255, 0.03);
  border: 1px solid var(--border-cyber);
  border-radius: var(--radius-md);
  padding: 1.25rem;
  margin-bottom: 1.5rem;
}

.regular-day-title {
  font-size: 1.15rem;
  font-weight: 800;
  margin-bottom: 0.4rem;
}

.regular-day-desc {
  font-size: 0.84rem;
  color: var(--text-muted);
  line-height: 1.5;
}

.upcoming-head {
  font-size: 0.95rem;
  font-weight: 800;
  margin-bottom: 0.85rem;
}

.upcoming-list {
  display: flex;
  flex-direction: column;
  gap: 0.6rem;
}

.upcoming-item {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.6rem 0.75rem;
  background: rgba(255, 255, 255, 0.03);
  border: 1px solid var(--border-cyber);
  border-radius: var(--radius-md);
  cursor: pointer;
  transition: all 0.2s;
}

.upcoming-item:hover {
  background: rgba(255, 255, 255, 0.08);
  border-color: var(--color-ai-orange);
}

.upcoming-date-badge {
  font-family: var(--font-mono);
  font-size: 0.8rem;
  font-weight: 800;
  min-width: 55px;
}

.upcoming-name {
  font-size: 0.85rem;
  font-weight: 700;
}

.upcoming-type {
  font-size: 0.72rem;
  color: var(--text-dim);
}

/* SCOREBOARD STYLING */
.scoreboard-header-wrap {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 1.25rem;
}

.exam-selector-wrap {
  display: flex;
  align-items: center;
  gap: 0.65rem;
}

.exam-sel-lbl {
  font-size: 0.82rem;
  color: var(--text-muted);
  font-weight: 700;
}

.exam-select {
  min-width: 280px;
  font-size: 0.85rem;
  padding: 0.5rem 1rem;
}

.personal-scorecard-card {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 1.5rem;
  background: linear-gradient(135deg, rgba(249, 115, 22, 0.15), rgba(250, 204, 21, 0.08));
  border: 1px solid var(--border-cyber-glow);
  border-radius: var(--radius-lg);
  padding: 1.75rem 2rem;
  margin-bottom: 2rem;
  box-shadow: 0 10px 30px -5px rgba(249, 115, 22, 0.15);
}

.score-badge {
  font-size: 0.72rem;
  font-weight: 800;
  font-family: var(--font-mono);
  color: var(--color-ai-orange);
  letter-spacing: 0.5px;
}

.personal-score-name {
  font-family: var(--font-heading);
  font-size: 1.5rem;
  font-weight: 800;
  margin: 0.25rem 0 0.4rem;
  display: flex;
  align-items: center;
  gap: 0.65rem;
}

.you-pill {
  font-size: 0.7rem;
  font-weight: 800;
  background: #10b981;
  color: #fff;
  padding: 0.15rem 0.55rem;
  border-radius: var(--radius-full);
}

.personal-score-meta {
  font-size: 0.85rem;
  color: var(--text-muted);
}

.personal-score-stats {
  display: flex;
  align-items: center;
  gap: 1.5rem;
  flex-wrap: wrap;
}

.score-stat-box {
  text-align: center;
  background: rgba(0, 0, 0, 0.25);
  border: 1px solid var(--border-cyber);
  border-radius: var(--radius-md);
  padding: 0.85rem 1.25rem;
  min-width: 90px;
}

.stat-lbl {
  font-size: 0.72rem;
  text-transform: uppercase;
  color: var(--text-muted);
  font-weight: 700;
  margin-bottom: 0.2rem;
}

.stat-val {
  font-family: var(--font-heading);
  font-size: 1.35rem;
  font-weight: 800;
}

.rank-val {
  font-size: 1.6rem;
}

.max-denom {
  font-size: 0.8rem;
  color: var(--text-muted);
}

.scoreboard-filter-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 1rem;
  margin-bottom: 1.25rem;
}

.search-input-wrap {
  position: relative;
  width: 320px;
  max-width: 100%;
}

.search-icon {
  position: absolute;
  left: 0.9rem;
  top: 50%;
  transform: translateY(-50%);
  font-size: 0.9rem;
}

.scoreboard-search {
  padding-left: 2.4rem;
  font-size: 0.85rem;
}

.score-count-badge {
  font-size: 0.82rem;
  color: var(--text-muted);
  font-weight: 600;
}

/* Scoreboard Table */
.scoreboard-table,
.attendance-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 0.88rem;
}

.scoreboard-table th,
.attendance-table th {
  padding: 0.9rem 1rem;
  background: rgba(0, 0, 0, 0.35);
  color: var(--text-muted);
  font-weight: 700;
  font-size: 0.78rem;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  border-bottom: 1px solid var(--border-cyber);
}

.scoreboard-table td,
.attendance-table td {
  padding: 1rem;
  border-bottom: 1px solid rgba(255, 255, 255, 0.05);
  vertical-align: middle;
}

.scoreboard-table tr.highlight-current-student {
  background: rgba(249, 115, 22, 0.12) !important;
  border-left: 3px solid var(--color-ai-orange);
}

.rank-badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 36px;
  height: 28px;
  padding: 0 0.5rem;
  border-radius: var(--radius-full);
  font-weight: 800;
  font-family: var(--font-mono);
  font-size: 0.85rem;
  background: rgba(255, 255, 255, 0.06);
}

.rank-badge.rank-1 {
  background: linear-gradient(135deg, rgba(250, 204, 21, 0.3), rgba(234, 179, 8, 0.15));
  border: 1px solid var(--color-ai-yellow);
  color: var(--color-ai-yellow);
}

.rank-badge.rank-2 {
  background: rgba(203, 213, 225, 0.2);
  border: 1px solid #cbd5e1;
  color: #f8fafc;
}

.rank-badge.rank-3 {
  background: rgba(249, 115, 22, 0.2);
  border: 1px solid var(--color-ai-orange);
  color: var(--color-ai-orange);
}

.table-student-name {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.92rem;
}

.table-reg-no {
  font-size: 0.76rem;
  color: var(--text-dim);
  font-family: var(--font-mono);
  margin-top: 0.15rem;
}

.table-course-pill {
  font-size: 0.78rem;
  background: rgba(255, 255, 255, 0.04);
  padding: 0.25rem 0.65rem;
  border-radius: var(--radius-full);
  border: 1px solid var(--border-cyber);
}

.grade-pill {
  padding: 0.2rem 0.65rem;
  border-radius: var(--radius-full);
  font-size: 0.76rem;
  font-weight: 800;
  font-family: var(--font-mono);
}

.grade-O,
.grade-A {
  background: rgba(16, 185, 129, 0.15);
  color: #10b981;
  border: 1px solid rgba(16, 185, 129, 0.4);
}

.grade-B {
  background: rgba(250, 204, 21, 0.15);
  color: var(--color-ai-yellow);
  border: 1px solid rgba(250, 204, 21, 0.4);
}

.distinction-tag {
  font-size: 0.78rem;
  font-weight: 700;
  color: var(--color-ai-orange);
}

/* ATTENDANCE PUNCH MATRIX */
.punch-legend {
  display: flex;
  flex-wrap: wrap;
  gap: 0.85rem;
  font-size: 0.78rem;
  color: var(--text-muted);
}

.p-leg {
  display: flex;
  align-items: center;
  gap: 0.4rem;
}

.leg-box {
  width: 14px;
  height: 14px;
  border-radius: 3px;
}

.leg-p { background: #10b981; }
.leg-a { background: #ef4444; }
.leg-l { background: #eab308; }
.leg-h { background: #f97316; }
.leg-off { background: #64748b; }

.punch-matrix-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(62px, 1fr));
  gap: 0.6rem;
}

.punch-tile {
  background: rgba(0, 0, 0, 0.25);
  border: 1px solid var(--border-cyber);
  border-radius: var(--radius-md);
  padding: 0.5rem 0.4rem;
  text-align: center;
  transition: all 0.2s;
  cursor: default;
}

.punch-tile.punch-present {
  border-color: rgba(16, 185, 129, 0.5);
  background: rgba(16, 185, 129, 0.12);
}

.punch-tile.punch-absent {
  border-color: rgba(239, 68, 68, 0.5);
  background: rgba(239, 68, 68, 0.15);
}

.punch-tile.punch-leave {
  border-color: rgba(234, 179, 8, 0.5);
  background: rgba(234, 179, 8, 0.12);
}

.punch-tile.punch-holiday {
  border-color: rgba(249, 115, 22, 0.5);
  background: rgba(249, 115, 22, 0.15);
}

.punch-tile.punch-off {
  opacity: 0.5;
}

.punch-date-num {
  font-size: 0.82rem;
  font-weight: 700;
  margin-bottom: 0.15rem;
}

.punch-status-code {
  font-size: 0.85rem;
  font-weight: 900;
  font-family: var(--font-mono);
}

.punch-present .punch-status-code { color: #10b981; }
.punch-absent .punch-status-code { color: #ef4444; }
.punch-leave .punch-status-code { color: #eab308; }
.punch-holiday .punch-status-code { color: #f97316; }
.punch-off .punch-status-code { color: #64748b; }

.punch-badge {
  display: inline-block;
  padding: 0.2rem 0.65rem;
  border-radius: var(--radius-full);
  font-size: 0.76rem;
  font-weight: 800;
}

.p-badge-present {
  background: rgba(16, 185, 129, 0.15);
  color: #10b981;
  border: 1px solid rgba(16, 185, 129, 0.4);
}

.p-badge-absent {
  background: rgba(239, 68, 68, 0.15);
  color: #ef4444;
  border: 1px solid rgba(239, 68, 68, 0.4);
}

.p-badge-leave {
  background: rgba(234, 179, 8, 0.15);
  color: #eab308;
  border: 1px solid rgba(234, 179, 8, 0.4);
}

.p-badge-holiday {
  background: rgba(249, 115, 22, 0.15);
  color: var(--color-ai-orange);
  border: 1px solid rgba(249, 115, 22, 0.4);
}

.p-badge-off {
  background: rgba(100, 116, 139, 0.15);
  color: #94a3b8;
}

/* Status Pills */
.status-pill {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  padding: 0.25rem 0.75rem;
  border-radius: var(--radius-full);
  font-size: 0.76rem;
  font-weight: 800;
}

.status-active,
.status-done {
  background: rgba(16, 185, 129, 0.15);
  color: #10b981;
  border: 1px solid rgba(16, 185, 129, 0.4);
}

.status-ongoing {
  background: rgba(249, 115, 22, 0.15);
  color: var(--color-ai-orange);
  border: 1px solid rgba(249, 115, 22, 0.4);
}

.status-pending {
  background: rgba(255, 255, 255, 0.05);
  color: var(--text-muted);
  border: 1px solid var(--border-cyber);
}

/* ID CARD MODAL */
.modal-backdrop {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.75);
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
  z-index: 9999;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 1.5rem;
}

.id-card-modal {
  width: 100%;
  max-width: 440px;
}

.id-card-wrap {
  background: linear-gradient(135deg, #0f172a, #1e293b);
  border: 2px solid var(--color-ai-orange);
  border-radius: 16px;
  overflow: hidden;
  box-shadow: 0 25px 60px -10px rgba(0, 0, 0, 0.9), 0 0 35px rgba(249, 115, 22, 0.35);
  color: #fff;
}

.id-card-top {
  background: linear-gradient(90deg, #f97316, #ea580c);
  padding: 1rem 1.25rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.id-brand-logo {
  font-family: var(--font-heading);
  font-size: 1.3rem;
  font-weight: 900;
  letter-spacing: 0.5px;
}

.id-brand-sub {
  font-size: 0.65rem;
  letter-spacing: 1px;
  display: block;
  opacity: 0.9;
}

.id-badge-chip {
  background: rgba(0, 0, 0, 0.3);
  padding: 0.2rem 0.6rem;
  border-radius: var(--radius-full);
  font-size: 0.72rem;
  font-weight: 800;
  font-family: var(--font-mono);
}

.id-card-body {
  display: flex;
  gap: 1.25rem;
  padding: 1.5rem;
}

.id-photo-box {
  width: 80px;
  height: 95px;
  background: rgba(255, 255, 255, 0.08);
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 2.75rem;
}

.id-status-pill {
  margin-top: 0.4rem;
  font-size: 0.65rem;
  font-weight: 800;
  background: #10b981;
  color: #000;
  text-align: center;
  border-radius: 4px;
  padding: 0.1rem 0;
}

.id-student-name {
  font-size: 1.15rem;
  font-weight: 800;
  margin-bottom: 0.4rem;
}

.id-reg-line,
.id-course-line,
.id-detail-row {
  font-size: 0.76rem;
  color: #cbd5e1;
  margin-bottom: 0.3rem;
}

.id-reg-line strong {
  color: var(--color-ai-yellow);
}

.id-card-barcode-footer {
  background: #020617;
  padding: 0.75rem 1.25rem;
  text-align: center;
  border-top: 1px solid rgba(255, 255, 255, 0.1);
}

.barcode-strip {
  font-family: var(--font-mono);
  font-size: 1.25rem;
  letter-spacing: 2px;
  opacity: 0.75;
}

.barcode-no {
  font-size: 0.68rem;
  color: #94a3b8;
  margin-top: 0.2rem;
}

/* Light student workspace */
.student-portal-root {
  color: #1e293b;
  background: transparent;
}

.student-welcome-banner,
.dash-panel,
.kpi-card,
.module-highlight-card,
.schedule-card,
.attendance-card,
.exam-card,
.certificate-card,
.profile-card,
.holiday-card,
.student-personal-notice,
.account-restricted-card,
.dashboard-tab-nav {
  background: #ffffff !important;
  border: 1px solid #e5eaf1 !important;
  box-shadow: 0 10px 28px rgba(15, 23, 42, 0.07) !important;
  backdrop-filter: none !important;
  -webkit-backdrop-filter: none !important;
  color: #1e293b;
}

.student-welcome-name,
.panel-title,
.module-title,
.profile-name,
.kpi-val,
.schedule-course,
.exam-title,
.certificate-name,
.holiday-name,
.restricted-title {
  color: #1e293b !important;
}

.student-welcome-meta,
.kpi-label,
.kpi-sub,
.module-desc,
.profile-meta,
.schedule-meta,
.exam-desc,
.certificate-meta,
.holiday-desc,
.reason-label,
.reason-text {
  color: #64748b !important;
}

.dash-nav-btn {
  color: #64748b;
  background: transparent;
  border: 1px solid transparent;
}

.dash-nav-btn.active {
  color: #c84f11;
  background: #fff4ec;
  border-color: #fed7aa;
  box-shadow: none;
}

.student-welcome-banner .btn-secondary,
.student-dashboard-wrap .btn-secondary {
  background: #ffffff;
  border: 1px solid #dfe5ec;
  color: #334155;
  box-shadow: none;
}

/* ==========================================================================
   Student Portal Responsive Media Queries
   ========================================================================== */
@media (max-width: 900px) {
  .student-welcome-banner {
    flex-direction: column;
    align-items: flex-start;
    padding: 1.25rem 1.5rem;
    gap: 1.25rem;
  }
  .student-banner-actions {
    width: 100%;
    justify-content: flex-start;
    gap: 0.5rem;
  }
  .id-card-btn, .student-logout-btn {
    flex: 1;
    min-width: 120px;
    justify-content: center;
  }
  .overview-kpi-grid {
    grid-template-columns: repeat(2, 1fr) !important;
    gap: 1rem;
  }
}

@media (max-width: 640px) {
  .student-welcome-main {
    flex-direction: column;
    align-items: flex-start;
    gap: 0.75rem;
  }
  .student-welcome-name {
    font-size: 1.35rem;
  }
  .student-welcome-meta {
    font-size: 0.78rem;
  }
  .overview-kpi-grid {
    grid-template-columns: 1fr !important;
  }
  .dash-nav-btn {
    padding: 0.5rem 0.85rem;
    font-size: 0.78rem;
  }
  .form-grid-3 {
    grid-template-columns: 1fr;
  }
  .id-card-body {
    flex-direction: column;
    align-items: center;
    text-align: center;
  }
}

/* Certificates & QR Section */
.cert-display-grid {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
  margin-bottom: 2rem;
}

.cert-item-card {
  background: rgba(15, 23, 42, 0.75);
  border: 1px solid rgba(249, 115, 22, 0.3);
  border-radius: 16px;
  overflow: hidden;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.35);
  transition: transform 0.2s ease, border-color 0.2s ease;
}

.cert-item-card:hover {
  border-color: rgba(249, 115, 22, 0.55);
}

.cert-item-header {
  background: linear-gradient(135deg, rgba(30, 41, 59, 0.9) 0%, rgba(15, 23, 42, 0.9) 100%);
  padding: 1.25rem 1.5rem;
  border-bottom: 1px solid var(--border-cyber);
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 1rem;
  flex-wrap: wrap;
}

.cert-type-pill {
  display: inline-block;
  font-size: 0.72rem;
  font-weight: 800;
  text-transform: uppercase;
  padding: 2px 8px;
  border-radius: 4px;
  margin-bottom: 0.4rem;
}

.cert-type-pill.course {
  background: rgba(249, 115, 22, 0.18);
  color: #fb923c;
  border: 1px solid rgba(249, 115, 22, 0.4);
}

.cert-type-pill.exp {
  background: rgba(56, 189, 248, 0.18);
  color: #38bdf8;
  border: 1px solid rgba(56, 189, 248, 0.4);
}

.cert-item-title {
  font-size: 1.15rem;
  font-weight: 800;
  color: #f8fafc;
  margin: 0;
}

.cert-item-id {
  font-size: 0.75rem;
  color: var(--text-muted);
  margin-top: 0.25rem;
}

.cert-item-id code {
  color: #38bdf8;
  font-family: var(--font-mono);
}

.cert-status-badge {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  background: rgba(16, 185, 129, 0.15);
  border: 1px solid #10b981;
  color: #34d399;
  border-radius: 9999px;
  padding: 0.35rem 0.85rem;
  font-size: 0.75rem;
  font-weight: 800;
}

.cert-item-body {
  padding: 1.5rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 2rem;
  flex-wrap: wrap;
}

.cert-details-col {
  flex: 1;
  min-width: 260px;
  display: flex;
  flex-direction: column;
  gap: 0.6rem;
}

.cert-meta-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 0.85rem;
  border-bottom: 1px solid rgba(255, 255, 255, 0.04);
  padding-bottom: 0.4rem;
}

.meta-k {
  color: var(--text-muted);
}

.meta-v {
  font-weight: 600;
  color: #f1f5f9;
  text-align: right;
}

.cert-qr-station {
  text-align: center;
  background: rgba(15, 23, 42, 0.9);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 12px;
  padding: 1rem;
  cursor: pointer;
  transition: all 0.2s ease;
  flex-shrink: 0;
}

.cert-qr-station:hover {
  border-color: #f97316;
  transform: translateY(-2px);
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.4);
}

.cert-qr-frame {
  width: 110px;
  height: 110px;
  background: #ffffff;
  border-radius: 8px;
  margin: 0 auto 0.5rem;
  padding: 4px;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 4px 10px rgba(0, 0, 0, 0.3);
}

.cert-qr-img {
  width: 100%;
  height: 100%;
  display: block;
}

.qr-gen-box {
  font-size: 0.7rem;
  color: #64748b;
}

.cert-qr-caption {
  font-size: 0.7rem;
  color: var(--text-muted);
  display: flex;
  flex-direction: column;
  gap: 0.15rem;
}

.cert-qr-caption strong {
  color: #f8fafc;
  letter-spacing: 0.03em;
}

.cert-item-actions {
  padding: 1rem 1.5rem;
  background: rgba(11, 17, 32, 0.7);
  border-top: 1px solid rgba(255, 255, 255, 0.05);
  display: flex;
  gap: 0.75rem;
  flex-wrap: wrap;
}

.cert-act-btn {
  font-size: 0.8rem;
  padding: 0.45rem 1rem;
}

/* Self-Service Verification Terminal */
.cert-verify-terminal {
  background: linear-gradient(135deg, rgba(17, 24, 39, 0.8) 0%, rgba(15, 23, 42, 0.8) 100%);
  border: 1px solid var(--border-cyber);
  border-radius: 14px;
  padding: 1.5rem;
  margin-top: 2rem;
}

.terminal-head {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  margin-bottom: 1rem;
}

.verify-terminal-form {
  display: flex;
  gap: 0.75rem;
  flex-wrap: wrap;
}

.verify-terminal-input {
  flex: 1;
  min-width: 250px;
  background: rgba(11, 17, 32, 0.9);
  border: 1px solid #334155;
  border-radius: 8px;
  padding: 0.65rem 1rem;
  color: #f8fafc;
  font-family: var(--font-mono);
  font-size: 0.85rem;
}

.verify-terminal-input:focus {
  border-color: #f97316;
  outline: none;
}

.verify-btn {
  padding: 0.65rem 1.25rem;
  font-size: 0.85rem;
}

.verify-error-msg {
  margin-top: 1rem;
  padding: 0.75rem 1rem;
  background: rgba(239, 68, 68, 0.15);
  border: 1px solid rgba(239, 68, 68, 0.3);
  border-radius: 8px;
  color: #fca5a5;
  font-size: 0.85rem;
}

.verify-success-card {
  margin-top: 1.25rem;
  background: rgba(16, 185, 129, 0.1);
  border: 1px solid rgba(16, 185, 129, 0.35);
  border-radius: 10px;
  padding: 1.25rem;
}

.verify-success-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 0.75rem;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.badge-verified {
  font-size: 0.75rem;
  font-weight: 800;
  color: #34d399;
  letter-spacing: 0.03em;
}

.verify-quick-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
  gap: 0.5rem 1rem;
  font-size: 0.85rem;
  color: #e2e8f0;
}

/* ==========================================================================
   Student Portal Notice Banner & Account Hold Styles
   ========================================================================== */
.student-personal-notice {
  margin-bottom: 1.5rem;
  display: flex;
  align-items: flex-start;
  gap: 1rem;
  padding: 1.25rem 1.5rem;
  border-radius: var(--radius-md);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.4);
  transition: all 0.3s ease;
}

.notice-icon-box {
  font-size: 1.8rem;
  line-height: 1;
  flex-shrink: 0;
  margin-top: 2px;
}

.notice-content-box {
  flex: 1;
}

.notice-header-row {
  display: flex;
  align-items: center;
  gap: 0.6rem;
  margin-bottom: 0.35rem;
  flex-wrap: wrap;
}

.notice-type-tag {
  font-size: 0.68rem;
  font-weight: 800;
  letter-spacing: 0.06em;
  padding: 0.15rem 0.5rem;
  border-radius: 4px;
}

.notice-head-title {
  font-size: 1.05rem;
  font-weight: 800;
  color: #fff;
}

.notice-message-text {
  margin: 0;
  font-size: 0.88rem;
  line-height: 1.55;
  color: var(--text-main);
}

.notice-theme-info {
  background: rgba(14, 165, 233, 0.12);
  border: 1px solid rgba(14, 165, 233, 0.4);
}
.notice-theme-info .notice-type-tag {
  background: #0ea5e9;
  color: #fff;
}

.notice-theme-warning {
  background: rgba(245, 158, 11, 0.12);
  border: 1px solid rgba(245, 158, 11, 0.45);
}
.notice-theme-warning .notice-type-tag {
  background: #f59e0b;
  color: #000;
}

.notice-theme-urgent {
  background: rgba(239, 68, 68, 0.14);
  border: 1px solid rgba(239, 68, 68, 0.5);
  box-shadow: 0 0 25px rgba(239, 68, 68, 0.2);
}
.notice-theme-urgent .notice-type-tag {
  background: #ef4444;
  color: #fff;
}

.notice-theme-success {
  background: rgba(16, 185, 129, 0.12);
  border: 1px solid rgba(16, 185, 129, 0.4);
}
.notice-theme-success .notice-type-tag {
  background: #10b981;
  color: #fff;
}

/* Account Restricted Screen */
.account-restricted-card {
  margin: 2rem auto;
  max-width: 620px;
  background: var(--bg-card-glass);
  border: 1px solid rgba(239, 68, 68, 0.4);
  border-radius: var(--radius-xl);
  padding: 3rem 2rem;
  text-align: center;
  box-shadow: 0 20px 50px rgba(0, 0, 0, 0.6), 0 0 30px rgba(239, 68, 68, 0.15);
}

.restricted-icon-wrap {
  font-size: 3.5rem;
  margin-bottom: 1rem;
}

.restricted-badge {
  display: inline-block;
  padding: 0.25rem 0.85rem;
  border-radius: var(--radius-full);
  font-size: 0.75rem;
  font-weight: 800;
  letter-spacing: 0.05em;
  margin-bottom: 0.85rem;
}

.restricted-title {
  font-family: var(--font-heading);
  font-size: 1.65rem;
  font-weight: 800;
  color: #fff;
  margin-bottom: 1rem;
}

.restricted-reason-box {
  background: rgba(15, 23, 42, 0.7);
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: var(--radius-md);
  padding: 1.25rem;
  margin-bottom: 1.75rem;
  text-align: left;
}

.reason-label {
  font-size: 0.74rem;
  font-weight: 700;
  color: var(--text-muted);
  text-transform: uppercase;
  margin-bottom: 0.4rem;
}

.reason-text {
  margin: 0;
  font-size: 0.92rem;
  line-height: 1.6;
  color: #f1f5f9;
}

.restricted-contact-actions {
  display: flex;
  justify-content: center;
  gap: 1rem;
  flex-wrap: wrap;
}

/* ========================================================================= */
/* ONLINE EXAM & ASSESSMENT CENTER STYLES                                    */
/* ========================================================================= */
.exam-grid-container {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
  gap: 1.5rem;
  margin-top: 1rem;
}

.exam-catalog-card {
  background: var(--bg-card-glass);
  border: 1px solid var(--border-cyber);
  border-radius: var(--radius-lg);
  padding: 1.5rem;
  display: flex;
  flex-direction: column;
  transition: all 0.3s ease;
  position: relative;
  overflow: hidden;
}

.exam-catalog-card:hover {
  border-color: var(--color-ai-orange);
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.4), 0 0 20px rgba(249, 115, 22, 0.15);
  transform: translateY(-2px);
}

.exam-card-top-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 0.75rem;
  margin-bottom: 0.85rem;
}

.exam-subject-badge {
  font-size: 0.75rem;
  font-weight: 700;
  text-transform: uppercase;
  color: var(--color-ai-orange);
  background: rgba(249, 115, 22, 0.12);
  padding: 0.2rem 0.65rem;
  border-radius: var(--radius-full);
  border: 1px solid rgba(249, 115, 22, 0.25);
}

.exam-status-pill {
  font-size: 0.75rem;
  font-weight: 700;
  padding: 0.2rem 0.65rem;
  border-radius: var(--radius-full);
}

.exam-status-pill.completed {
  color: #10b981;
  background: rgba(16, 185, 129, 0.15);
  border: 1px solid rgba(16, 185, 129, 0.3);
}

.exam-status-pill.pending {
  color: #3b82f6;
  background: rgba(59, 130, 246, 0.15);
  border: 1px solid rgba(59, 130, 246, 0.3);
}

.exam-card-title {
  font-size: 1.15rem;
  font-weight: 700;
  color: #fff;
  margin: 0 0 0.5rem;
  line-height: 1.35;
}

.exam-card-desc {
  font-size: 0.86rem;
  color: var(--text-muted);
  line-height: 1.5;
  margin: 0 0 1.25rem;
  flex-grow: 1;
}

.exam-specs-row {
  display: flex;
  flex-wrap: wrap;
  gap: 0.6rem;
  padding: 0.75rem;
  background: rgba(15, 23, 42, 0.6);
  border: 1px solid rgba(255, 255, 255, 0.05);
  border-radius: var(--radius-md);
  margin-bottom: 1.25rem;
}

.spec-item {
  font-size: 0.78rem;
  color: #cbd5e1;
  font-weight: 600;
}

.exam-actions-row {
  display: flex;
  gap: 0.75rem;
}

.start-exam-btn, .review-exam-btn, .retake-exam-btn {
  flex: 1;
  padding: 0.65rem 1rem;
  font-size: 0.88rem;
  font-weight: 700;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.score-pill {
  display: inline-block;
  font-weight: 800;
  font-family: var(--font-mono);
  font-size: 0.85rem;
  padding: 0.2rem 0.65rem;
  border-radius: var(--radius-full);
}

/* ========================================================================= */
/* LIVE EXAM PLAYER MODAL                                                    */
/* ========================================================================= */
.exam-player-backdrop {
  z-index: 10000;
  background: rgba(4, 8, 18, 0.88);
  padding: 1rem;
}

.exam-player-modal {
  width: 100%;
  max-width: 860px;
  max-height: 92vh;
  display: flex;
  flex-direction: column;
  background: linear-gradient(145deg, #0b1120, #131d33);
  border: 1px solid var(--border-cyber-glow);
  border-radius: var(--radius-xl);
  box-shadow: 0 25px 70px rgba(0, 0, 0, 0.85), 0 0 35px rgba(249, 115, 22, 0.25);
  overflow: hidden;
  color: #fff;
}

.exam-player-header {
  padding: 1.25rem 1.75rem;
  background: rgba(15, 23, 42, 0.7);
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  flex-wrap: wrap;
}

.exam-header-meta {
  flex: 1;
  min-width: 240px;
}

.exam-header-badge {
  display: inline-block;
  font-size: 0.7rem;
  font-weight: 800;
  letter-spacing: 0.08em;
  color: var(--color-ai-orange);
  background: rgba(249, 115, 22, 0.15);
  border: 1px solid rgba(249, 115, 22, 0.3);
  padding: 0.15rem 0.55rem;
  border-radius: var(--radius-full);
  margin-bottom: 0.35rem;
}

.exam-header-title {
  font-size: 1.35rem;
  font-weight: 800;
  color: #fff;
  margin: 0 0 0.2rem;
}

.exam-header-sub {
  font-size: 0.82rem;
  color: var(--text-muted);
}

.exam-timer-widget {
  background: rgba(15, 23, 42, 0.9);
  border: 1px solid rgba(59, 130, 246, 0.4);
  padding: 0.5rem 1rem;
  border-radius: var(--radius-md);
  text-align: center;
  min-width: 140px;
}

.exam-timer-widget.timer-warning {
  border-color: #ef4444;
  background: rgba(239, 68, 68, 0.15);
  animation: pulse-border 1s infinite alternate;
}

@keyframes pulse-border {
  from { box-shadow: 0 0 5px rgba(239, 68, 68, 0.4); }
  to { box-shadow: 0 0 20px rgba(239, 68, 68, 0.8); }
}

.timer-label {
  font-size: 0.65rem;
  font-weight: 800;
  letter-spacing: 0.05em;
  color: var(--text-muted);
}

.timer-digits {
  font-family: var(--font-mono);
  font-size: 1.25rem;
  font-weight: 800;
  color: #38bdf8;
}

.exam-timer-widget.timer-warning .timer-digits {
  color: #ef4444;
}

.exam-close-btn {
  background: rgba(255, 255, 255, 0.08);
  border: 1px solid rgba(255, 255, 255, 0.15);
  color: #cbd5e1;
  width: 36px;
  height: 36px;
  border-radius: 50%;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.1rem;
  transition: all 0.2s ease;
}

.exam-close-btn:hover {
  background: rgba(239, 68, 68, 0.3);
  color: #fff;
  border-color: #ef4444;
}

/* Palette Strip */
.exam-palette-bar {
  padding: 0.75rem 1.75rem;
  background: rgba(10, 15, 28, 0.85);
  border-bottom: 1px solid rgba(255, 255, 255, 0.05);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  flex-wrap: wrap;
}

.palette-label {
  font-size: 0.8rem;
  font-weight: 700;
  color: var(--text-muted);
}

.palette-btn-row {
  display: flex;
  flex-wrap: wrap;
  gap: 0.4rem;
}

.palette-btn {
  width: 34px;
  height: 34px;
  border-radius: var(--radius-sm);
  font-weight: 700;
  font-size: 0.85rem;
  border: 1px solid transparent;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s ease;
}

.palette-btn.current {
  background: var(--color-ai-orange);
  color: #fff;
  border-color: var(--color-ai-orange);
  box-shadow: 0 0 10px rgba(249, 115, 22, 0.5);
}

.palette-btn.answered {
  background: rgba(16, 185, 129, 0.25);
  color: #10b981;
  border-color: rgba(16, 185, 129, 0.5);
}

.palette-btn.unanswered {
  background: rgba(255, 255, 255, 0.06);
  color: #94a3b8;
  border-color: rgba(255, 255, 255, 0.1);
}

.palette-legend {
  display: flex;
  gap: 0.75rem;
  font-size: 0.75rem;
  color: var(--text-muted);
}

.pal-leg {
  display: flex;
  align-items: center;
  gap: 0.35rem;
}

.leg-dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
}

.dot-current { background: var(--color-ai-orange); }
.dot-answered { background: #10b981; }
.dot-unanswered { background: #64748b; }

/* Question Body */
.exam-player-body {
  padding: 1.75rem;
  overflow-y: auto;
  flex: 1;
}

.question-stem-card {
  background: rgba(15, 23, 42, 0.6);
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: var(--radius-md);
  padding: 1.25rem 1.5rem;
  margin-bottom: 1.5rem;
}

.question-index-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 0.65rem;
}

.q-num-chip {
  font-size: 0.8rem;
  font-weight: 800;
  color: #38bdf8;
  letter-spacing: 0.05em;
  text-transform: uppercase;
}

.q-mark-chip {
  font-size: 0.75rem;
  font-weight: 700;
  color: #10b981;
  background: rgba(16, 185, 129, 0.15);
  padding: 0.15rem 0.5rem;
  border-radius: var(--radius-full);
}

.question-text {
  font-size: 1.15rem;
  font-weight: 600;
  line-height: 1.5;
  color: #fff;
  margin: 0;
}

/* Options Grid */
.options-grid {
  display: flex;
  flex-direction: column;
  gap: 0.85rem;
}

.option-card {
  background: rgba(15, 23, 42, 0.7);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: var(--radius-md);
  padding: 1rem 1.25rem;
  display: flex;
  align-items: center;
  gap: 1rem;
  cursor: pointer;
  transition: all 0.2s ease;
}

.option-card:hover {
  border-color: rgba(59, 130, 246, 0.5);
  background: rgba(30, 41, 59, 0.7);
  transform: translateX(4px);
}

.option-card.selected {
  border-color: #10b981;
  background: rgba(16, 185, 129, 0.12);
  box-shadow: 0 0 15px rgba(16, 185, 129, 0.2);
}

.option-key-bubble {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(255, 255, 255, 0.2);
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 800;
  font-size: 0.9rem;
  color: #fff;
  flex-shrink: 0;
}

.option-card.selected .option-key-bubble {
  background: #10b981;
  border-color: #10b981;
  color: #000;
}

.option-content-text {
  flex: 1;
  font-size: 0.95rem;
  line-height: 1.45;
  color: #e2e8f0;
}

.option-radio-check {
  width: 24px;
  height: 24px;
  border-radius: 50%;
  border: 2px solid rgba(255, 255, 255, 0.3);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.85rem;
  font-weight: 900;
  color: #10b981;
  flex-shrink: 0;
}

.option-card.selected .option-radio-check {
  border-color: #10b981;
  background: rgba(16, 185, 129, 0.25);
}

/* Exam Player Footer */
.exam-player-footer {
  padding: 1rem 1.75rem;
  background: rgba(15, 23, 42, 0.9);
  border-top: 1px solid rgba(255, 255, 255, 0.08);
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 1rem;
  flex-wrap: wrap;
}

.footer-left-actions, .footer-right-actions {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.nav-arrow-btn {
  padding: 0.6rem 1.15rem;
  font-size: 0.85rem;
}

.btn-text-clear {
  background: transparent;
  border: none;
  color: var(--text-muted);
  cursor: pointer;
  font-size: 0.82rem;
  text-decoration: underline;
  padding: 0.25rem 0.5rem;
}

.btn-text-clear:hover {
  color: #ef4444;
}

.submit-final-btn {
  padding: 0.65rem 1.4rem;
  font-size: 0.9rem;
  background: linear-gradient(135deg, #10b981, #059669);
  border-color: #10b981;
}

/* ========================================================================= */
/* EXAM REVIEW & INSPECTION MODAL                                            */
/* ========================================================================= */
.review-modal-backdrop {
  z-index: 10000;
  background: rgba(4, 8, 18, 0.9);
  padding: 1rem;
}

.exam-review-modal {
  width: 100%;
  max-width: 900px;
  max-height: 90vh;
  display: flex;
  flex-direction: column;
  background: linear-gradient(145deg, #0f172a, #1a253c);
  border: 1px solid var(--border-cyber-glow);
  border-radius: var(--radius-xl);
  box-shadow: 0 25px 75px rgba(0, 0, 0, 0.9);
  overflow: hidden;
  color: #fff;
}

.review-modal-header {
  padding: 1.25rem 1.75rem;
  background: rgba(15, 23, 42, 0.8);
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 1rem;
}

.review-title {
  font-size: 1.35rem;
  font-weight: 800;
  margin: 0.25rem 0;
  color: #fff;
}

.review-sub {
  font-size: 0.85rem;
  color: var(--text-muted);
  margin: 0;
}

.review-score-banner {
  padding: 1.25rem 1.75rem;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1.5rem;
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
  flex-wrap: wrap;
}

.review-score-banner.banner-passed {
  background: linear-gradient(90deg, rgba(16, 185, 129, 0.15), rgba(16, 185, 129, 0.05));
  border-left: 5px solid #10b981;
}

.review-score-banner.banner-failed {
  background: linear-gradient(90deg, rgba(239, 68, 68, 0.15), rgba(239, 68, 68, 0.05));
  border-left: 5px solid #ef4444;
}

.score-banner-left {
  text-align: left;
}

.score-percentage {
  font-family: var(--font-heading);
  font-size: 2.25rem;
  font-weight: 900;
  line-height: 1;
}

.banner-passed .score-percentage { color: #10b981; }
.banner-failed .score-percentage { color: #ef4444; }

.score-label {
  font-size: 0.78rem;
  font-weight: 700;
  color: var(--text-muted);
  text-transform: uppercase;
  margin-top: 0.35rem;
}

.score-banner-right {
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
}

.score-stat-row {
  display: flex;
  gap: 0.75rem;
  font-size: 0.88rem;
}

.score-stat-row span {
  color: var(--text-muted);
}

.review-questions-list {
  padding: 1.5rem 1.75rem;
  overflow-y: auto;
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
}

.review-list-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.review-question-card {
  background: rgba(15, 23, 42, 0.6);
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: var(--radius-md);
  padding: 1.25rem;
}

.review-question-card.q-correct {
  border-left: 4px solid #10b981;
}

.review-question-card.q-incorrect {
  border-left: 4px solid #ef4444;
}

.review-question-card.q-skipped {
  border-left: 4px solid #f59e0b;
}

.review-q-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 0.6rem;
}

.review-q-num {
  display: flex;
  align-items: center;
  gap: 0.6rem;
}

.q-badge {
  font-weight: 800;
  font-size: 0.85rem;
  color: #38bdf8;
}

.q-status-tag {
  font-size: 0.75rem;
  font-weight: 700;
  padding: 0.15rem 0.5rem;
  border-radius: var(--radius-full);
}

.q-mark-tag {
  font-size: 0.75rem;
  color: var(--text-muted);
}

.review-q-title {
  font-size: 1rem;
  font-weight: 600;
  color: #fff;
  margin-bottom: 1rem;
  line-height: 1.45;
}

.review-options-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 0.65rem;
  margin-bottom: 0.85rem;
}

.review-opt-box {
  background: rgba(15, 23, 42, 0.7);
  border: 1px solid rgba(255, 255, 255, 0.06);
  border-radius: var(--radius-sm);
  padding: 0.75rem 1rem;
  display: flex;
  align-items: center;
  gap: 0.75rem;
  font-size: 0.86rem;
  position: relative;
}

.opt-box-key {
  font-weight: 800;
  font-size: 0.82rem;
  width: 24px;
  height: 24px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.08);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.opt-box-text {
  flex: 1;
  color: #cbd5e1;
}

.review-opt-box.student-chosen-correct {
  border-color: #10b981;
  background: rgba(16, 185, 129, 0.15);
}

.review-opt-box.student-chosen-correct .opt-box-key {
  background: #10b981;
  color: #000;
}

.review-opt-box.student-chosen-wrong {
  border-color: #ef4444;
  background: rgba(239, 68, 68, 0.15);
}

.review-opt-box.student-chosen-wrong .opt-box-key {
  background: #ef4444;
  color: #fff;
}

.review-opt-box.is-correct-target {
  border-color: #10b981;
  background: rgba(16, 185, 129, 0.08);
}

.review-opt-box.is-correct-target .opt-box-key {
  border: 1px solid #10b981;
  color: #10b981;
}

.tag-opt-match {
  font-size: 0.7rem;
  font-weight: 800;
  color: #10b981;
}

.tag-opt-wrong {
  font-size: 0.7rem;
  font-weight: 800;
  color: #ef4444;
}

.tag-opt-target {
  font-size: 0.7rem;
  font-weight: 800;
  color: #10b981;
}

.review-explanation-card {
  background: rgba(15, 23, 42, 0.85);
  border: 1px dashed rgba(59, 130, 246, 0.3);
  border-radius: var(--radius-sm);
  padding: 0.75rem 1rem;
}

.exp-title {
  font-size: 0.75rem;
  font-weight: 700;
  color: #38bdf8;
  margin-bottom: 0.25rem;
}

.exp-body {
  font-size: 0.84rem;
  color: #94a3b8;
  line-height: 1.45;
}

.review-modal-footer {
  padding: 1rem 1.75rem;
  background: rgba(15, 23, 42, 0.9);
  border-top: 1px solid rgba(255, 255, 255, 0.08);
  display: flex;
  justify-content: flex-end;
}
</style>
