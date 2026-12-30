<template>
  <section
    class="admin-dashboard"
    :aria-labelledby="selectedEmployee ? 'employee-detail-title' : (selectedStudent ? 'student-detail-title' : 'admin-title')"
  >
    <template v-if="selectedEmployee">
      <section class="employee-detail-page" aria-labelledby="employee-detail-title">
        <button class="detail-back-button" type="button" @click="selectedEmployee = null">
          <span aria-hidden="true">←</span> Back to employee list
        </button>
        <header class="employee-detail-header">
          <div class="employee-detail-person">
            <span class="employee-detail-avatar" aria-hidden="true">{{ initials(selectedEmployee.name || selectedEmployee.email) }}</span>
            <div>
              <p class="admin-eyebrow"><span></span> Employee profile</p>
              <h1 id="employee-detail-title">{{ selectedEmployee.name || 'Employee' }}</h1>
              <p>{{ selectedEmployee.email || 'No email provided' }}</p>
            </div>
          </div>
        </header>

        <div class="employee-detail-grid">
          <article>
            <span>Joining date</span>
            <strong>{{ formatDate(selectedEmployee.joiningDate) }}</strong>
          </article>
          <article>
            <span>Experience</span>
            <strong>{{ selectedEmployee.experience || '—' }}</strong>
          </article>
          <article>
            <span>Previous company</span>
            <strong>{{ selectedEmployee.previousCompany || '—' }}</strong>
          </article>
          <article>
            <span>Salary at joining</span>
            <strong>{{ selectedEmployee.joiningSalary ? formatSalary(selectedEmployee.joiningSalary) : '—' }}</strong>
          </article>
          <article>
            <span>Role</span>
            <strong>{{ employeeRoleLabel(selectedEmployee.role) }}</strong>
          </article>
          <article>
            <span>Designation</span>
            <strong>{{ selectedEmployee.designation || '—' }}</strong>
          </article>
          <article>
            <span>Phone</span>
            <strong>{{ selectedEmployee.phone || '—' }}</strong>
          </article>
          <article>
            <span>Status</span>
            <strong>{{ selectedEmployee.status === 'inactive' || selectedEmployee.active === false ? 'Inactive' : 'Active' }}</strong>
          </article>
        </div>

        <section class="employee-workforce-admin" aria-labelledby="employee-workforce-admin-title">
          <header class="employee-workforce-admin-header">
            <div>
              <p class="admin-eyebrow"><span></span> Confidential HR records</p>
              <h2 id="employee-workforce-admin-title">Pay, leave and review points</h2>
              <p>These manual records are visible to HR and this employee only.</p>
            </div>
            <span :class="['employee-terms-status', employeeWorkforce?.termsAccepted ? 'is-accepted' : 'is-pending']">
              {{ employeeWorkforce?.termsAccepted ? `Terms v${employeeWorkforce.termsVersion} acknowledged` : 'Terms acknowledgement pending' }}
            </span>
          </header>

          <p v-if="employeeWorkforceError" class="admin-alert" role="alert">
            {{ employeeWorkforceError }}
            <button type="button" @click="loadEmployeeWorkforce(selectedEmployee)">Retry</button>
          </p>
          <div v-if="isLoadingEmployeeWorkforce" class="admin-loading" role="status">Loading HR records…</div>
          <template v-else-if="employeeWorkforce">
            <div class="employee-workforce-admin-summary">
              <article>
                <span>Salary credited this year</span>
                <strong>{{ formatEmployeeCurrency(employeeWorkforce.summary.salaryCreditedThisYear) }}</strong>
                <small>{{ employeeWorkforce.summary.salaryCreditCountThisYear }} credit record(s)</small>
              </article>
              <article>
                <span>Leave taken</span>
                <strong>{{ formatWorkforceDays(employeeWorkforce.summary.approvedLeaveDaysTaken) }} days</strong>
                <small>Approved leave, all types</small>
              </article>
              <article>
                <span>Earned leave available</span>
                <strong>{{ formatWorkforceDays(employeeWorkforce.summary.earnedLeaveAvailable) }} days</strong>
                <small>{{ formatWorkforceDays(employeeWorkforce.summary.earnedLeaveAccrued) }} accrued − {{ formatWorkforceDays(employeeWorkforce.summary.earnedLeaveUsed) }} taken − {{ formatWorkforceDays(employeeWorkforce.summary.earnedLeaveReserved) }} scheduled</small>
              </article>
              <article>
                <span>Merit / demerit · 12 months</span>
                <strong>{{ formatWorkforcePoints(employeeWorkforce.summary.meritPoints) }} / {{ formatWorkforcePoints(employeeWorkforce.summary.demeritPoints) }}</strong>
                <small>Net {{ formatWorkforcePoints(employeeWorkforce.summary.netPoints) }} points</small>
              </article>
            </div>

            <p v-if="employeeWorkforceActionError" class="admin-alert" role="alert">{{ employeeWorkforceActionError }}</p>
            <p v-if="employeeWorkforceActionSuccess" class="admin-success" role="status">{{ employeeWorkforceActionSuccess }}</p>

            <div class="employee-workforce-entry-grid">
              <form class="employee-workforce-entry-form" @submit.prevent="recordSalaryCredit">
                <h3>Record salary credit</h3>
                <label>
                  <span>Pay month</span>
                  <input v-model="salaryCreditForm.period" type="month" required>
                </label>
                <label>
                  <span>Credit date</span>
                  <input v-model="salaryCreditForm.creditDate" type="date" required @change="salaryCreditForm.period = salaryCreditForm.creditDate.slice(0, 7)">
                </label>
                <label>
                  <span>Amount credited (₹)</span>
                  <input v-model="salaryCreditForm.amount" type="number" min="0.01" step="0.01" required>
                </label>
                <label>
                  <span>Note <small>(optional)</small></span>
                  <input v-model.trim="salaryCreditForm.note" maxlength="500">
                </label>
                <button class="admin-approve-button" type="submit" :disabled="isSavingWorkforceRecord">
                  {{ isSavingWorkforceRecord ? 'Saving…' : 'Add salary record' }}
                </button>
              </form>

              <form class="employee-workforce-entry-form" @submit.prevent="recordEmployeeLeave">
                <h3>Record leave</h3>
                <label>
                  <span>Leave category</span>
                  <select v-model="leaveRecordForm.type" required>
                    <option value="earned">Earned leave (EL)</option>
                    <option value="casual">Casual leave</option>
                    <option value="sick">Sick leave</option>
                    <option value="unpaid">Unpaid leave</option>
                    <option value="other">Other</option>
                  </select>
                </label>
                <label>
                  <span>Start date</span>
                  <input v-model="leaveRecordForm.startDate" type="date" required>
                </label>
                <label>
                  <span>Days</span>
                  <input v-model="leaveRecordForm.days" type="number" min="0.25" max="365" step="0.25" required>
                </label>
                <label>
                  <span>Status</span>
                  <select v-model="leaveRecordForm.status" required>
                    <option value="approved">Approved</option>
                    <option value="pending">Pending</option>
                  </select>
                </label>
                <label>
                  <span>Note <small>(optional)</small></span>
                  <input v-model.trim="leaveRecordForm.note" maxlength="500">
                </label>
                <button class="admin-approve-button" type="submit" :disabled="isSavingWorkforceRecord">
                  {{ isSavingWorkforceRecord ? 'Saving…' : 'Add leave record' }}
                </button>
              </form>

              <form class="employee-workforce-entry-form" @submit.prevent="recordEmployeePoints">
                <h3>Record merit / demerit</h3>
                <label>
                  <span>Point type</span>
                  <select v-model="pointRecordForm.type" required>
                    <option value="merit">Merit</option>
                    <option value="demerit">Demerit</option>
                  </select>
                </label>
                <label v-if="pointRecordForm.type === 'merit'">
                  <span>Merit category</span>
                  <select v-model="pointRecordForm.category" required>
                    <option v-for="item in employeeWorkforce.policy.meritRubric" :key="item.category" :value="item.category">
                      {{ item.category }} (max {{ item.maximum }})
                    </option>
                  </select>
                </label>
                <label v-else>
                  <span>Demerit category</span>
                  <input v-model.trim="pointRecordForm.category" maxlength="120" required>
                </label>
                <label>
                  <span>Date</span>
                  <input v-model="pointRecordForm.date" type="date" required>
                </label>
                <label>
                  <span>Points</span>
                  <input v-model="pointRecordForm.points" type="number" min="0.01" max="25" step="0.01" required>
                </label>
                <label>
                  <span>Documented reason</span>
                  <input v-model.trim="pointRecordForm.note" maxlength="500" required>
                </label>
                <button class="admin-approve-button" type="submit" :disabled="isSavingWorkforceRecord">
                  {{ isSavingWorkforceRecord ? 'Saving…' : 'Add points' }}
                </button>
              </form>
            </div>

            <div class="employee-workforce-record-grid">
              <section>
                <h3>Recent salary credits</h3>
                <ul v-if="employeeWorkforce.salaryCredits.length">
                  <li v-for="credit in employeeWorkforce.salaryCredits.slice(0, 6)" :key="credit.id">
                    <span>{{ formatWorkforcePeriod(credit.period) }} · {{ formatDate(credit.creditDate) }}</span>
                    <strong>{{ formatEmployeeCurrency(credit.amount) }}</strong>
                  </li>
                </ul>
                <p v-else>No salary credits recorded.</p>
              </section>
              <section>
                <h3>Recent leave</h3>
                <ul v-if="employeeWorkforce.leaveRecords.length">
                  <li v-for="leave in employeeWorkforce.leaveRecords.slice(0, 6)" :key="leave.id">
                    <span>{{ leave.type.toUpperCase() }} · {{ formatDate(leave.startDate) }} · {{ formatWorkforceDays(leave.days) }} days ({{ leave.status }})</span>
                    <strong v-if="leave.type === 'earned' && leave.status === 'approved'">EL</strong>
                  </li>
                </ul>
                <p v-else>No leave recorded.</p>
              </section>
              <section>
                <h3>Recent point entries</h3>
                <ul v-if="employeeWorkforce.meritDemeritRecords.length">
                  <li v-for="entry in employeeWorkforce.meritDemeritRecords.slice(0, 6)" :key="entry.id">
                    <span>{{ entry.type }} · {{ entry.category }} · {{ formatDate(entry.date) }}</span>
                    <strong>{{ entry.type === 'demerit' ? '−' : '+' }}{{ formatWorkforcePoints(entry.points) }}</strong>
                  </li>
                </ul>
                <p v-else>No merit or demerit points recorded.</p>
              </section>
            </div>

            <section class="employee-workforce-formula">
              <h3>Draft scoring formula · human review only</h3>
              <p v-for="item in employeeWorkforce.policy.meritRubric" :key="item.category">
                {{ item.category }}: 0–{{ item.maximum }} merit points per quarter.
              </p>
              <p v-for="rule in employeeWorkforce.policy.demeritGuidance" :key="rule">{{ rule }}</p>
              <p>
                Net score = merit − demerit points over the rolling 12 months.
                {{ employeeWorkforce.policy.promotionReviewThreshold }}+ points may prompt a promotion review;
                {{ employeeWorkforce.policy.incrementReviewThreshold }}+ may prompt an increment review.
                Scores never change pay or promotion automatically.
              </p>
            </section>
          </template>
        </section>

        <section class="employee-letters" aria-labelledby="employee-letters-title">
          <div class="employee-letters-heading">
            <div>
              <p class="admin-eyebrow"><span></span> Human resources</p>
              <h2 id="employee-letters-title">Professional documents</h2>
              <p>Prepare a letter using this employee’s recorded details. Review it before printing.</p>
            </div>
          </div>
          <div class="employee-letter-actions">
            <button type="button" class="admin-cancel-button" @click="startEmployeeLetter('experience')">Experience letter</button>
            <button type="button" class="admin-cancel-button" @click="startEmployeeLetter('relieving')">Relieving letter</button>
            <button type="button" class="admin-cancel-button" @click="startEmployeeLetter('thank-you')">Thank-you letter</button>
            <button type="button" class="admin-cancel-button" @click="startEmployeeLetter('joining')">Joining letter</button>
            <button type="button" class="admin-approve-button" @click="startEmployeeLetter('offer')">Offer letter</button>
          </div>

          <form v-if="employeeLetterType" class="employee-letter-form" @submit.prevent="prepareEmployeeLetter">
            <h3>{{ employeeLetterTitle }}</h3>
            <label>
              <span>Joining date</span>
              <input v-model="employeeLetterForm.joiningDate" type="date" required>
            </label>
            <label v-if="requiresLastWorkingDate">
              <span>Last working date</span>
              <input v-model="employeeLetterForm.lastWorkingDate" type="date" required>
            </label>
            <label v-if="['joining', 'offer'].includes(employeeLetterType)">
              <span>{{ employeeLetterType === 'offer' ? 'Offer compensation and pay basis' : 'Salary at joining (optional)' }}</span>
              <input v-model.trim="employeeLetterForm.compensation" type="text" :placeholder="employeeLetterType === 'offer' ? 'e.g. ₹30,000 per month' : 'e.g. ₹30,000 per month'" :required="requiresCompensation">
            </label>
            <label v-if="employeeLetterType === 'offer'">
              <span>Work location <small>(optional)</small></span>
              <input v-model.trim="employeeLetterForm.workLocation" type="text" placeholder="Work location">
            </label>
            <label v-if="employeeLetterType === 'offer'">
              <span>Offer valid until <small>(optional)</small></span>
              <input v-model="employeeLetterForm.offerValidUntil" type="date">
            </label>
            <p v-if="employeeLetterError" class="admin-alert" role="alert">{{ employeeLetterError }}</p>
            <div class="employee-letter-form-actions">
              <button class="admin-cancel-button" type="button" @click="closeEmployeeLetter">Cancel</button>
              <button class="admin-approve-button" type="submit">Preview letter</button>
            </div>
          </form>

          <Teleport to="body">
          <div v-if="showEmployeeLetterPreview" class="employee-letter-modal-backdrop" @click.self="showEmployeeLetterPreview = false">
            <section class="employee-letter-modal" role="dialog" aria-modal="true" aria-labelledby="employee-letter-modal-title" @keydown.esc.stop.prevent="showEmployeeLetterPreview = false">
              <header class="employee-letter-modal-header">
                <div>
                  <p class="admin-eyebrow"><span></span> Document preview</p>
                  <h2 id="employee-letter-modal-title">{{ employeeLetterTitle }}</h2>
                </div>
                <button class="employee-letter-close" type="button" aria-label="Close document preview" autofocus @click="showEmployeeLetterPreview = false">×</button>
              </header>
              <div class="employee-letter-preview-scroll">
          <article class="employee-letter-print" aria-label="Employee letter preview">
            <header class="employee-letterhead">
              <div class="employee-letterhead-brand">
                <img src="/img/ithunt-logo.webp?v=webp-logo-20261230" alt="IT HUNT logo" width="52" height="52">
                <div>
                  <strong>IT HUNT</strong>
                  <span>Employee Relations</span>
                </div>
              </div>
              <span>OFFICIAL DOCUMENT</span>
            </header>
            <div class="employee-letter-rule"></div>
            <p class="employee-letter-date">{{ formatDate(employeeLetterIssuedOn) }}</p>
            <h2>{{ employeeLetterTitle }}</h2>
            <p class="employee-letter-recipient">
              To,<br>
              <strong>{{ selectedEmployee.name || 'Employee' }}</strong><br>
              {{ selectedEmployee.email || '' }}
            </p>
            <p class="employee-letter-subject"><strong>Subject:</strong> {{ employeeLetterSubject }}</p>
            <div class="employee-letter-body">
              <p>Dear {{ selectedEmployee.name || 'Employee' }},</p>
              <p v-if="employeeLetterType === 'experience'">
                This is to certify that you were employed with IT HUNT as
                <strong>{{ selectedEmployee.designation || employeeRoleLabel(selectedEmployee.role) }}</strong>
                from <strong>{{ formatDate(employeeLetterForm.joiningDate) }}</strong> to
                <strong>{{ formatDate(employeeLetterForm.lastWorkingDate) }}</strong>.
                This letter confirms the employment dates and role stated above.
              </p>
              <p v-else-if="employeeLetterType === 'relieving'">
                This letter confirms that you are relieved from your position as
                <strong>{{ selectedEmployee.designation || employeeRoleLabel(selectedEmployee.role) }}</strong>
                with IT HUNT effective <strong>{{ formatDate(employeeLetterForm.lastWorkingDate) }}</strong>.
                We wish you well in your future endeavors.
              </p>
              <p v-else-if="employeeLetterType === 'thank-you'">
                Thank you for your service to IT HUNT as
                <strong>{{ selectedEmployee.designation || employeeRoleLabel(selectedEmployee.role) }}</strong>.
                Your employment began on <strong>{{ formatDate(employeeLetterForm.joiningDate) }}</strong>
                <template v-if="employeeLetterForm.lastWorkingDate">
                  and concluded on <strong>{{ formatDate(employeeLetterForm.lastWorkingDate) }}</strong>
                </template>.
                We appreciate your time with the organization and wish you every success.
              </p>
              <p v-else-if="employeeLetterType === 'joining'">
                We are pleased to confirm your appointment with IT HUNT as
                <strong>{{ selectedEmployee.designation || employeeRoleLabel(selectedEmployee.role) }}</strong>,
                effective <strong>{{ formatDate(employeeLetterForm.joiningDate) }}</strong>.
                <template v-if="employeeLetterForm.compensation">
                  Your salary at joining is recorded as <strong>{{ employeeLetterForm.compensation }}</strong>.
                </template>
                Please retain this letter for your employment records.
              </p>
              <template v-else>
                <p>
                  We are pleased to offer you the position of
                  <strong>{{ selectedEmployee.designation || employeeRoleLabel(selectedEmployee.role) }}</strong>
                  with IT HUNT, with a proposed start date of
                  <strong>{{ formatDate(employeeLetterForm.joiningDate) }}</strong>.
                </p>
                <p>
                  The offered compensation is <strong>{{ employeeLetterForm.compensation }}</strong>.
                  <template v-if="employeeLetterForm.workLocation">
                    Your work location will be <strong>{{ employeeLetterForm.workLocation }}</strong>.
                  </template>
                  <template v-if="employeeLetterForm.offerValidUntil">
                    This offer is valid through <strong>{{ formatDate(employeeLetterForm.offerValidUntil) }}</strong>.
                  </template>
                </p>
                <p>Please indicate acceptance by signing below and returning a copy of this letter.</p>
              </template>
              <p v-if="['experience', 'relieving', 'thank-you'].includes(employeeLetterType)">
                This letter is provided for your records.
              </p>
            </div>
            <footer class="employee-letter-signature">
              <p>Yours sincerely,</p>
              <strong>Authorized Signatory</strong>
              <span>For IT HUNT</span>
              <div v-if="employeeLetterType === 'offer'" class="employee-letter-acceptance">
                <span>Employee acceptance</span>
                <span>Signature: ____________________</span>
                <span>Date: ____________________</span>
              </div>
            </footer>
            <div class="employee-letter-footer">
              <span>IT HUNT · Employee correspondence</span>
              <span>Issued {{ formatDate(employeeLetterIssuedOn) }}</span>
            </div>
          </article>
              </div>
              <footer class="employee-letter-modal-actions">
                <button class="admin-cancel-button" type="button" @click="showEmployeeLetterPreview = false">Edit letter details</button>
                <button class="admin-approve-button" type="button" @click="printEmployeeLetter">Print / Save as PDF</button>
              </footer>
            </section>
          </div>
          </Teleport>
        </section>
      </section>
    </template>
    <template v-else-if="selectedStudent">
      <section class="student-detail-page" aria-labelledby="student-detail-title">
        <button class="detail-back-button" type="button" @click="backToStudentList">
          <span aria-hidden="true">←</span> Back to student list
        </button>
        <header class="student-detail-header">
          <div>
            <p class="admin-eyebrow"><span></span> Student profile</p>
            <h1 id="student-detail-title">{{ studentName(selectedStudent) }}</h1>
            <p>{{ selectedStudent.email || 'No email provided' }}</p>
          </div>
          <div class="student-detail-actions">
            <template v-if="!isEditing">
              <button class="admin-cancel-button" type="button" @click="beginEdit">Edit details</button>
              <button
                v-if="canChangeStudentStatus(selectedStudent)"
                :class="isStudentActive(selectedStudent) ? 'student-deactivate-button' : 'admin-approve-button'"
                type="button"
                :disabled="isUpdatingStatus"
                @click="toggleStudentStatus"
              >
                {{ isUpdatingStatus ? 'Updating…' : isStudentActive(selectedStudent) ? 'Deactivate' : 'Activate' }}
              </button>
            </template>
            <template v-else-if="!studentRecordsError">
              <button class="admin-cancel-button" type="button" :disabled="isSavingStudent" @click="cancelEdit">
                Cancel
              </button>
              <button class="admin-approve-button" type="submit" form="student-edit-form" :disabled="isSavingStudent">
                {{ isSavingStudent ? 'Saving…' : 'Save changes' }}
              </button>
            </template>
          </div>
        </header>

        <p v-if="studentActionError" class="admin-alert" role="alert">{{ studentActionError }}</p>
        <p v-if="studentActionSuccess" class="admin-success" role="status">{{ studentActionSuccess }}</p>
        <p v-if="!canChangeStudentStatus(selectedStudent)" class="student-pending-note">
          This registration must be approved from Pending applications before its account can be activated.
        </p>

        <dl v-if="!isEditing" class="student-detail-grid">
          <div v-for="detail in selectedStudentDetails" :key="detail.label">
            <dt>{{ detail.label }}</dt>
            <dd>{{ detail.value }}</dd>
          </div>
        </dl>

        <form v-else id="student-edit-form" class="student-edit-grid" @submit.prevent="saveStudent">
          <label v-for="field in studentEditFields" :key="field.key">
            <span>{{ field.label }}</span>
            <textarea
              v-if="field.type === 'textarea'"
              v-model="editForm[field.key]"
              rows="3"
            ></textarea>
            <input v-else v-model="editForm[field.key]" :type="field.type">
          </label>
        </form>

        <p v-if="studentRecordsError" class="admin-alert" role="alert">
          {{ studentRecordsError }}
          <button type="button" @click="loadSelectedStudentRecords">Retry</button>
        </p>

        <div class="student-records-grid">
          <section class="admin-panel student-records-panel" aria-labelledby="student-fees-title">
            <header class="admin-panel-header">
              <div>
                <h2 id="student-fees-title">Fee records</h2>
                <p>Payments recorded for this student.</p>
              </div>
              <div class="student-record-header-actions">
                <span class="student-record-count">{{ studentFeeRecords.length }}</span>
                <button class="add-student-record-button" type="button" @click="toggleTotalFeeForm">
                  {{ showTotalFeeForm ? 'Cancel total fee' : 'Set total fee' }}
                </button>
                <button class="add-student-record-button" type="button" @click="toggleFeeForm">
                  <span aria-hidden="true">＋</span> Add fee
                </button>
              </div>
            </header>

            <div class="student-fee-summary" aria-label="Course fee summary">
              <article>
                <span>Total course fee</span>
                <strong>{{ studentFeeSummary.totalFee === null ? 'Not set' : formatMoney(studentFeeSummary.totalFee) }}</strong>
              </article>
              <article>
                <span>Paid to date</span>
                <strong>{{ formatMoney(studentFeeSummary.paidAmount) }}</strong>
              </article>
              <article>
                <span>Balance due</span>
                <strong>{{ studentFeeSummary.balanceDue === null ? 'Not set' : formatMoney(studentFeeSummary.balanceDue) }}</strong>
              </article>
            </div>

            <form v-if="showTotalFeeForm" class="student-record-form total-fee-form" @submit.prevent="saveStudentTotalFee">
              <h3>Set total course fee</h3>
              <label>
                <span>Total fee (₹)</span>
                <input v-model="totalFeeForm" type="number" min="0.01" max="1000000000" step="0.01" required>
              </label>
              <p v-if="totalFeeFormError" class="student-record-form-error" role="alert">{{ totalFeeFormError }}</p>
              <div class="student-record-form-actions">
                <button class="admin-cancel-button" type="button" :disabled="isSavingTotalFee" @click="showTotalFeeForm = false">
                  Cancel
                </button>
                <button class="admin-approve-button" type="submit" :disabled="isSavingTotalFee">
                  {{ isSavingTotalFee ? 'Saving…' : 'Save total fee' }}
                </button>
              </div>
            </form>

            <form v-if="showFeeForm" class="student-record-form" @submit.prevent="saveNewFeeRecord">
              <h3>Add fee record</h3>
              <label>
                <span>Amount (₹)</span>
                <input v-model="feeForm.amount" type="number" min="0.01" max="1000000000" step="0.01" required>
              </label>
              <label>
                <span>Payment date</span>
                <input v-model="feeForm.paymentDate" type="date" required>
              </label>
              <label>
                <span>Payment method</span>
                <select v-model="feeForm.paymentMode" required>
                  <option value="UPI">UPI</option>
                  <option value="Cash">Cash</option>
                  <option value="Bank transfer">Bank transfer</option>
                  <option value="Card">Card</option>
                  <option value="Other">Other</option>
                </select>
              </label>
              <label>
                <span>Fee status</span>
                <select v-model="feeForm.status" required>
                  <option value="Verified & Paid">Verified &amp; Paid</option>
                  <option value="Pending Verification">Pending verification</option>
                </select>
              </label>
              <p v-if="feeFormError" class="student-record-form-error" role="alert">{{ feeFormError }}</p>
              <div class="student-record-form-actions">
                <button class="admin-cancel-button" type="button" :disabled="isSavingFee" @click="showFeeForm = false">
                  Cancel
                </button>
                <button class="admin-approve-button" type="submit" :disabled="isSavingFee">
                  {{ isSavingFee ? 'Adding…' : 'Save fee record' }}
                </button>
              </div>
            </form>

            <div v-if="isLoadingStudentRecords" class="admin-loading" role="status">
              <span class="admin-spinner" aria-hidden="true"></span>
              Loading student records…
            </div>
            <div v-else-if="studentFeeRecords.length" class="student-fee-list">
              <article v-for="(fee, index) in studentFeeRecords" :key="fee.receiptNo || `${fee.paymentDate}-${index}`">
                <div class="student-fee-heading">
                  <div>
                    <h3>{{ fee.course || selectedStudent.course || 'Course fee' }}</h3>
                    <p>{{ fee.receiptNo ? `Receipt ${fee.receiptNo}` : 'Receipt number unavailable' }}</p>
                  </div>
                  <span class="student-fee-status">{{ fee.status || 'Status unavailable' }}</span>
                </div>
                <dl class="student-fee-details">
                  <div><dt>Amount</dt><dd>{{ fee.amount || 'Not listed' }}</dd></div>
                  <div><dt>Payment date</dt><dd>{{ formatDate(fee.paymentDate) }}</dd></div>
                  <div><dt>Method</dt><dd>{{ fee.paymentMode || 'Not listed' }}</dd></div>
                </dl>
                <button class="generate-receipt-button" type="button" @click="generateFeeReceipt(fee)">
                  <span class="receipt-button-icon" aria-hidden="true">
                    <svg viewBox="0 0 24 24">
                      <path d="M6 3.75h9l3 3v13.5H6z" />
                      <path d="M15 3.75v3h3M9 11h6M9 14.5h6M9 18h3" />
                    </svg>
                  </span>
                  <span class="receipt-button-copy">
                    <strong>Generate Fee Receipt</strong>
                    <small>View and print receipt</small>
                  </span>
                  <span class="receipt-button-arrow" aria-hidden="true">↗</span>
                </button>
              </article>
            </div>
            <div v-else-if="!studentRecordsError && !isLoadingStudentRecords" class="admin-empty student-record-empty">
              <h3>No fee records</h3>
              <p>Fee payments for this student will appear here when recorded.</p>
            </div>
          </section>

          <section class="admin-panel student-records-panel" aria-labelledby="student-attendance-title">
            <header class="admin-panel-header">
              <div>
                <h2 id="student-attendance-title">Attendance record</h2>
                <p>Attendance currently stored on the student profile.</p>
              </div>
              <button class="add-student-record-button" type="button" @click="toggleAttendanceForm">
                <span aria-hidden="true">＋</span> Add attendance
              </button>
            </header>

            <form v-if="showAttendanceForm" class="student-record-form" @submit.prevent="saveNewAttendanceRecord">
              <h3>Add attendance record</h3>
              <label>
                <span>Date</span>
                <input v-model="attendanceForm.date" type="date" required>
              </label>
              <label>
                <span>Attendance status</span>
                <select v-model="attendanceForm.status" required>
                  <option value="Present">Present</option>
                  <option value="Absent">Absent</option>
                </select>
              </label>
              <label class="student-record-form-wide">
                <span>Class / subject <small>Optional</small></span>
                <input v-model.trim="attendanceForm.subject" maxlength="120" placeholder="e.g. Web Development">
              </label>
              <p v-if="attendanceFormError" class="student-record-form-error" role="alert">{{ attendanceFormError }}</p>
              <div class="student-record-form-actions">
                <button class="admin-cancel-button" type="button" :disabled="isSavingAttendance" @click="showAttendanceForm = false">
                  Cancel
                </button>
                <button class="admin-approve-button" type="submit" :disabled="isSavingAttendance">
                  {{ isSavingAttendance ? 'Adding…' : 'Save attendance' }}
                </button>
              </div>
            </form>

            <div v-if="isLoadingStudentRecords" class="admin-loading" role="status">
              <span class="admin-spinner" aria-hidden="true"></span>
              Loading attendance…
            </div>
            <template v-else>
              <div v-if="studentAttendancePercent !== null" class="student-attendance-summary">
                <div
                  class="student-attendance-meter"
                  role="meter"
                  aria-label="Recorded student attendance"
                  aria-valuemin="0"
                  aria-valuemax="100"
                  :aria-valuenow="studentAttendancePercent"
                >
                  <span :style="{ width: `${studentAttendancePercent}%` }"></span>
                </div>
                <strong>{{ studentAttendancePercent }}%</strong>
              </div>
              <p v-else class="student-record-note">No attendance percentage is recorded for this student.</p>

              <div v-if="studentAttendanceRecords.length" class="student-attendance-list">
                <article v-for="(record, index) in studentAttendanceRecords" :key="record.id || `${record.date}-${index}`">
                  <div>
                    <strong>{{ record.subject || 'Class session' }}</strong>
                    <span>{{ formatDate(record.date) }}</span>
                  </div>
                  <span class="student-attendance-status">{{ record.status || 'Recorded' }}</span>
                </article>
              </div>
              <p v-else class="student-record-note">
                Detailed attendance history is not available for this student yet.
              </p>
            </template>
          </section>
        </div>

        <section v-if="selectedFee" class="fee-receipt-preview" aria-labelledby="fee-receipt-title">
          <header class="fee-receipt-toolbar">
            <h2>Receipt preview</h2>
            <div>
              <button class="admin-cancel-button" type="button" @click="selectedFee = null">Close preview</button>
              <button class="admin-approve-button" type="button" @click="printFeeReceipt">
                Print / Save as PDF
              </button>
            </div>
          </header>
          <article class="fee-receipt-print">
            <header class="fee-receipt-header">
              <div class="fee-receipt-brand">
                <img src="/img/ithunt-logo.webp?v=webp-logo-20261230" alt="" width="56" height="56">
                <div>
                  <strong>IT HUNT</strong>
                  <p>Software Development Company</p>
                </div>
              </div>
              <div class="fee-receipt-title">
                <h2 id="fee-receipt-title">FEE PAYMENT RECEIPT</h2>
                <span>{{ selectedFee.status || 'Status unavailable' }}</span>
              </div>
            </header>
            <div class="fee-receipt-number">
              <span>Receipt number</span>
              <strong>{{ selectedFee.receiptNo || 'Not recorded' }}</strong>
            </div>
            <dl class="fee-receipt-details">
              <div><dt>Student name</dt><dd>{{ studentName(selectedStudent) }}</dd></div>
              <div><dt>Registration ID</dt><dd>{{ studentIdentifier(selectedStudent) || '—' }}</dd></div>
              <div><dt>Email</dt><dd>{{ selectedStudent.email || '—' }}</dd></div>
              <div><dt>Course</dt><dd>{{ selectedFee.course || selectedStudent.course || '—' }}</dd></div>
              <div><dt>Payment date</dt><dd>{{ formatDate(selectedFee.paymentDate) }}</dd></div>
              <div><dt>Payment method</dt><dd>{{ selectedFee.paymentMode || '—' }}</dd></div>
            </dl>
            <div class="fee-receipt-amount">
              <span>Amount recorded</span>
              <strong>{{ selectedFee.amount || 'Not listed' }}</strong>
            </div>
            <footer>
              Generated from the IT HUNT fee ledger on {{ formatDate(receiptGeneratedAt) }}.
            </footer>
          </article>
        </section>
      </section>
    </template>
    <template v-else>
    <header class="admin-welcome">
      <div>
        <p class="admin-eyebrow"><span></span> IT HUNT administration</p>
        <h1 id="admin-title">{{ activeAdminTab === 'students' ? 'Student management' : 'Employee management' }}</h1>
        <p>{{ activeAdminTab === 'students' ? 'Review applications and manage student registrations.' : 'Create and manage employee portal accounts.' }}</p>
      </div>
      <div class="admin-overview" aria-label="Admission summary">
        <template v-if="activeAdminTab === 'students'">
          <div><strong>{{ pendingAdmissions.length }}</strong><span>Pending review</span></div>
          <div><strong>{{ approvedCount }}</strong><span>Approved</span></div>
        </template>
        <template v-else>
          <div><strong>{{ filteredEmployees.length }}</strong><span>Employees</span></div>
          <div><strong>{{ activeEmployeeCount }}</strong><span>Active</span></div>
        </template>
      </div>
    </header>

    <nav class="admin-tabs" role="tablist" aria-label="Administration sections">
      <button
        id="students-tab"
        type="button"
        role="tab"
        :class="{ active: activeAdminTab === 'students' }"
        :aria-selected="activeAdminTab === 'students'"
        aria-controls="students-panel"
        @click="activeAdminTab = 'students'"
      >
        Students
        <span>{{ students.length }}</span>
      </button>
      <button
        id="employees-tab"
        type="button"
        role="tab"
        :class="{ active: activeAdminTab === 'employees' }"
        :aria-selected="activeAdminTab === 'employees'"
        aria-controls="employees-panel"
        @click="activeAdminTab = 'employees'"
      >
        Employees
        <span>{{ filteredEmployees.length }}</span>
      </button>
    </nav>

    <section v-if="activeAdminTab === 'students'" id="students-panel" class="admin-panel" role="tabpanel" aria-labelledby="students-tab pending-title">
      <header class="admin-panel-header">
        <div>
          <h2 id="pending-title">Pending applications</h2>
          <p>Approval activates the applicant’s existing account.</p>
        </div>
        <label class="admin-search">
          <span class="sr-only">Search applications</span>
          <input v-model.trim="searchQuery" type="search" placeholder="Search name, email or ID">
        </label>
      </header>

      <p v-if="errorMessage" class="admin-alert" role="alert">
        {{ errorMessage }}
        <button type="button" @click="loadAdmissions">Retry</button>
      </p>
      <p v-if="successMessage" class="admin-success" role="status">{{ successMessage }}</p>
      <p v-if="approvalError" class="admin-alert" role="alert">{{ approvalError }}</p>

      <div v-if="isLoading" class="admin-loading" role="status">
        <span class="admin-spinner" aria-hidden="true"></span>
        Loading student registrations…
      </div>
      <div v-else-if="pendingAdmissions.length === 0" class="admin-empty">
        <span aria-hidden="true">✓</span>
        <h3>{{ searchQuery ? 'No matching applications' : 'You’re all caught up' }}</h3>
        <p>{{ searchQuery ? 'Try another name, email address, or registration ID.' : 'There are no student registrations waiting for approval.' }}</p>
      </div>

      <div v-else class="application-list">
        <article
          v-for="admission in pendingAdmissions"
          :key="admissionKey(admission)"
          class="application-card"
        >
          <header class="application-header">
            <div class="applicant-heading">
              <span class="applicant-avatar" aria-hidden="true">{{ initials(admissionName(admission)) }}</span>
              <div>
                <h3>{{ admissionName(admission) }}</h3>
                <p>{{ admission.email || 'No email provided' }}</p>
              </div>
            </div>
            <span class="pending-badge">Pending review</span>
          </header>

          <dl class="application-details">
            <div>
              <dt>Registration ID</dt>
              <dd>{{ admission.registrationNo || admission.registrationNumber || admission.id || '—' }}</dd>
            </div>
            <div>
              <dt>Course</dt>
              <dd>{{ admission.course || admission.track || '—' }}</dd>
            </div>
            <div>
              <dt>Mobile</dt>
              <dd>{{ admission.phone || admission.mobile || '—' }}</dd>
            </div>
            <div>
              <dt>Guardian</dt>
              <dd>{{ admission.fatherName || '—' }}</dd>
            </div>
            <div>
              <dt>Location</dt>
              <dd>{{ [admission.district, admission.state].filter(Boolean).join(', ') || '—' }}</dd>
            </div>
            <div>
              <dt>Submitted</dt>
              <dd>{{ formatDate(admission.createdAt || admission.date) }}</dd>
            </div>
            <div class="application-detail-wide">
              <dt>Address</dt>
              <dd>{{ admission.address || '—' }}</dd>
            </div>
            <div>
              <dt>Fee status</dt>
              <dd>{{ admission.feeStatus || 'Not provided' }}</dd>
            </div>
            <div>
              <dt>Amount recorded</dt>
              <dd>{{ admission.amountPaid || '₹0' }}</dd>
            </div>
          </dl>

          <div class="application-actions">
            <template v-if="confirmingId === admissionKey(admission)">
              <p>Approve this registration and activate the student’s account?</p>
              <button
                class="admin-cancel-button"
                type="button"
                :disabled="approvingId === admissionKey(admission)"
                @click="confirmingId = ''"
              >
                Cancel
              </button>
              <button
                class="admin-approve-button"
                type="button"
                :disabled="approvingId === admissionKey(admission)"
                @click="approve(admission)"
              >
                {{ approvingId === admissionKey(admission) ? 'Approving…' : 'Confirm approval' }}
              </button>
            </template>
            <button
              v-else
              class="admin-approve-button"
              type="button"
              @click="beginApproval(admission)"
            >
              Approve registration <span aria-hidden="true">→</span>
            </button>
          </div>
        </article>
      </div>
    </section>

    <section v-if="activeAdminTab === 'employees'" id="employees-panel" class="admin-panel employee-directory" role="tabpanel" aria-labelledby="employees-tab employee-list-title">
      <header class="admin-panel-header">
        <div>
          <h2 id="employee-list-title">Employee access</h2>
          <p>Create and manage staff accounts for the IT HUNT team.</p>
        </div>
        <button class="admin-approve-button" type="button" @click="toggleEmployeeForm">
          {{ showEmployeeForm ? 'Close form' : 'Add employee' }}
        </button>
      </header>

      <section class="employee-terms-editor" aria-labelledby="employee-terms-editor-title">
        <div class="employee-terms-editor-header">
          <div>
            <p class="admin-eyebrow"><span></span> Required onboarding policy</p>
            <h3 id="employee-terms-editor-title">Employment terms for every employee</h3>
            <p>Edit the draft, save it as a new version, then approve it before employees can acknowledge it.</p>
          </div>
          <span v-if="employeeTermsPolicy" :class="['employee-terms-status', employeeTermsPolicy.approvedAt && !employeeTermsDirty ? 'is-accepted' : 'is-pending']">
            {{ employeeTermsPolicy.approvedAt && !employeeTermsDirty ? `Approved · v${employeeTermsPolicy.version}` : `Draft · v${employeeTermsPolicy.version}` }}
          </span>
        </div>
        <p v-if="employeeTermsError" class="admin-alert" role="alert">{{ employeeTermsError }}</p>
        <p v-if="employeeTermsSuccess" class="admin-success" role="status">{{ employeeTermsSuccess }}</p>
        <div v-if="isLoadingEmployeeTerms" class="admin-loading" role="status">Loading employment terms…</div>
        <template v-else-if="employeeTermsPolicy">
          <label class="employee-terms-editor-field">
            <span>Terms and conditions <small>Plain text · 100–20,000 characters</small></span>
            <textarea v-model="employeeTermsDraft" rows="12" minlength="100" maxlength="20000" required></textarea>
          </label>
          <div class="employee-terms-editor-actions">
            <button class="admin-cancel-button" type="button" :disabled="isSavingEmployeeTerms || !employeeTermsDirty" @click="saveEmployeeTermsDraft">
              {{ isSavingEmployeeTerms ? 'Saving…' : 'Save new draft version' }}
            </button>
            <button class="admin-approve-button" type="button" :disabled="isSavingEmployeeTerms || employeeTermsDirty || Boolean(employeeTermsPolicy.approvedAt)" @click="approveEmployeeTerms">
              {{ isSavingEmployeeTerms ? 'Saving…' : 'Approve terms for acknowledgement' }}
            </button>
          </div>
        </template>
      </section>

      <form v-if="showEmployeeForm" class="employee-form" @submit.prevent="saveEmployee">
        <label>
          <span>Full name</span>
          <input v-model.trim="employeeForm.name" type="text" autocomplete="name" placeholder="Employee name" required>
        </label>
        <label>
          <span>Email address</span>
          <input v-model.trim="employeeForm.email" type="email" autocomplete="email" placeholder="employee@ithunt.com" required>
        </label>
        <label>
          <span>Phone</span>
          <input v-model.trim="employeeForm.phone" type="tel" autocomplete="tel" placeholder="Mobile number">
        </label>
        <label>
          <span>Role</span>
          <select v-model="employeeForm.role" required>
            <option value="teacher">Teacher</option>
            <option value="faculty">Faculty</option>
            <option value="tech-lead">Tech Lead</option>
            <option value="developer">Developer</option>
            <option value="senior-developer">Senior Developer</option>
            <option value="accountant">Accountant</option>
            <option value="staff">Staff</option>
            <option value="intern">Intern</option>
            <option value="admin">Admin</option>
          </select>
        </label>
        <label>
          <span>Designation</span>
          <input v-model.trim="employeeForm.designation" type="text" placeholder="Job title">
        </label>
        <label>
          <span>Joining date</span>
          <input v-model="employeeForm.joiningDate" type="date">
        </label>
        <label>
          <span>Experience</span>
          <input v-model.trim="employeeForm.experience" type="text" placeholder="e.g. 3 years">
        </label>
        <label>
          <span>Previous company</span>
          <input v-model.trim="employeeForm.previousCompany" type="text" placeholder="Previous organization">
        </label>
        <label>
          <span>Salary at joining</span>
          <input v-model.trim="employeeForm.joiningSalary" type="text" inputmode="decimal" placeholder="e.g. ₹25,000">
        </label>
        <label v-if="!editingEmployeeId">
          <span>Password <small>(12 to 72 characters)</small></span>
          <input v-model="employeeForm.password" type="password" autocomplete="new-password" minlength="12" maxlength="72" required>
        </label>
        <div class="employee-form-actions">
          <button class="admin-cancel-button" type="button" :disabled="isSavingEmployee" @click="toggleEmployeeForm">Cancel</button>
          <button class="admin-approve-button" type="submit" :disabled="isSavingEmployee">
            {{ isSavingEmployee ? 'Saving…' : (editingEmployeeId ? 'Update employee' : 'Create employee') }}
          </button>
        </div>
        <p v-if="employeeError" class="admin-alert" role="alert">{{ employeeError }}</p>
        <p v-if="employeeSuccess" class="admin-success" role="status">{{ employeeSuccess }}</p>
      </form>

      <p v-if="employeesError" class="admin-alert" role="alert">
        {{ employeesError }}
        <button type="button" @click="loadEmployees">Retry</button>
      </p>
      <div v-if="isLoadingEmployees" class="admin-loading" role="status">
        <span class="admin-spinner" aria-hidden="true"></span>
        Loading employees…
      </div>
      <div v-else-if="filteredEmployees.length === 0" class="admin-empty">
        <span aria-hidden="true">◎</span>
        <h3>No employee accounts yet</h3>
        <p>Add a staff member to give them secure portal access.</p>
      </div>
      <div v-else class="employee-list">
        <article v-for="employee in filteredEmployees" :key="employee.id || employee.email" class="employee-record">
          <button class="employee-view-button" type="button" :aria-label="`Open ${employee.name || employee.email} details`" title="View details" @click="openEmployeeDetails(employee)">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M2.5 12s3.2-6 9.5-6 9.5 6 9.5 6-3.2 6-9.5 6-9.5-6-9.5-6Z" />
              <circle cx="12" cy="12" r="2.7" />
            </svg>
          </button>
          <div class="employee-person">
            <span class="applicant-avatar" aria-hidden="true">{{ initials(employee.name || employee.email) }}</span>
            <div>
              <h3>{{ employee.name || 'Employee' }}</h3>
              <p>{{ employee.email }}</p>
            </div>
          </div>
          <div class="student-record-detail">
            <span>Role</span>
            <strong>{{ employeeRoleLabel(employee.role) }}</strong>
          </div>
          <div class="student-record-detail">
            <span>Designation</span>
            <strong>{{ employee.designation || '—' }}</strong>
          </div>
          <div class="student-record-detail">
            <span>Status</span>
            <strong>{{ employee.status === 'inactive' || employee.active === false ? 'Inactive' : 'Active' }}</strong>
          </div>
          <div class="employee-actions">
            <button class="student-view-button" type="button" :aria-label="`Edit ${employee.name || employee.email}`" @click="beginEmployeeEdit(employee)">
              Edit
            </button>
            <button class="employee-delete-button" type="button" :disabled="deletingEmployeeId === (employee.id || employee.email)" @click="removeEmployee(employee)">
              {{ deletingEmployeeId === (employee.id || employee.email) ? 'Removing…' : 'Remove' }}
            </button>
          </div>
        </article>
      </div>
    </section>

    <section v-if="activeAdminTab === 'students'" class="admin-panel student-directory" aria-labelledby="student-list-title">
      <header class="admin-panel-header">
        <div>
          <h2 id="student-list-title">Student list</h2>
          <p>All student records, including their enrollment and approval status.</p>
        </div>
        <label class="admin-search">
          <span class="sr-only">Search students</span>
          <input v-model.trim="studentQuery" type="search" placeholder="Search name, email or ID">
        </label>
      </header>

      <p v-if="studentsError" class="admin-alert" role="alert">
        {{ studentsError }}
        <button type="button" @click="loadStudents">Retry</button>
      </p>

      <div v-if="isLoadingStudents" class="admin-loading" role="status">
        <span class="admin-spinner" aria-hidden="true"></span>
        Loading students…
      </div>
      <div v-else-if="filteredStudents.length === 0" class="admin-empty">
        <span aria-hidden="true">⌕</span>
        <h3>{{ studentQuery ? 'No matching students' : 'No student records yet' }}</h3>
        <p>{{ studentQuery ? 'Try another name, email address, or registration ID.' : 'Registered students will appear here.' }}</p>
      </div>
      <div v-else class="student-list">
        <article
          v-for="student in filteredStudents"
          :key="studentKey(student)"
          class="student-record"
        >
          <div class="student-record-heading">
            <span class="applicant-avatar" aria-hidden="true">{{ initials(studentName(student)) }}</span>
            <div>
              <h3>{{ studentName(student) }}</h3>
              <p>{{ student.email || 'No email provided' }}</p>
            </div>
          </div>
          <div class="student-record-detail">
            <span>Registration ID</span>
            <strong>{{ student.registrationNo || student.registrationNumber || student.enrollmentNumber || student.id || '—' }}</strong>
          </div>
          <div class="student-record-detail">
            <span>Course</span>
            <strong>{{ student.course || student.track || '—' }}</strong>
          </div>
          <div class="student-record-detail">
            <span>Mobile</span>
            <strong>{{ student.phone || student.mobile || '—' }}</strong>
          </div>
          <span class="student-status">{{ student.academicStatus || student.status || 'Status unavailable' }}</span>
          <div class="student-record-action">
            <span>Action</span>
            <button
              type="button"
              class="student-view-button"
              :aria-label="`View ${studentName(student)} details`"
              title="View details"
              @click="openStudentDetails(student)"
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M2.5 12s3.2-6 9.5-6 9.5 6 9.5 6-3.2 6-9.5 6-9.5-6-9.5-6Z" />
                <circle cx="12" cy="12" r="2.7" />
              </svg>
            </button>
          </div>
        </article>
      </div>
    </section>
    </template>
  </section>
</template>

<script setup>
import { computed, nextTick, onMounted, reactive, ref } from 'vue';
import {
  addStudentAttendanceRecord,
  addStudentFeeRecord,
  addEmployeeLeaveRecord,
  addEmployeePointRecord,
  addEmployeeSalaryCredit,
  approveEmployeeTermsPolicy,
  approveAdmission,
  createEmployee,
  deleteEmployee,
  getAdmissions,
  getEmployees,
  getEmployeeTermsPolicy,
  getEmployeeWorkforce,
  getStudents,
  getStudentRecords,
  setStudentActive,
  updateStudentTotalFee,
  updateStudent,
  updateEmployee,
  saveEmployeeTermsPolicy
} from '../../utils/authApi.js';

const props = defineProps({
  session: {
    type: Object,
    required: true
  }
});

const emit = defineEmits(['session-expired']);

const todayDate = () => {
  const date = new Date();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
};

const admissions = ref([]);
const isLoading = ref(true);
const activeAdminTab = ref('students');
const students = ref([]);
const isLoadingStudents = ref(true);
const employees = ref([]);
const isLoadingEmployees = ref(true);
const showEmployeeForm = ref(false);
const isSavingEmployee = ref(false);
const editingEmployeeId = ref('');
const deletingEmployeeId = ref('');
const employeeError = ref('');
const employeeSuccess = ref('');
const employeesError = ref('');
const selectedEmployee = ref(null);
const employeeWorkforce = ref(null);
const isLoadingEmployeeWorkforce = ref(false);
const isSavingWorkforceRecord = ref(false);
const employeeWorkforceError = ref('');
const employeeWorkforceActionError = ref('');
const employeeWorkforceActionSuccess = ref('');
const employeeTermsPolicy = ref(null);
const employeeTermsDraft = ref('');
const isLoadingEmployeeTerms = ref(false);
const isSavingEmployeeTerms = ref(false);
const employeeTermsError = ref('');
const employeeTermsSuccess = ref('');
const employeeTermsDirty = computed(() =>
  Boolean(employeeTermsPolicy.value && employeeTermsDraft.value !== employeeTermsPolicy.value.text)
);
const employeeLetterType = ref('');
const showEmployeeLetterPreview = ref(false);
const employeeLetterError = ref('');
const employeeLetterIssuedOn = ref(todayDate());
const employeeForm = reactive({
  name: '',
  email: '',
  phone: '',
  role: 'teacher',
  designation: '',
  joiningDate: '',
  experience: '',
  previousCompany: '',
  joiningSalary: '',
  password: ''
});
const employeeLetterForm = reactive({
  joiningDate: '',
  lastWorkingDate: '',
  compensation: '',
  workLocation: '',
  offerValidUntil: ''
});
const salaryCreditForm = reactive({
  period: todayDate().slice(0, 7),
  creditDate: todayDate(),
  amount: '',
  note: ''
});
const leaveRecordForm = reactive({
  type: 'earned',
  startDate: todayDate(),
  days: '1',
  status: 'approved',
  note: ''
});
const pointRecordForm = reactive({
  type: 'merit',
  category: 'Performance and work quality',
  date: todayDate(),
  points: '',
  note: ''
});
const searchQuery = ref('');
const studentQuery = ref('');
const selectedStudent = ref(null);
const isEditing = ref(false);
const editForm = ref({});
const isSavingStudent = ref(false);
const isUpdatingStatus = ref(false);
const studentActionError = ref('');
const studentActionSuccess = ref('');
const isLoadingStudentRecords = ref(false);
const studentRecordsError = ref('');
const studentFeeRecords = ref([]);
const studentFeeSummary = ref({ totalFee: null, paidAmount: 0, balanceDue: null });
const studentAttendance = ref(null);
const studentAttendanceRecords = ref([]);
const showFeeForm = ref(false);
const isSavingFee = ref(false);
const feeFormError = ref('');
const feeForm = reactive({
  amount: '',
  paymentDate: todayDate(),
  paymentMode: 'UPI',
  status: 'Verified & Paid'
});
const showTotalFeeForm = ref(false);
const isSavingTotalFee = ref(false);
const totalFeeFormError = ref('');
const totalFeeForm = ref('');
const showAttendanceForm = ref(false);
const isSavingAttendance = ref(false);
const attendanceFormError = ref('');
const attendanceForm = reactive({
  date: todayDate(),
  status: 'Present',
  subject: ''
});
const selectedFee = ref(null);
const receiptGeneratedAt = ref('');
const confirmingId = ref('');
const approvingId = ref('');
const errorMessage = ref('');
const studentsError = ref('');
const approvalError = ref('');
const successMessage = ref('');

const normalizedStatus = admission => String(admission.status || '').trim().toLowerCase();
const isApproved = admission => admission.admissionConfirmed === true ||
  ['confirmed', 'active', 'approved'].includes(normalizedStatus(admission));

const pendingAdmissions = computed(() => {
  const query = searchQuery.value.toLowerCase();
  return admissions.value.filter(admission => {
    const status = normalizedStatus(admission);
    if (isApproved(admission) || ['rejected', 'cancelled'].includes(status)) return false;
    if (!query) return true;

    return [
      admission.candidateName,
      admission.fullName,
      admission.email,
      admission.registrationNo,
      admission.registrationNumber,
      admission.id
    ].some(value => String(value || '').toLowerCase().includes(query));
  });
});

const approvedCount = computed(() => admissions.value.filter(isApproved).length);

const filteredStudents = computed(() => {
  const query = studentQuery.value.toLowerCase();
  return students.value.filter(student => !query || [
    student.name,
    student.fullName,
    student.email,
    student.registrationNo,
    student.registrationNumber,
    student.enrollmentNumber,
    student.id
  ].some(value => String(value || '').toLowerCase().includes(query)));
});

const filteredEmployees = computed(() => employees.value);
const activeEmployeeCount = computed(() => employees.value.filter(employee =>
  employee.status !== 'inactive' && employee.active !== false
).length);

const employeeRoleLabel = role => ({
  admin: 'Admin',
  superadmin: 'SuperAdmin',
  teacher: 'Teacher',
  faculty: 'Faculty',
  'tech-lead': 'Tech Lead',
  developer: 'Developer',
  'senior-developer': 'Senior Developer',
  accountant: 'Accountant',
  staff: 'Staff',
  intern: 'Intern'
}[role] || role || 'Employee');

const employeeLetterTitle = computed(() => ({
  experience: 'Experience Letter',
  relieving: 'Relieving Letter',
  'thank-you': 'Thank-you Letter',
  joining: 'Joining Letter',
  offer: 'Offer Letter'
}[employeeLetterType.value] || 'Employee Letter'));
const employeeLetterSubject = computed(() => ({
  experience: 'Employment experience confirmation',
  relieving: 'Relieving from employment',
  'thank-you': 'Thank you for your service',
  joining: 'Confirmation of appointment',
  offer: 'Offer of employment'
}[employeeLetterType.value] || 'Employee correspondence'));
const requiresLastWorkingDate = computed(() =>
  ['experience', 'relieving'].includes(employeeLetterType.value)
);
const requiresCompensation = computed(() => employeeLetterType.value === 'offer');

const studentDetailFields = [
  { label: 'Registration ID', keys: ['registrationNo', 'registrationNumber', 'enrollmentNumber', 'id'] },
  { label: 'Email', keys: ['email'] },
  { label: 'Phone', keys: ['phone', 'mobile'] },
  { label: 'Course', keys: ['course', 'track'] },
  { label: 'Status', keys: ['academicStatus', 'status'] },
  { label: 'Date of birth', keys: ['dob', 'dateOfBirth'] },
  { label: 'Gender', keys: ['gender'] },
  { label: 'Guardian', keys: ['guardianName', 'fatherName'] },
  { label: 'Guardian phone', keys: ['guardianPhone', 'fatherPhone'] },
  { label: 'Qualification', keys: ['qualification'] },
  { label: 'District', keys: ['district'] },
  { label: 'State', keys: ['state'] },
  { label: 'Address', keys: ['address'] },
  { label: 'Registered', keys: ['createdAt', 'date'] }
];

const studentEditFields = [
  { key: 'name', label: 'Full name', type: 'text' },
  { key: 'phone', label: 'Phone', type: 'tel' },
  { key: 'course', label: 'Course', type: 'text' },
  { key: 'dob', label: 'Date of birth', type: 'date' },
  { key: 'gender', label: 'Gender', type: 'text' },
  { key: 'guardianName', label: 'Guardian name', type: 'text' },
  { key: 'guardianPhone', label: 'Guardian phone', type: 'tel' },
  { key: 'qualification', label: 'Qualification', type: 'text' },
  { key: 'district', label: 'District', type: 'text' },
  { key: 'state', label: 'State', type: 'text' },
  { key: 'address', label: 'Address', type: 'textarea' }
];

const selectedStudentDetails = computed(() => {
  if (!selectedStudent.value) return [];
  return studentDetailFields.map(({ label, keys }) => ({
    label,
    value: keys.map(key => selectedStudent.value[key]).find(value => value !== undefined && value !== null && value !== '') || '—'
  }));
});

const admissionKey = admission => String(
  admission.id || admission.registrationNo || admission.registrationNumber || admission.email
);

const admissionName = admission => admission.candidateName || admission.fullName || admission.name || 'Student applicant';
const studentKey = student => String(
  student.id || student.registrationNo || student.registrationNumber || student.enrollmentNumber || student.email
);
const studentName = student => student.name || student.fullName || student.studentName || 'Student';
const studentIdentifier = student => String(
  student.registrationNo || student.registrationNumber || student.enrollmentNumber || student.id || student.email || ''
);
const studentStatus = student => String(student.academicStatus || student.status || '').trim().toLowerCase();
const isStudentActive = student => ['active', 'confirmed', 'approved', 'enrolled'].includes(studentStatus(student));
const canChangeStudentStatus = student => [
  'active', 'confirmed', 'approved', 'enrolled', 'inactive', 'deactivated'
].includes(studentStatus(student));
const studentAttendancePercent = computed(() => {
  const value = Number(studentAttendance.value);
  return studentAttendance.value !== null && studentAttendance.value !== '' &&
    Number.isFinite(value) && value >= 0 && value <= 100
    ? value
    : null;
});

const initials = name => name
  .split(/\s+/)
  .filter(Boolean)
  .slice(0, 2)
  .map(part => part[0].toUpperCase())
  .join('');

const formatDate = value => {
  if (!value) return '—';
  const dateText = String(value);
  const dayFirstDate = dateText.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  const date = dayFirstDate
    ? new Date(Number(dayFirstDate[3]), Number(dayFirstDate[2]) - 1, Number(dayFirstDate[1]))
    : new Date(value);
  return Number.isNaN(date.getTime()) ? String(value) : date.toLocaleDateString();
};

const formatSalary = value => {
  const text = String(value || '').trim();
  if (!text) return '—';
  if (text.includes('₹')) return text;
  const numeric = Number(text.replace(/[^0-9.]/g, ''));
  return Number.isFinite(numeric) && numeric > 0
    ? `₹${numeric.toLocaleString('en-IN')}`
    : text;
};

const loadAdmissions = async () => {
  isLoading.value = true;
  errorMessage.value = '';
  approvalError.value = '';
  try {
    admissions.value = await getAdmissions(props.session.token);
  } catch (error) {
    if (error.status === 401) {
      emit('session-expired');
      return;
    }
    if (error.status === 403) {
      errorMessage.value = 'This dashboard is only available to administrators.';
      return;
    }
    errorMessage.value = error.message || 'Could not load student registrations.';
  } finally {
    isLoading.value = false;
  }
};

const loadStudents = async () => {
  isLoadingStudents.value = true;
  studentsError.value = '';
  try {
    students.value = await getStudents(props.session.token);
  } catch (error) {
    if (error.status === 401) {
      emit('session-expired');
      return;
    }
    if (error.status === 403) {
      studentsError.value = 'This student list is only available to administrators.';
      return;
    }
    studentsError.value = error.message || 'Could not load the student list.';
  } finally {
    isLoadingStudents.value = false;
  }
};

const loadEmployees = async () => {
  isLoadingEmployees.value = true;
  employeesError.value = '';
  try {
    employees.value = await getEmployees(props.session.token);
  } catch (error) {
    if (error.status === 401) {
      emit('session-expired');
      return;
    }
    employeesError.value = error.message || 'Could not load employee accounts.';
  } finally {
    isLoadingEmployees.value = false;
  }
};

const loadEmployeeTerms = async () => {
  isLoadingEmployeeTerms.value = true;
  employeeTermsError.value = '';
  try {
    employeeTermsPolicy.value = await getEmployeeTermsPolicy(props.session.token);
    employeeTermsDraft.value = employeeTermsPolicy.value.text;
  } catch (error) {
    if (error.status === 401) {
      emit('session-expired');
      return;
    }
    employeeTermsError.value = error.message || 'Could not load employee terms.';
  } finally {
    isLoadingEmployeeTerms.value = false;
  }
};

const saveEmployeeTermsDraft = async () => {
  isSavingEmployeeTerms.value = true;
  employeeTermsError.value = '';
  employeeTermsSuccess.value = '';
  try {
    const response = await saveEmployeeTermsPolicy(props.session.token, employeeTermsDraft.value);
    employeeTermsPolicy.value = response.data;
    employeeTermsDraft.value = response.data.text;
    employeeTermsSuccess.value = response.message || 'Terms saved as a new draft version.';
  } catch (error) {
    if (error.status === 401) {
      emit('session-expired');
      return;
    }
    employeeTermsError.value = error.message || 'Could not save employee terms.';
  } finally {
    isSavingEmployeeTerms.value = false;
  }
};

const approveEmployeeTerms = async () => {
  if (
    employeeTermsDirty.value ||
    !employeeTermsPolicy.value ||
    !window.confirm('Approve this exact terms version for mandatory employee acknowledgement?')
  ) return;
  isSavingEmployeeTerms.value = true;
  employeeTermsError.value = '';
  employeeTermsSuccess.value = '';
  try {
    const response = await approveEmployeeTermsPolicy(props.session.token);
    employeeTermsPolicy.value = response.data;
    employeeTermsSuccess.value = response.message || 'Terms approved.';
  } catch (error) {
    if (error.status === 401) {
      emit('session-expired');
      return;
    }
    employeeTermsError.value = error.message || 'Could not approve employee terms.';
  } finally {
    isSavingEmployeeTerms.value = false;
  }
};

const loadEmployeeWorkforce = async employee => {
  const employeeId = employee?.id || employee?.email;
  if (!employeeId) {
    employeeWorkforceError.value = 'This employee does not have a usable account ID.';
    return;
  }
  isLoadingEmployeeWorkforce.value = true;
  employeeWorkforceError.value = '';
  employeeWorkforceActionError.value = '';
  employeeWorkforceActionSuccess.value = '';
  try {
    employeeWorkforce.value = await getEmployeeWorkforce(props.session.token, employeeId);
  } catch (error) {
    if (error.status === 401) {
      emit('session-expired');
      return;
    }
    employeeWorkforceError.value = error.message || 'Could not load this employee’s HR records.';
  } finally {
    isLoadingEmployeeWorkforce.value = false;
  }
};

const saveEmployeeWorkforceRecord = async (saveRecord, successMessage) => {
  const employeeId = selectedEmployee.value?.id || selectedEmployee.value?.email;
  if (!employeeId) {
    employeeWorkforceActionError.value = 'This employee does not have a usable account ID.';
    return;
  }
  isSavingWorkforceRecord.value = true;
  employeeWorkforceActionError.value = '';
  employeeWorkforceActionSuccess.value = '';
  try {
    const response = await saveRecord(employeeId);
    employeeWorkforce.value = response.data;
    employeeWorkforceActionSuccess.value = response.message || successMessage;
  } catch (error) {
    if (error.status === 401) {
      emit('session-expired');
      return;
    }
    employeeWorkforceActionError.value = error.message || 'Could not save this employee record.';
  } finally {
    isSavingWorkforceRecord.value = false;
  }
};

const recordSalaryCredit = () => saveEmployeeWorkforceRecord(
  employeeId => addEmployeeSalaryCredit(props.session.token, employeeId, { ...salaryCreditForm }),
  'Salary credit recorded.'
).then(() => {
  if (!employeeWorkforceActionError.value) {
    salaryCreditForm.amount = '';
    salaryCreditForm.note = '';
  }
});

const recordEmployeeLeave = () => saveEmployeeWorkforceRecord(
  employeeId => addEmployeeLeaveRecord(props.session.token, employeeId, { ...leaveRecordForm }),
  'Leave record saved.'
).then(() => {
  if (!employeeWorkforceActionError.value) {
    leaveRecordForm.days = '1';
    leaveRecordForm.note = '';
  }
});

const recordEmployeePoints = () => saveEmployeeWorkforceRecord(
  employeeId => addEmployeePointRecord(props.session.token, employeeId, { ...pointRecordForm }),
  'Merit/demerit points recorded.'
).then(() => {
  if (!employeeWorkforceActionError.value) {
    pointRecordForm.points = '';
    pointRecordForm.note = '';
  }
});

const formatEmployeeCurrency = value => new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 2
}).format(Number(value) || 0);

const formatWorkforceDays = value => (Number(value) || 0).toFixed(2).replace(/\.?0+$/, '');
const formatWorkforcePoints = value => (Number(value) || 0).toFixed(1).replace(/\.0$/, '');
const formatWorkforcePeriod = value => {
  if (!/^\d{4}-\d{2}$/.test(String(value || ''))) return '—';
  return new Date(`${value}-01T00:00:00`).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' });
};

const resetEmployeeForm = () => {
  employeeForm.name = '';
  employeeForm.email = '';
  employeeForm.phone = '';
  employeeForm.role = 'teacher';
  employeeForm.designation = '';
  employeeForm.joiningDate = '';
  employeeForm.experience = '';
  employeeForm.previousCompany = '';
  employeeForm.joiningSalary = '';
  employeeForm.password = '';
  editingEmployeeId.value = '';
};

const toggleEmployeeForm = () => {
  showEmployeeForm.value = !showEmployeeForm.value;
  employeeError.value = '';
  employeeSuccess.value = '';
  if (!showEmployeeForm.value) resetEmployeeForm();
};

const beginEmployeeEdit = employee => {
  editingEmployeeId.value = employee.id || employee.email;
  employeeForm.name = employee.name || '';
  employeeForm.email = employee.email || '';
  employeeForm.phone = employee.phone || '';
  employeeForm.role = employee.role || 'teacher';
  employeeForm.designation = employee.designation || '';
  employeeForm.joiningDate = employee.joiningDate || '';
  employeeForm.experience = employee.experience || '';
  employeeForm.previousCompany = employee.previousCompany || '';
  employeeForm.joiningSalary = employee.joiningSalary || '';
  employeeForm.password = '';
  employeeError.value = '';
  employeeSuccess.value = '';
  showEmployeeForm.value = true;
};

const openEmployeeDetails = employee => {
  selectedEmployee.value = { ...employee };
  employeeWorkforce.value = null;
  loadEmployeeWorkforce(employee);
  closeEmployeeLetter();
};

const startEmployeeLetter = type => {
  employeeLetterType.value = type;
  showEmployeeLetterPreview.value = false;
  employeeLetterError.value = '';
  const today = todayDate();
  employeeLetterIssuedOn.value = today;
  employeeLetterForm.joiningDate = String(selectedEmployee.value.joiningDate || '').slice(0, 10) || today;
  employeeLetterForm.lastWorkingDate = String(selectedEmployee.value.lastWorkingDate || '').slice(0, 10) || today;
  employeeLetterForm.compensation = selectedEmployee.value.joiningSalary || '';
  employeeLetterForm.workLocation = selectedEmployee.value.workLocation || '';
  employeeLetterForm.offerValidUntil = '';
};

const closeEmployeeLetter = () => {
  employeeLetterType.value = '';
  showEmployeeLetterPreview.value = false;
  employeeLetterError.value = '';
};

const prepareEmployeeLetter = () => {
  employeeLetterError.value = '';
  if (
    requiresLastWorkingDate.value &&
    employeeLetterForm.joiningDate &&
    employeeLetterForm.lastWorkingDate < employeeLetterForm.joiningDate
  ) {
    employeeLetterError.value = 'Last working date cannot be earlier than the joining date.';
    return;
  }
  showEmployeeLetterPreview.value = true;
};

const printEmployeeLetter = async () => {
  await nextTick();
  const clearPrintMode = () => document.body.classList.remove('printing-employee-letter');
  document.body.classList.add('printing-employee-letter');
  window.addEventListener('afterprint', clearPrintMode, { once: true });
  window.print();
};

const saveEmployee = async () => {
  isSavingEmployee.value = true;
  employeeError.value = '';
  employeeSuccess.value = '';
  try {
    const details = {
      name: employeeForm.name,
      email: employeeForm.email,
      phone: employeeForm.phone,
      role: employeeForm.role,
      designation: employeeForm.designation,
      joiningDate: employeeForm.joiningDate,
      experience: employeeForm.experience,
      previousCompany: employeeForm.previousCompany,
      joiningSalary: employeeForm.joiningSalary
    };
    if (editingEmployeeId.value) {
      await updateEmployee(props.session.token, editingEmployeeId.value, details);
      employeeSuccess.value = 'Employee account updated.';
    } else {
      await createEmployee(props.session.token, { ...details, password: employeeForm.password });
      employeeSuccess.value = 'Employee account created.';
    }
    await loadEmployees();
  } catch (error) {
    if (error.status === 401) {
      emit('session-expired');
      return;
    }
    employeeError.value = error.message || 'Could not save the employee account.';
  } finally {
    isSavingEmployee.value = false;
  }
};

const removeEmployee = async employee => {
  const id = employee.id || employee.email;
  if (!id || !window.confirm(`Remove ${employee.name || employee.email} from employee access?`)) return;
  deletingEmployeeId.value = id;
  employeeError.value = '';
  employeeSuccess.value = '';
  try {
    await deleteEmployee(props.session.token, id);
    employeeSuccess.value = 'Employee account removed.';
    await loadEmployees();
  } catch (error) {
    if (error.status === 401) {
      emit('session-expired');
      return;
    }
    employeeError.value = error.message || 'Could not remove the employee account.';
  } finally {
    deletingEmployeeId.value = '';
  }
};

const loadStudentRecords = async student => {
  const id = studentIdentifier(student);
  if (!id) {
    studentRecordsError.value = 'This student has no registration ID, so records cannot be loaded.';
    return;
  }

  isLoadingStudentRecords.value = true;
  studentRecordsError.value = '';
  try {
    const response = await getStudentRecords(props.session.token, id);
    const records = response.data || {};
    studentFeeRecords.value = Array.isArray(records.feeRecords) ? records.feeRecords : [];
    studentFeeSummary.value = {
      totalFee: records.feeSummary?.totalFee ?? null,
      paidAmount: Number(records.feeSummary?.paidAmount) || 0,
      balanceDue: records.feeSummary?.balanceDue ?? null
    };
    studentAttendance.value = records.attendance ?? student.attendance ?? null;
    studentAttendanceRecords.value = Array.isArray(records.attendanceRecords)
      ? records.attendanceRecords
      : [];
  } catch (error) {
    if (error.status === 401) {
      emit('session-expired');
      return;
    }
    studentRecordsError.value = error.message || 'Could not load student fee and attendance records.';
  } finally {
    isLoadingStudentRecords.value = false;
  }
};

const loadSelectedStudentRecords = () => {
  if (selectedStudent.value) loadStudentRecords(selectedStudent.value);
};

const openStudentDetails = async student => {
  selectedStudent.value = { ...student };
  isEditing.value = false;
  studentActionError.value = '';
  studentActionSuccess.value = '';
  selectedFee.value = null;
  studentFeeRecords.value = [];
  studentFeeSummary.value = { totalFee: null, paidAmount: 0, balanceDue: null };
  studentAttendance.value = student.attendance ?? null;
  studentAttendanceRecords.value = [];
  await loadStudentRecords(student);
};

const backToStudentList = () => {
  selectedStudent.value = null;
  isEditing.value = false;
  selectedFee.value = null;
  studentActionError.value = '';
  studentActionSuccess.value = '';
};

const generateFeeReceipt = fee => {
  selectedFee.value = { ...fee };
  receiptGeneratedAt.value = new Date().toISOString();
};

const printFeeReceipt = () => {
  if (!selectedFee.value) return;
  const clearPrintMode = () => document.body.classList.remove('printing-fee-receipt');
  document.body.classList.add('printing-fee-receipt');
  window.addEventListener('afterprint', clearPrintMode, { once: true });
  window.print();
};

const toggleFeeForm = () => {
  showFeeForm.value = !showFeeForm.value;
  feeFormError.value = '';
};

const toggleTotalFeeForm = () => {
  showTotalFeeForm.value = !showTotalFeeForm.value;
  totalFeeFormError.value = '';
  if (showTotalFeeForm.value) {
    totalFeeForm.value = studentFeeSummary.value.totalFee ?? '';
  }
};

const formatMoney = amount => new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 2
}).format(Number(amount) || 0);

const saveStudentTotalFee = async () => {
  const id = studentIdentifier(selectedStudent.value);
  if (!id) {
    totalFeeFormError.value = 'This student has no registration ID, so a total fee cannot be saved.';
    return;
  }

  isSavingTotalFee.value = true;
  totalFeeFormError.value = '';
  try {
    const response = await updateStudentTotalFee(props.session.token, id, Number(totalFeeForm.value));
    const summary = response.data?.feeSummary;
    if (summary) {
      studentFeeSummary.value = {
        totalFee: summary.totalFee ?? null,
        paidAmount: Number(summary.paidAmount) || 0,
        balanceDue: summary.balanceDue ?? null
      };
    }
    showTotalFeeForm.value = false;
    studentActionSuccess.value = 'Total course fee updated.';
  } catch (error) {
    if (error.status === 401) {
      emit('session-expired');
      return;
    }
    totalFeeFormError.value = error.message || 'Could not update the total course fee.';
  } finally {
    isSavingTotalFee.value = false;
  }
};

const saveNewFeeRecord = async () => {
  const id = studentIdentifier(selectedStudent.value);
  if (!id) {
    feeFormError.value = 'This student has no registration ID, so a fee cannot be added.';
    return;
  }

  isSavingFee.value = true;
  feeFormError.value = '';
  try {
    const response = await addStudentFeeRecord(props.session.token, id, { ...feeForm });
    studentFeeRecords.value = [response.data.feeRecord, ...studentFeeRecords.value];
    if (response.data.feeSummary) {
      studentFeeSummary.value = {
        totalFee: response.data.feeSummary.totalFee ?? null,
        paidAmount: Number(response.data.feeSummary.paidAmount) || 0,
        balanceDue: response.data.feeSummary.balanceDue ?? null
      };
    }
    showFeeForm.value = false;
    feeForm.amount = '';
    feeForm.paymentDate = todayDate();
    feeForm.paymentMode = 'UPI';
    feeForm.status = 'Verified & Paid';
    studentActionSuccess.value = `Fee record added. Receipt ${response.data.feeRecord.receiptNo} is ready.`;
  } catch (error) {
    if (error.status === 401) {
      emit('session-expired');
      return;
    }
    feeFormError.value = error.message || 'Could not add the fee record.';
  } finally {
    isSavingFee.value = false;
  }
};

const toggleAttendanceForm = () => {
  showAttendanceForm.value = !showAttendanceForm.value;
  attendanceFormError.value = '';
};

const saveNewAttendanceRecord = async () => {
  const id = studentIdentifier(selectedStudent.value);
  if (!id) {
    attendanceFormError.value = 'This student has no registration ID, so attendance cannot be added.';
    return;
  }

  isSavingAttendance.value = true;
  attendanceFormError.value = '';
  try {
    const response = await addStudentAttendanceRecord(props.session.token, id, { ...attendanceForm });
    const record = response.data?.record;
    studentAttendanceRecords.value = Array.isArray(response.data?.attendanceRecords)
      ? response.data.attendanceRecords
      : record
        ? [...studentAttendanceRecords.value, record]
        : studentAttendanceRecords.value;
    studentAttendance.value = response.data?.attendance ?? studentAttendance.value;
    showAttendanceForm.value = false;
    attendanceForm.date = todayDate();
    attendanceForm.status = 'Present';
    attendanceForm.subject = '';
    studentActionSuccess.value = 'Attendance record added.';
  } catch (error) {
    if (error.status === 401) {
      emit('session-expired');
      return;
    }
    attendanceFormError.value = error.message || 'Could not add the attendance record.';
  } finally {
    isSavingAttendance.value = false;
  }
};

const beginEdit = () => {
  studentActionError.value = '';
  studentActionSuccess.value = '';
  editForm.value = Object.fromEntries(
    studentEditFields.map(({ key }) => [
      key,
      selectedStudent.value[key] || (key === 'name' ? studentName(selectedStudent.value) : '')
    ])
  );
  if (!editForm.value.phone) editForm.value.phone = selectedStudent.value.mobile || '';
  if (!editForm.value.guardianName) editForm.value.guardianName = selectedStudent.value.fatherName || '';
  isEditing.value = true;
};

const cancelEdit = () => {
  isEditing.value = false;
  studentActionError.value = '';
};

const saveStudent = async () => {
  const id = studentIdentifier(selectedStudent.value);
  if (!id) {
    studentActionError.value = 'This student has no registration ID and cannot be updated.';
    return;
  }

  isSavingStudent.value = true;
  studentActionError.value = '';
  studentActionSuccess.value = '';
  try {
    const response = await updateStudent(props.session.token, id, editForm.value);
    const savedStudent = { ...selectedStudent.value, ...response.data, ...editForm.value };
    selectedStudent.value = savedStudent;
    students.value = students.value.map(student =>
      studentKey(student) === studentKey(savedStudent) ? savedStudent : student
    );
    isEditing.value = false;
    studentActionSuccess.value = 'Student details updated.';
  } catch (error) {
    if (error.status === 401) {
      emit('session-expired');
      return;
    }
    studentActionError.value = error.message || 'Could not update student details.';
  } finally {
    isSavingStudent.value = false;
  }
};

const toggleStudentStatus = async () => {
  const id = studentIdentifier(selectedStudent.value);
  if (!id) {
    studentActionError.value = 'This student has no registration ID and cannot be updated.';
    return;
  }

  const active = !isStudentActive(selectedStudent.value);
  isUpdatingStatus.value = true;
  studentActionError.value = '';
  studentActionSuccess.value = '';
  try {
    const response = await setStudentActive(props.session.token, id, active);
    const status = active ? 'ACTIVE' : 'INACTIVE';
    const updatedStudent = {
      ...selectedStudent.value,
      ...response.data,
      active,
      status,
      academicStatus: status
    };
    selectedStudent.value = updatedStudent;
    students.value = students.value.map(student =>
      studentKey(student) === studentKey(updatedStudent) ? updatedStudent : student
    );
    studentActionSuccess.value = `Student account ${active ? 'activated' : 'deactivated'}.`;
  } catch (error) {
    if (error.status === 401) {
      emit('session-expired');
      return;
    }
    studentActionError.value = error.message || 'Could not update student account status.';
  } finally {
    isUpdatingStatus.value = false;
  }
};

const beginApproval = admission => {
  confirmingId.value = admissionKey(admission);
  approvalError.value = '';
  successMessage.value = '';
};

const approve = async admission => {
  const id = admissionKey(admission);
  if (!id) {
    approvalError.value = 'This application has no registration ID and cannot be approved.';
    return;
  }

  approvingId.value = id;
  approvalError.value = '';
  successMessage.value = '';
  try {
    const response = await approveAdmission(props.session.token, id);
    const updatedAdmission = response.data?.admission;
    if (updatedAdmission) {
      admissions.value = admissions.value.map(item =>
        admissionKey(item) === id ? { ...item, ...updatedAdmission } : item
      );
    } else {
      admissions.value = admissions.value.map(item =>
        admissionKey(item) === id ? { ...item, status: 'Confirmed', admissionConfirmed: true } : item
      );
    }
    confirmingId.value = '';
    successMessage.value = `${admissionName(admission)} was approved. Their account is now active.`;
    await loadStudents();
  } catch (error) {
    if (error.status === 401) {
      emit('session-expired');
      return;
    }
    approvalError.value = error.message || 'Could not approve this registration.';
  } finally {
    approvingId.value = '';
  }
};

onMounted(() => {
  loadAdmissions();
  loadStudents();
  loadEmployees();
  loadEmployeeTerms();
});
</script>

<style scoped>
.admin-tabs {
  display: flex;
  gap: 0.5rem;
  margin-bottom: 1.25rem;
  padding: 0.35rem;
  border: 1px solid #dbe8dc;
  border-radius: 14px;
  background: #edf5ec;
}

.admin-tabs button {
  min-height: 48px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.55rem;
  flex: 1;
  padding: 0.65rem 1rem;
  border: 0;
  border-radius: 10px;
  color: #668176;
  background: transparent;
  font: inherit;
  font-weight: 800;
  cursor: pointer;
  transition: color 160ms ease, background 160ms ease, box-shadow 160ms ease;
}

.admin-tabs button.active {
  color: #245c4a;
  background: #fff;
  box-shadow: 0 5px 16px rgba(48, 79, 58, 0.11);
}

.admin-tabs button span {
  min-width: 28px;
  height: 28px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 999px;
  color: #fff;
  background: #78a892;
  font-size: 0.72rem;
}

.admin-tabs button.active span {
  background: #2f9d78;
}

.admin-dashboard {
  width: min(calc(100% - 3rem), 1120px);
  margin: 0 auto;
  padding: clamp(1.5rem, 5vw, 3.5rem) 0 4rem;
}

.admin-welcome {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 1.5rem;
  margin-bottom: 1.5rem;
}

.admin-eyebrow {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin: 0 0 0.55rem;
  color: #71872d;
  font-size: 0.75rem;
  font-weight: 800;
  letter-spacing: 0.1em;
  text-transform: uppercase;
}

.admin-eyebrow span {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #36b78f;
}

.admin-welcome h1 {
  margin: 0;
  color: #1f3b34;
  font-size: clamp(2rem, 5vw, 3.3rem);
  letter-spacing: -0.06em;
}

.admin-welcome > div:first-child > p:last-child {
  margin: 0.55rem 0 0;
  color: #64776f;
  line-height: 1.6;
}

.admin-overview {
  display: flex;
  gap: 0.7rem;
}

.admin-overview div {
  min-width: 116px;
  display: grid;
  gap: 0.2rem;
  padding: 0.8rem 1rem;
  border: 1px solid #dce8c7;
  border-radius: 14px;
  background: rgba(255, 255, 255, 0.78);
}

.admin-overview strong {
  color: #2b765e;
  font-size: 1.35rem;
}

.admin-overview span {
  color: #718278;
  font-size: 0.75rem;
}

.employee-form {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 1rem;
  padding: 1.25rem;
  border-bottom: 1px solid #e4eee5;
  background: #fbfdf8;
}

.employee-form label {
  display: grid;
  gap: 0.45rem;
  color: #46665b;
  font-size: 0.78rem;
  font-weight: 800;
}

.employee-form input,
.employee-form select {
  width: 100%;
  min-height: 44px;
  padding: 0.65rem 0.75rem;
  border: 1px solid #cfe0d2;
  border-radius: 10px;
  color: #213a32;
  background: #fff;
  font: inherit;
}

.employee-form-actions {
  grid-column: 1 / -1;
  display: flex;
  justify-content: flex-end;
  gap: 0.65rem;
}

.employee-form > .admin-alert,
.employee-form > .admin-success {
  grid-column: 1 / -1;
  margin: 0;
}

.employee-terms-editor {
  margin-bottom: 1.25rem;
  padding: 1.25rem;
  border: 1px solid #dfeadf;
  border-radius: 16px;
  background: linear-gradient(145deg, #fff, #f8fbf6);
}

.employee-terms-editor-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 1rem;
  margin-bottom: 1rem;
}

.employee-terms-editor-header h3 {
  margin: 0;
  color: #25473e;
  font-size: 1.1rem;
}

.employee-terms-editor-header p:last-child {
  margin: 0.4rem 0 0;
  color: #718278;
  font-size: 0.84rem;
  line-height: 1.5;
}

.employee-terms-editor-field {
  display: grid;
  gap: 0.5rem;
  color: #46665b;
  font-size: 0.8rem;
  font-weight: 800;
}

.employee-terms-editor-field textarea {
  width: 100%;
  min-height: 220px;
  padding: 0.85rem;
  border: 1px solid #cfe0d2;
  border-radius: 10px;
  color: #263d35;
  background: #fff;
  font: inherit;
  font-weight: 500;
  line-height: 1.55;
  resize: vertical;
}

.employee-terms-editor-actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: 0.65rem;
  margin-top: 0.85rem;
}

.employee-terms-editor-actions button:disabled {
  opacity: 0.55;
  cursor: not-allowed;
}

.employee-terms-status {
  display: inline-flex;
  flex: 0 0 auto;
  align-items: center;
  padding: 0.45rem 0.7rem;
  border: 1px solid #ead8b9;
  border-radius: 999px;
  color: #85602e;
  background: #fff8e9;
  font-size: 0.72rem;
  font-weight: 850;
  text-align: center;
}

.employee-terms-status.is-accepted {
  border-color: #cbe4d1;
  color: #28664d;
  background: #eef8ee;
}

.employee-workforce-admin {
  margin-top: 1.2rem;
  padding: clamp(1rem, 3vw, 1.4rem);
  border: 1px solid #d7e8d9;
  border-radius: 18px;
  background: linear-gradient(145deg, #fff 0%, #f6faf3 100%);
}

.employee-workforce-admin-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 1rem;
  margin-bottom: 1rem;
}

.employee-workforce-admin-header h2 {
  margin: 0;
  color: #25473e;
  font-size: 1.25rem;
}

.employee-workforce-admin-header p:last-child {
  margin: 0.35rem 0 0;
  color: #718278;
  font-size: 0.84rem;
}

.employee-workforce-admin-summary {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 0.7rem;
  margin-bottom: 1rem;
}

.employee-workforce-admin-summary article {
  display: grid;
  align-content: center;
  gap: 0.35rem;
  min-height: 92px;
  padding: 0.85rem;
  border: 1px solid #e0ebe0;
  border-radius: 12px;
  background: #fff;
}

.employee-workforce-admin-summary span,
.employee-workforce-admin-summary small {
  color: #718278;
  font-size: 0.7rem;
}

.employee-workforce-admin-summary strong {
  color: #28664d;
  font-size: 1.05rem;
}

.employee-workforce-entry-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 0.75rem;
}

.employee-workforce-entry-form {
  display: grid;
  align-content: start;
  gap: 0.65rem;
  padding: 1rem;
  border: 1px solid #e0ebe0;
  border-radius: 13px;
  background: #fff;
}

.employee-workforce-entry-form h3,
.employee-workforce-record-grid h3,
.employee-workforce-formula h3 {
  margin: 0;
  color: #315a49;
  font-size: 0.95rem;
}

.employee-workforce-entry-form label {
  display: grid;
  gap: 0.3rem;
  color: #60786c;
  font-size: 0.72rem;
  font-weight: 800;
}

.employee-workforce-entry-form input,
.employee-workforce-entry-form select {
  width: 100%;
  min-height: 38px;
  padding: 0.5rem 0.6rem;
  border: 1px solid #d2e0d2;
  border-radius: 8px;
  color: #263d35;
  background: #fff;
  font: inherit;
  font-size: 0.8rem;
}

.employee-workforce-entry-form button {
  justify-self: start;
  margin-top: 0.2rem;
}

.employee-workforce-entry-form button:disabled {
  opacity: 0.6;
  cursor: wait;
}

.employee-workforce-record-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 0.75rem;
  margin-top: 0.9rem;
}

.employee-workforce-record-grid > section {
  min-width: 0;
  padding: 0.9rem;
  border: 1px solid #e0ebe0;
  border-radius: 12px;
  background: #fff;
}

.employee-workforce-record-grid ul {
  display: grid;
  gap: 0.55rem;
  margin: 0.75rem 0 0;
  padding: 0;
  list-style: none;
}

.employee-workforce-record-grid li {
  display: flex;
  justify-content: space-between;
  gap: 0.45rem;
  color: #65796e;
  font-size: 0.72rem;
  line-height: 1.4;
}

.employee-workforce-record-grid li strong {
  flex: 0 0 auto;
  color: #28664d;
}

.employee-workforce-record-grid p {
  margin: 0.65rem 0 0;
  color: #718278;
  font-size: 0.78rem;
}

.employee-workforce-formula {
  margin-top: 0.9rem;
  padding: 0.9rem;
  border: 1px dashed #cbdccf;
  border-radius: 12px;
  color: #60786c;
  background: #f9fbf7;
  font-size: 0.78rem;
  line-height: 1.55;
}

.employee-workforce-formula p {
  margin: 0.45rem 0 0;
}

.employee-list {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.85rem;
  padding: 1.25rem;
}

.employee-record {
  position: relative;
  display: grid;
  grid-template-columns: minmax(0, 1fr) 0.8fr;
  gap: 0.8rem;
  padding: 1rem;
  border: 1px solid #dfeadf;
  border-radius: 14px;
  background: #fff;
}

.employee-person {
  grid-column: 1 / -1;
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding-right: 2.5rem;
}

.employee-person h3,
.employee-person p {
  margin: 0;
}

.employee-person h3 {
  color: #213a32;
  font-size: 0.95rem;
}

.employee-person p {
  color: #71877f;
  font-size: 0.78rem;
}

.employee-actions {
  grid-column: 1 / -1;
  display: flex;
  justify-content: flex-end;
  gap: 0.55rem;
  align-items: center;
}

.employee-view-button,
.employee-detail-avatar {
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.employee-view-button {
  position: absolute;
  top: 0.75rem;
  right: 0.75rem;
  z-index: 1;
  width: 38px;
  height: 38px;
  padding: 0;
  border: 1px solid #bcd8c5;
  border-radius: 999px;
  color: #377a60;
  background: #f7fbf6;
  cursor: pointer;
}

.employee-view-button svg {
  width: 18px;
  height: 18px;
  fill: none;
  stroke: currentColor;
  stroke-width: 1.7;
}

.employee-detail-page {
  min-height: 520px;
}

.employee-detail-header {
  margin-top: 1.25rem;
  padding: 1.5rem;
  border: 1px solid #dfeadf;
  border-radius: 18px;
  background: linear-gradient(135deg, #fff 0%, #f3f8ed 100%);
}

.employee-detail-person {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.employee-detail-avatar {
  width: 72px;
  height: 72px;
  flex: 0 0 72px;
  border-radius: 50%;
  color: #fff;
  background: linear-gradient(135deg, #55b88e, #2f7f64);
  font-size: 1.25rem;
  font-weight: 850;
}

.employee-detail-person h1,
.employee-detail-person p {
  margin: 0;
}

.employee-detail-person h1 {
  color: #213a32;
  font-size: clamp(1.5rem, 4vw, 2.2rem);
}

.employee-detail-person > div > p:last-child {
  margin-top: 0.35rem;
  color: #71877f;
}

.employee-detail-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 0.85rem;
  margin-top: 1rem;
}

.employee-detail-grid article {
  min-height: 112px;
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 0.5rem;
  padding: 1.1rem;
  border: 1px solid #dfeadf;
  border-radius: 14px;
  background: #fff;
}

.employee-detail-grid span {
  color: #7a9086;
  font-size: 0.76rem;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 0.04em;
}

.employee-detail-grid strong {
  color: #213a32;
  font-size: 0.95rem;
  overflow-wrap: anywhere;
}

.employee-delete-button {
  min-height: 38px;
  padding: 0.55rem 0.8rem;
  border: 1px solid #e4bcbc;
  border-radius: 999px;
  color: #9a4141;
  background: #fffafa;
  font: inherit;
  font-size: 0.78rem;
  font-weight: 800;
  cursor: pointer;
}

.employee-letters {
  margin-top: 1.4rem;
  padding: clamp(1rem, 3vw, 1.5rem);
  border: 1px solid #dfeadf;
  border-radius: 18px;
  background: #fbfdf8;
}

.employee-letters-heading h2 {
  margin: 0;
  color: #25473e;
  font-size: 1.3rem;
}

.employee-letters-heading p:last-child {
  margin: 0.4rem 0 0;
  color: #718278;
  font-size: 0.86rem;
}

.employee-letter-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.6rem;
  margin-top: 1rem;
}

.employee-letter-form {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.9rem;
  margin-top: 1rem;
  padding: 1rem;
  border: 1px solid #dfeadf;
  border-radius: 14px;
  background: #fff;
}

.employee-letter-form h3,
.employee-letter-form > .admin-alert,
.employee-letter-form-actions {
  grid-column: 1 / -1;
}

.employee-letter-form h3 {
  margin: 0;
  color: #25473e;
}

.employee-letter-form label {
  display: grid;
  gap: 0.4rem;
  color: #46665b;
  font-size: 0.78rem;
  font-weight: 800;
}

.employee-letter-form input {
  width: 100%;
  min-height: 44px;
  padding: 0.65rem 0.75rem;
  border: 1px solid #cfe0d2;
  border-radius: 10px;
  color: #213a32;
  background: #fff;
  font: inherit;
}

.admin-dashboard input[type="date"] {
  accent-color: #2f9d78;
  color-scheme: light;
  border-color: #bcd8c5;
  background-color: #fbfdf8;
}

.admin-dashboard input[type="date"]::-webkit-calendar-picker-indicator {
  cursor: pointer;
  filter: invert(43%) sepia(22%) saturate(1034%) hue-rotate(105deg) brightness(91%) contrast(88%);
  opacity: 0.9;
}

.admin-dashboard input[type="date"]:focus {
  border-color: #36b78f;
  outline: 0;
  box-shadow: 0 0 0 3px rgba(54, 183, 143, 0.14);
}

.employee-letter-form-actions,
.employee-letter-modal-actions {
  display: flex;
  justify-content: flex-end;
  gap: 0.65rem;
}

.employee-letter-modal-backdrop {
  position: fixed;
  z-index: 1000;
  inset: 0;
  display: grid;
  place-items: center;
  padding: clamp(0.5rem, 3vw, 2rem);
  background: rgba(18, 38, 31, 0.68);
  backdrop-filter: blur(5px);
}

.employee-letter-modal {
  width: min(100%, 980px);
  max-height: min(94vh, 1050px);
  display: flex;
  flex-direction: column;
  overflow: hidden;
  border: 1px solid #d5e5d7;
  border-radius: 20px;
  background: #f5f8f2;
  box-shadow: 0 28px 90px rgba(12, 31, 23, 0.3);
}

.employee-letter-modal-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  padding: 1rem 1.25rem;
  border-bottom: 1px solid #dce8dc;
  background: #fff;
}

.employee-letter-modal-header .admin-eyebrow {
  margin-bottom: 0.25rem;
  font-size: 0.68rem;
}

.employee-letter-modal-header h2 {
  margin: 0;
  color: #25473e;
  font-size: 1.2rem;
}

.employee-letter-close {
  width: 40px;
  height: 40px;
  flex: 0 0 40px;
  border: 1px solid #d4e2d5;
  border-radius: 50%;
  color: #42675a;
  background: #f6faf4;
  font: inherit;
  font-size: 1.5rem;
  line-height: 1;
  cursor: pointer;
}

.employee-letter-preview-scroll {
  overflow: auto;
  padding: clamp(0.65rem, 2.5vw, 1.5rem);
}

.employee-letter-print {
  width: min(100%, 210mm);
  min-height: 260mm;
  margin: 1.25rem auto 0;
  padding: 20mm 22mm 18mm;
  border: 1px solid #dfe6dc;
  background: #fff;
  box-shadow: 0 14px 38px rgba(37, 71, 62, 0.1);
  color: #252c28;
  font-family: Georgia, "Times New Roman", serif;
  font-size: 11pt;
  line-height: 1.7;
}

.employee-letterhead {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  padding: 0.9rem 1rem;
  border: 1px solid #dfece4;
  border-left: 4px solid #2b765e;
  border-radius: 12px;
  background: linear-gradient(110deg, #f3f8f2 0%, #fff 70%, #f5f8ee 100%);
  font-family: Arial, sans-serif;
}

.employee-letterhead > div {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.employee-letterhead-brand > div {
  display: grid;
  gap: 0.15rem;
}

.employee-letterhead-brand img {
  width: 52px;
  height: 52px;
  flex: 0 0 52px;
  padding: 2px;
  border: 1px solid #dce9df;
  border-radius: 10px;
  background: #fff;
  object-fit: contain;
}

.employee-letterhead strong {
  color: #1f4d3e;
  font-size: 20pt;
  letter-spacing: 0.12em;
}

.employee-letterhead div span {
  color: #5d7468;
  font-size: 9pt;
  font-weight: 650;
  letter-spacing: 0.1em;
  text-transform: uppercase;
}

.employee-letterhead > span {
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  padding: 0.45rem 0.65rem;
  border: 1px solid #d4e5d7;
  border-radius: 999px;
  color: #42675a;
  background: rgba(255, 255, 255, 0.86);
  font-size: 7.5pt;
  font-weight: 700;
  letter-spacing: 0.1em;
  white-space: nowrap;
}

.employee-letterhead > span::before {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: #3a9d73;
  content: "";
}

.employee-letter-rule {
  height: 3px;
  margin: 0.75rem 0 1.8rem;
  border-radius: 999px;
  background: linear-gradient(90deg, #c8a951 0 10%, #398866 10% 100%);
}

.employee-letter-date {
  margin: 0 0 1.7rem;
  text-align: right;
}

.employee-letter-print > h2 {
  margin: 0 0 1.6rem;
  color: #223f34;
  font-family: Arial, sans-serif;
  font-size: 15pt;
  letter-spacing: 0.02em;
  text-align: center;
  text-transform: uppercase;
}

.employee-letter-recipient {
  margin: 0 0 1.2rem;
}

.employee-letter-subject {
  margin: 0 0 1.3rem;
}

.employee-letter-body p {
  margin: 0 0 1rem;
  text-align: justify;
}

.employee-letter-signature {
  display: grid;
  justify-items: start;
  gap: 0.25rem;
  margin-top: 3rem;
  font-family: Arial, sans-serif;
}

.employee-letter-signature p,
.employee-letter-signature span {
  margin: 0;
}

.employee-letter-signature strong {
  margin-top: 1.8rem;
}

.employee-letter-acceptance {
  display: grid;
  gap: 0.5rem;
  margin-top: 2rem;
  padding-top: 0.8rem;
  border-top: 1px solid #c7d2c8;
}

.employee-letter-footer {
  display: flex;
  justify-content: space-between;
  gap: 0.7rem;
  margin-top: 3rem;
  padding-top: 0.6rem;
  border-top: 1px solid #d7dfd7;
  color: #748078;
  font-family: Arial, sans-serif;
  font-size: 8pt;
}

.employee-letter-modal-actions {
  padding: 0.9rem 1.25rem;
  border-top: 1px solid #dce8dc;
  background: #fff;
}

@media (max-width: 760px) {
  .admin-tabs {
    width: 100%;
  }

  .admin-tabs button {
    min-width: 0;
  }

  .employee-form,
  .employee-list {
    grid-template-columns: 1fr;
  }

  .employee-form-actions {
    grid-column: 1;
  }

  .employee-detail-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .employee-terms-editor-header,
  .employee-workforce-admin-header {
    flex-direction: column;
  }

  .employee-workforce-admin-summary {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .employee-workforce-entry-grid,
  .employee-workforce-record-grid {
    grid-template-columns: 1fr;
  }

  .employee-letter-form {
    grid-template-columns: 1fr;
  }

  .employee-letter-form h3,
  .employee-letter-form > .admin-alert,
  .employee-letter-form-actions {
    grid-column: 1;
  }

  .employee-letter-print {
    min-height: auto;
    padding: 1.5rem;
  }

  .employee-letterhead {
    flex-wrap: wrap;
  }

  .employee-letterhead > span {
    margin-left: auto;
  }
}

.admin-panel {
  padding: clamp(1rem, 3vw, 1.6rem);
  border: 1px solid #dce8c7;
  border-radius: 22px;
  background: rgba(255, 255, 255, 0.88);
  box-shadow: 0 18px 48px rgba(73, 104, 67, 0.09);
}

.admin-panel-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  margin-bottom: 1.1rem;
}

.admin-panel-header h2 {
  margin: 0;
  color: #25473e;
  font-size: 1.35rem;
  letter-spacing: -0.04em;
}

.admin-panel-header p {
  margin: 0.35rem 0 0;
  color: #718278;
  font-size: 0.85rem;
}

.admin-search input {
  width: min(100%, 290px);
  min-height: 42px;
  padding: 0.6rem 0.8rem;
  border: 1px solid #d2dec2;
  border-radius: 10px;
  outline: 0;
  color: #263d35;
  background: #fcfdf9;
  font: inherit;
}

.admin-search input:focus {
  border-color: #36b78f;
  box-shadow: 0 0 0 3px rgba(54, 183, 143, 0.13);
}

.application-list {
  display: grid;
  gap: 0.85rem;
}

.application-card {
  padding: clamp(1rem, 2.5vw, 1.4rem);
  border: 1px solid #e0e9d8;
  border-radius: 16px;
  background: #fcfdf9;
}

.application-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 0.8rem;
}

.applicant-heading {
  min-width: 0;
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.applicant-avatar {
  width: 44px;
  height: 44px;
  flex: 0 0 44px;
  display: grid;
  place-items: center;
  border-radius: 14px;
  color: #2b765e;
  background: #e8f4dc;
  font-size: 0.85rem;
  font-weight: 850;
}

.applicant-heading h3 {
  margin: 0;
  color: #2e4b40;
  font-size: 1.05rem;
}

.applicant-heading p {
  margin: 0.25rem 0 0;
  color: #718278;
  font-size: 0.85rem;
  overflow-wrap: anywhere;
}

.pending-badge {
  flex: 0 0 auto;
  padding: 0.35rem 0.65rem;
  border-radius: 999px;
  color: #80600c;
  background: #fff3c4;
  font-size: 0.72rem;
  font-weight: 800;
}

.application-details {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 0.9rem 1.1rem;
  margin: 1.15rem 0;
  padding-top: 1rem;
  border-top: 1px solid #e8eee0;
}

.application-details div {
  min-width: 0;
}

.application-details dt {
  margin-bottom: 0.25rem;
  color: #829087;
  font-size: 0.72rem;
  font-weight: 650;
}

.application-details dd {
  margin: 0;
  color: #36534a;
  font-size: 0.86rem;
  font-weight: 650;
  line-height: 1.45;
  overflow-wrap: anywhere;
}

.application-detail-wide {
  grid-column: 1 / -1;
}

.application-actions {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  flex-wrap: wrap;
  gap: 0.55rem;
  padding-top: 0.85rem;
  border-top: 1px solid #e8eee0;
}

.application-actions p {
  flex: 1 1 100%;
  margin: 0 0 0.25rem;
  color: #496158;
  font-size: 0.85rem;
  font-weight: 700;
  text-align: right;
}

.admin-approve-button,
.admin-cancel-button {
  min-height: 42px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.45rem;
  padding: 0.65rem 0.95rem;
  border: 1px solid #2b9b78;
  border-radius: 999px;
  color: #fff;
  background: #2b9b78;
  font: inherit;
  font-size: 0.85rem;
  font-weight: 750;
  cursor: pointer;
}

.admin-approve-button:hover:not(:disabled) {
  color: #2b765e;
  background: #fff;
}

.admin-cancel-button {
  border-color: #cdddbf;
  color: #42675a;
  background: #f7faef;
}

.admin-cancel-button:hover:not(:disabled) {
  background: #fff;
}

.admin-approve-button:disabled,
.admin-cancel-button:disabled {
  cursor: wait;
  opacity: 0.65;
}

.admin-loading,
.admin-empty {
  min-height: 180px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-direction: column;
  gap: 0.6rem;
  color: #64776f;
  text-align: center;
}

.admin-spinner {
  width: 24px;
  height: 24px;
  border: 3px solid #d5e7cc;
  border-top-color: #31a980;
  border-radius: 50%;
  animation: admin-spin 800ms linear infinite;
}

@keyframes admin-spin {
  to { transform: rotate(360deg); }
}

.admin-empty > span {
  width: 42px;
  height: 42px;
  display: grid;
  place-items: center;
  border-radius: 14px;
  color: #2b765e;
  background: #e8f4dc;
  font-size: 1.25rem;
  font-weight: 900;
}

.admin-empty h3 {
  margin: 0;
  color: #2e4b40;
}

.admin-empty p {
  margin: 0;
  font-size: 0.85rem;
}

.admin-alert,
.admin-success {
  margin: 0 0 0.9rem;
  padding: 0.75rem 1rem;
  border-radius: 11px;
  font-size: 0.85rem;
  line-height: 1.5;
}

.admin-alert {
  color: #923d33;
  background: #fff0ec;
}

.admin-alert button {
  margin-left: 0.5rem;
  border: 0;
  color: inherit;
  background: transparent;
  font: inherit;
  font-weight: 800;
  text-decoration: underline;
  cursor: pointer;
}

.admin-success {
  color: #246548;
  background: #eaf6e7;
}

.student-directory {
  margin-top: 1.25rem;
}

.student-list {
  display: grid;
  gap: 0.65rem;
}

.student-record {
  display: grid;
  grid-template-columns: minmax(180px, 1.4fr) repeat(3, minmax(100px, 1fr)) auto auto;
  align-items: center;
  gap: 1rem;
  padding: 0.85rem;
  border: 1px solid #e0e9d8;
  border-radius: 14px;
  background: #fcfdf9;
}

.student-record-heading {
  min-width: 0;
  display: flex;
  align-items: center;
  gap: 0.7rem;
}

.student-record-heading h3 {
  margin: 0;
  color: #2e4b40;
  font-size: 0.92rem;
}

.student-record-heading p {
  margin: 0.2rem 0 0;
  color: #718278;
  font-size: 0.8rem;
  overflow-wrap: anywhere;
}

.student-record-detail {
  min-width: 0;
  display: grid;
  gap: 0.2rem;
}

.student-record-detail span {
  color: #829087;
  font-size: 0.7rem;
}

.student-record-detail strong {
  color: #36534a;
  font-size: 0.8rem;
  overflow-wrap: anywhere;
}

.student-status {
  justify-self: end;
  padding: 0.35rem 0.6rem;
  border-radius: 999px;
  color: #48604a;
  background: #edf4e5;
  font-size: 0.68rem;
  font-weight: 800;
  text-align: center;
}

.student-record-action {
  display: grid;
  justify-items: end;
  gap: 0.3rem;
}

.student-record-action > span {
  color: #829087;
  font-size: 0.7rem;
}

.student-record-action button {
  width: 36px;
  height: 36px;
  display: grid;
  place-items: center;
  padding: 0;
  border: 1px solid #b9d8bd;
  border-radius: 50%;
  color: #2b765e;
  background: #fff;
  cursor: pointer;
}

.student-record-action button:hover {
  border-color: #2b9b78;
  color: #fff;
  background: #2b9b78;
}

.student-view-button svg {
  width: 19px;
  height: 19px;
  fill: none;
  stroke: currentColor;
  stroke-linecap: round;
  stroke-linejoin: round;
  stroke-width: 1.8;
}

.student-detail-page {
  padding: clamp(1.25rem, 4vw, 2rem);
  border: 1px solid #dce8c7;
  border-radius: 22px;
  background: rgba(255, 255, 255, 0.9);
  box-shadow: 0 18px 48px rgba(73, 104, 67, 0.09);
}

.detail-back-button {
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  margin: 0 0 1.4rem;
  padding: 0;
  border: 0;
  color: #2b765e;
  background: transparent;
  font: inherit;
  font-size: 0.85rem;
  font-weight: 750;
  cursor: pointer;
}

.student-detail-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 1rem;
  margin-bottom: 1.25rem;
}

.student-detail-header .admin-eyebrow {
  margin-bottom: 0.4rem;
}

.student-detail-header h1 {
  margin: 0;
  color: #1f3b34;
  font-size: clamp(1.8rem, 5vw, 2.5rem);
}

.student-detail-header > div > p:last-child {
  margin: 0.35rem 0 0;
  color: #718278;
}

.student-detail-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.55rem;
}

.student-deactivate-button {
  min-height: 42px;
  padding: 0.65rem 0.95rem;
  border: 1px solid #d59b92;
  border-radius: 999px;
  color: #923d33;
  background: #fff0ec;
  font: inherit;
  font-size: 0.85rem;
  font-weight: 750;
  cursor: pointer;
}

.student-deactivate-button:hover:not(:disabled) {
  color: #fff;
  background: #a64e43;
}

.student-deactivate-button:disabled {
  cursor: wait;
  opacity: 0.65;
}

.student-pending-note {
  margin: 0 0 1rem;
  padding: 0.75rem 1rem;
  border-radius: 11px;
  color: #80600c;
  background: #fff3c4;
  font-size: 0.85rem;
  line-height: 1.5;
}

.student-detail-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.75rem;
  margin: 0;
}

.student-detail-grid > div {
  min-width: 0;
  padding: 0.75rem;
  border: 1px solid #e8eee0;
  border-radius: 11px;
  background: #fcfdf9;
}

.student-detail-grid dt {
  margin-bottom: 0.3rem;
  color: #829087;
  font-size: 0.72rem;
}

.student-detail-grid dd {
  margin: 0;
  color: #36534a;
  font-size: 0.86rem;
  font-weight: 650;
  overflow-wrap: anywhere;
}

.student-edit-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.85rem;
}

.student-edit-grid label {
  min-width: 0;
  display: grid;
  align-content: start;
  gap: 0.35rem;
  color: #60736a;
  font-size: 0.78rem;
  font-weight: 700;
}

.student-edit-grid label:last-child {
  grid-column: 1 / -1;
}

.student-edit-grid input,
.student-edit-grid textarea {
  width: 100%;
  min-height: 42px;
  padding: 0.65rem 0.75rem;
  border: 1px solid #d2dec2;
  border-radius: 10px;
  outline: 0;
  color: #263d35;
  background: #fcfdf9;
  font: inherit;
  font-weight: 500;
}

.student-edit-grid textarea {
  resize: vertical;
}

.student-edit-grid input:focus,
.student-edit-grid textarea:focus {
  border-color: #36b78f;
  box-shadow: 0 0 0 3px rgba(54, 183, 143, 0.13);
}

.student-records-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  align-items: start;
  gap: 1rem;
  margin-top: 1.25rem;
}

.student-records-panel {
  min-width: 0;
  margin: 0;
  padding: clamp(1rem, 2.5vw, 1.4rem);
}

.student-record-count {
  min-width: 34px;
  height: 34px;
  display: grid;
  place-items: center;
  border-radius: 50%;
  color: #2b765e;
  background: #eaf4de;
  font-size: 0.8rem;
  font-weight: 800;
}

.student-fee-summary {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 0.6rem;
  margin-bottom: 0.9rem;
}

.student-fee-summary article {
  min-width: 0;
  padding: 0.75rem;
  border: 1px solid #e8eee0;
  border-radius: 11px;
  background: #fcfdf9;
}

.student-fee-summary span {
  display: block;
  margin-bottom: 0.3rem;
  color: #829087;
  font-size: 0.7rem;
}

.student-fee-summary strong {
  display: block;
  overflow-wrap: anywhere;
  color: #2e4b40;
  font-size: 0.9rem;
}

.student-record-header-actions {
  display: flex;
  align-items: center;
  gap: 0.55rem;
}

.add-student-record-button {
  min-height: 38px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.35rem;
  padding: 0.5rem 0.75rem;
  border: 1px solid #2b9b78;
  border-radius: 999px;
  color: #fff;
  background: linear-gradient(120deg, #36b78f, #247b61);
  box-shadow: 0 5px 13px rgba(43, 139, 103, 0.16);
  font: inherit;
  font-size: 0.74rem;
  font-weight: 750;
  white-space: nowrap;
  cursor: pointer;
  transition: transform 160ms ease, box-shadow 160ms ease;
}

.add-student-record-button:hover {
  transform: translateY(-1px);
  box-shadow: 0 8px 17px rgba(43, 139, 103, 0.23);
}

.add-student-record-button > span {
  font-size: 1rem;
  line-height: 1;
}

.student-record-form {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.75rem;
  margin-bottom: 0.9rem;
  padding: 0.9rem;
  border: 1px solid #dce8c7;
  border-radius: 14px;
  background: #f8fbf2;
}

.student-record-form h3 {
  grid-column: 1 / -1;
  margin: 0;
  color: #2e4b40;
  font-size: 0.95rem;
}

.student-record-form label {
  min-width: 0;
  display: grid;
  gap: 0.35rem;
  color: #60736a;
  font-size: 0.73rem;
  font-weight: 700;
}

.student-record-form label span small {
  color: #829087;
  font-weight: 500;
}

.student-record-form input,
.student-record-form select {
  width: 100%;
  min-width: 0;
  min-height: 40px;
  padding: 0.55rem 0.65rem;
  border: 1px solid #d2dec2;
  border-radius: 9px;
  outline: 0;
  color: #263d35;
  background: #fff;
  font: inherit;
  font-weight: 500;
}

.student-record-form input:focus,
.student-record-form select:focus {
  border-color: #36b78f;
  box-shadow: 0 0 0 3px rgba(54, 183, 143, 0.13);
}

.student-record-form-wide,
.student-record-form-error,
.student-record-form-actions {
  grid-column: 1 / -1;
}

.student-record-form-error {
  margin: 0;
  color: #923d33;
  font-size: 0.78rem;
}

.student-record-form-actions {
  display: flex;
  justify-content: flex-end;
  gap: 0.5rem;
}

.student-fee-list {
  display: grid;
  gap: 0.7rem;
}

.student-fee-list article {
  padding: 0.85rem;
  border: 1px solid #e8eee0;
  border-radius: 13px;
  background: #fcfdf9;
}

.student-fee-heading {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 0.75rem;
}

.student-fee-heading h3 {
  margin: 0;
  color: #36534a;
  font-size: 0.9rem;
}

.student-fee-heading p {
  margin: 0.25rem 0 0;
  color: #829087;
  font-size: 0.72rem;
}

.student-fee-status,
.student-attendance-status {
  max-width: 52%;
  padding: 0.3rem 0.55rem;
  border-radius: 999px;
  color: #246548;
  background: #eaf6e7;
  font-size: 0.68rem;
  font-weight: 750;
  text-align: center;
}

.student-fee-details {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 0.6rem;
  margin: 0.8rem 0;
  padding-top: 0.7rem;
  border-top: 1px solid #edf1e4;
}

.student-fee-details > div {
  min-width: 0;
}

.student-fee-details dt {
  margin-bottom: 0.2rem;
  color: #829087;
  font-size: 0.68rem;
}

.student-fee-details dd {
  margin: 0;
  color: #36534a;
  font-size: 0.76rem;
  font-weight: 700;
  overflow-wrap: anywhere;
}

.generate-receipt-button {
  width: 100%;
  min-height: 62px;
  display: grid;
  grid-template-columns: 42px minmax(0, 1fr) 30px;
  align-items: center;
  gap: 0.65rem;
  padding: 0.6rem 0.75rem;
  border: 1px solid #278768;
  border-radius: 14px;
  color: #fff;
  background: linear-gradient(120deg, #36b78f, #247b61);
  box-shadow: 0 8px 18px rgba(43, 139, 103, 0.2);
  font: inherit;
  text-align: left;
  transition: transform 160ms ease, box-shadow 160ms ease, filter 160ms ease;
  cursor: pointer;
}

.generate-receipt-button:hover {
  transform: translateY(-2px);
  box-shadow: 0 12px 24px rgba(43, 139, 103, 0.28);
  filter: saturate(1.08);
}

.generate-receipt-button:focus-visible {
  outline: 3px solid rgba(54, 183, 143, 0.35);
  outline-offset: 3px;
}

.receipt-button-icon {
  width: 40px;
  height: 40px;
  display: grid;
  place-items: center;
  border: 1px solid rgba(255, 255, 255, 0.32);
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.16);
}

.receipt-button-icon svg {
  width: 21px;
  height: 21px;
  fill: none;
  stroke: currentColor;
  stroke-linecap: round;
  stroke-linejoin: round;
  stroke-width: 1.65;
}

.receipt-button-copy {
  min-width: 0;
  display: grid;
  gap: 0.15rem;
}

.receipt-button-copy strong {
  font-size: 0.82rem;
  font-weight: 800;
}

.receipt-button-copy small {
  color: rgba(255, 255, 255, 0.8);
  font-size: 0.68rem;
  font-weight: 500;
}

.receipt-button-arrow {
  width: 28px;
  height: 28px;
  display: grid;
  place-items: center;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.15);
  font-size: 0.9rem;
  font-weight: 800;
}

.student-record-empty {
  min-height: 145px;
}

.student-attendance-summary {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  align-items: center;
  gap: 0.8rem;
  padding: 0.9rem;
  border: 1px solid #e8eee0;
  border-radius: 13px;
  background: #fcfdf9;
}

.student-attendance-meter {
  height: 11px;
  overflow: hidden;
  border-radius: 999px;
  background: #e7eedf;
}

.student-attendance-meter > span {
  height: 100%;
  display: block;
  border-radius: inherit;
  background: linear-gradient(90deg, #f0d95c, #36b78f);
}

.student-attendance-summary > strong {
  color: #2b765e;
  font-size: 1.15rem;
}

.student-attendance-list {
  display: grid;
  gap: 0.2rem;
  margin-top: 0.75rem;
}

.student-attendance-list article {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  padding: 0.7rem 0.2rem;
  border-top: 1px solid #edf1e4;
}

.student-attendance-list article > div {
  display: grid;
  gap: 0.2rem;
}

.student-attendance-list strong {
  color: #36534a;
  font-size: 0.8rem;
}

.student-attendance-list article > div > span {
  color: #829087;
  font-size: 0.72rem;
}

.student-record-note {
  margin: 0.75rem 0 0;
  color: #718278;
  font-size: 0.78rem;
  line-height: 1.55;
}

.fee-receipt-preview {
  margin-top: 1.25rem;
  padding: clamp(1rem, 3vw, 1.5rem);
  border: 1px solid #d5e5ce;
  border-radius: 18px;
  background:
    radial-gradient(circle at 100% 0, rgba(54, 183, 143, 0.1), transparent 16rem),
    #f6f9ef;
}

.fee-receipt-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  margin-bottom: 1rem;
}

.fee-receipt-toolbar h2 {
  margin: 0;
  color: #25473e;
  font-size: 1.1rem;
}

.fee-receipt-toolbar > div {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.fee-receipt-print {
  position: relative;
  isolation: isolate;
  overflow: hidden;
  width: min(100%, 760px);
  margin: 0 auto;
  padding: clamp(1.25rem, 4vw, 2.25rem);
  border: 1px solid #d8e4d1;
  border-radius: 18px;
  color: #243b33;
  background: linear-gradient(180deg, #fff 0%, #fff 78%, #fbfcf8 100%);
  box-shadow: 0 14px 36px rgba(42, 66, 49, 0.1);
  print-color-adjust: exact;
  -webkit-print-color-adjust: exact;
}

.fee-receipt-print::before {
  position: absolute;
  z-index: -1;
  top: 0;
  right: 0;
  left: 0;
  height: 7px;
  background: linear-gradient(90deg, #f0d95c 0 18%, #36b78f 18% 100%);
  content: "";
}

.fee-receipt-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  padding: 0.3rem 0 1.25rem;
  border-bottom: 1px solid #dce8d2;
}

.fee-receipt-brand {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.fee-receipt-brand img {
  width: 52px;
  height: 52px;
  object-fit: contain;
  border-radius: 14px;
  background: #f2f7e9;
}

.fee-receipt-brand strong {
  color: #1f3b34;
  font-size: 1.25rem;
  letter-spacing: 0.07em;
}

.fee-receipt-brand p {
  margin: 0.3rem 0 0;
  color: #718278;
  font-size: 0.72rem;
}

.fee-receipt-title {
  text-align: right;
}

.fee-receipt-title h2 {
  margin: 0;
  color: #2b765e;
  font-size: 0.95rem;
  letter-spacing: 0.06em;
}

.fee-receipt-title span {
  display: inline-block;
  margin-top: 0.45rem;
  padding: 0.3rem 0.55rem;
  border-radius: 999px;
  color: #246548;
  background: #eaf6e7;
  text-transform: uppercase;
  font-size: 0.7rem;
  font-weight: 750;
}

.fee-receipt-number {
  display: flex;
  justify-content: space-between;
  gap: 0.75rem;
  margin-top: 1.1rem;
  padding: 0.8rem 0.95rem;
  border: 1px dashed #cbdcbd;
  border-radius: 11px;
  background: #f7faef;
  font-size: 0.82rem;
}

.fee-receipt-number span {
  color: #718278;
}

.fee-receipt-details {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.7rem;
  margin: 1rem 0;
}

.fee-receipt-details > div {
  min-width: 0;
  padding: 0.75rem;
  border: 1px solid #edf1e8;
  border-radius: 10px;
  background: #fff;
}

.fee-receipt-details dt {
  margin-bottom: 0.25rem;
  color: #829087;
  font-size: 0.72rem;
}

.fee-receipt-details dd {
  margin: 0;
  color: #36534a;
  font-size: 0.86rem;
  font-weight: 650;
  overflow-wrap: anywhere;
}

.fee-receipt-amount {
  display: flex;
  justify-content: space-between;
  gap: 0.75rem;
  margin-top: 1rem;
  padding: 1.05rem 1.1rem;
  border: 1px solid #cfe2c5;
  border-radius: 12px;
  color: #1f3b34;
  background: linear-gradient(100deg, #edf6e7, #f8f6df);
  font-size: 0.84rem;
  font-weight: 700;
}

.fee-receipt-amount strong {
  color: #247b61;
  font-size: 1.3rem;
}

.fee-receipt-print footer {
  margin-top: 2rem;
  padding-top: 0.9rem;
  border-top: 1px solid #e8eee0;
  color: #718278;
  font-size: 0.72rem;
  text-align: center;
}

.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  clip-path: inset(50%);
}

@media (max-width: 760px) {
  .admin-welcome {
    align-items: flex-start;
    flex-direction: column;
  }

  .admin-overview {
    width: 100%;
  }

  .admin-overview div {
    flex: 1;
  }

  .admin-panel-header {
    align-items: stretch;
    flex-direction: column;
  }

  .admin-search input {
    width: 100%;
  }

  .student-record {
    position: relative;
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .student-records-grid {
    grid-template-columns: minmax(0, 1fr);
  }

  .student-record-heading {
    grid-column: 1 / -1;
    padding-right: 2.75rem;
  }

  .student-record-action {
    position: absolute;
    top: 0.75rem;
    right: 0.75rem;
    justify-items: center;
    gap: 0;
  }

  .student-record-action > span {
    display: none;
  }

  .student-detail-header {
    align-items: flex-start;
    flex-direction: column;
  }

  .student-status {
    justify-self: start;
  }

  .application-details {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 560px) {
  .admin-dashboard {
    width: min(calc(100% - 1.5rem), 1120px);
    padding-top: 1.5rem;
  }

  .admin-panel {
    padding: 0.9rem;
    border-radius: 17px;
  }

  .application-card {
    padding: 0.9rem;
  }

  .application-header {
    flex-direction: column;
  }

  .application-details {
    grid-template-columns: minmax(0, 1fr);
  }

  .application-detail-wide {
    grid-column: auto;
  }

  .student-record {
    gap: 0.75rem;
    padding: 0.75rem;
  }

  .student-record-detail strong {
    font-size: 0.76rem;
  }

  .student-fee-details {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .student-fee-summary {
    grid-template-columns: minmax(0, 1fr);
  }

  .student-record-header-actions {
    align-items: center;
    justify-content: flex-end;
    flex-direction: row;
    flex-wrap: wrap;
    gap: 0.35rem;
  }

  .student-record-form {
    grid-template-columns: minmax(0, 1fr);
  }

  .student-record-form h3,
  .student-record-form-wide,
  .student-record-form-error,
  .student-record-form-actions {
    grid-column: auto;
  }

  .student-record-form-actions {
    flex-direction: column-reverse;
  }

  .student-record-form-actions button {
    width: 100%;
  }

  .fee-receipt-toolbar {
    align-items: stretch;
    flex-direction: column;
  }

  .fee-receipt-toolbar > div {
    flex-direction: column;
  }

  .fee-receipt-toolbar button {
    width: 100%;
  }

  .fee-receipt-header {
    flex-direction: column;
  }

  .fee-receipt-title {
    text-align: left;
  }

  .student-detail-grid {
    grid-template-columns: minmax(0, 1fr);
  }

  .student-edit-grid {
    grid-template-columns: minmax(0, 1fr);
  }

  .student-edit-grid label:last-child {
    grid-column: auto;
  }

  .application-actions {
    justify-content: stretch;
  }

  .application-actions > button {
    flex: 1;
  }

  .application-actions p {
    text-align: left;
  }
}

@media (prefers-reduced-motion: reduce) {
  .admin-spinner {
    animation: none;
  }

  .generate-receipt-button {
    transition: none;
  }
}
</style>
