<template>
  <section class="employee-workforce-page" aria-labelledby="employee-workforce-title">
    <div v-if="isLoading" class="employee-workforce-state" role="status">Loading your employee records…</div>

    <section v-else-if="loadError" class="employee-workforce-state employee-workforce-error" role="alert">
      <h1 id="employee-workforce-title">Employee portal</h1>
      <p>{{ loadError }}</p>
      <button type="button" @click="loadEmployeeData">Retry</button>
    </section>

    <template v-else>
      <header class="employee-workforce-header">
        <div>
          <p class="employee-workforce-eyebrow">IT HUNT · Employee portal</p>
          <h1 id="employee-workforce-title">Welcome, {{ session.user.name || 'Employee' }}</h1>
          <p>Your salary credits, leave balance, and review points are private to you and HR.</p>
        </div>
        <span class="employee-workforce-role">{{ session.user.designation || session.user.role }}</span>
      </header>

      <section v-if="!terms?.approved" class="employee-workforce-terms-state" aria-labelledby="terms-state-title">
        <p class="employee-workforce-eyebrow">Mandatory onboarding</p>
        <h2 id="terms-state-title">Employment terms are awaiting HR approval</h2>
        <p>HR is reviewing the current terms. Your workforce records will be available after the approved terms are acknowledged.</p>
      </section>

      <section v-else-if="!termsAccepted" class="employee-workforce-terms" aria-labelledby="terms-title">
        <header>
          <p class="employee-workforce-eyebrow">Required before continuing · Version {{ terms.version }}</p>
          <h2 id="terms-title">Employment terms and conditions</h2>
          <p>Read the approved terms. You can contact HR if you have questions before acknowledging them.</p>
        </header>
        <div class="employee-workforce-terms-copy">{{ terms.text }}</div>
        <p v-if="actionError" class="employee-workforce-error-text" role="alert">{{ actionError }}</p>
        <label class="employee-workforce-acknowledgement">
          <input v-model="acknowledged" type="checkbox">
          <span>I have read these terms and had an opportunity to ask HR questions.</span>
        </label>
        <button
          class="employee-workforce-primary"
          type="button"
          :disabled="!acknowledged || isSavingAcknowledgement"
          @click="acceptTerms"
        >
          {{ isSavingAcknowledgement ? 'Saving acknowledgement…' : 'Acknowledge and continue' }}
        </button>
      </section>

      <template v-else-if="workforce">
        <div class="employee-workforce-summary" aria-label="Your employee records summary">
          <article>
            <span>Salary credited this year</span>
            <strong>{{ formatMoney(workforce.summary.salaryCreditedThisYear) }}</strong>
            <small>{{ workforce.summary.salaryCreditCountThisYear }} recorded credit(s)</small>
          </article>
          <article>
            <span>Leave taken</span>
            <strong>{{ formatDays(workforce.summary.approvedLeaveDaysTaken) }} days</strong>
            <small>Approved leave records</small>
          </article>
          <article>
            <span>Earned leave available</span>
            <strong>{{ formatDays(workforce.summary.earnedLeaveAvailable) }} days</strong>
            <small>{{ formatDays(workforce.summary.earnedLeaveAccrued) }} accrued · {{ formatDays(workforce.summary.earnedLeaveUsed) }} taken · {{ formatDays(workforce.summary.earnedLeaveReserved) }} scheduled</small>
          </article>
          <article>
            <span>Merit points · 12 months</span>
            <strong>{{ formatPoints(workforce.summary.meritPoints) }}</strong>
            <small>Merit points recorded by HR</small>
          </article>
          <article>
            <span>Demerit points · 12 months</span>
            <strong>{{ formatPoints(workforce.summary.demeritPoints) }}</strong>
            <small>Documented deductions</small>
          </article>
          <article>
            <span>Net review points</span>
            <strong>{{ formatPoints(workforce.summary.netPoints) }}</strong>
            <small>{{ reviewGuidance }}</small>
          </article>
        </div>

        <section class="employee-workforce-card" aria-labelledby="salary-history-title">
          <header>
            <div>
              <p class="employee-workforce-eyebrow">Payroll records</p>
              <h2 id="salary-history-title">Salary credits</h2>
            </div>
            <span>Manual records · No payments are initiated here</span>
          </header>
          <div v-if="workforce.salaryCredits.length" class="employee-workforce-table-wrap">
            <table>
              <thead><tr><th>Pay period</th><th>Credit date</th><th>Amount</th><th>Note</th></tr></thead>
              <tbody>
                <tr v-for="credit in workforce.salaryCredits" :key="credit.id">
                  <td>{{ formatPeriod(credit.period) }}</td>
                  <td>{{ formatDate(credit.creditDate) }}</td>
                  <td>{{ formatMoney(credit.amount) }}</td>
                  <td>{{ credit.note || '—' }}</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p v-else class="employee-workforce-empty">No salary credits have been recorded yet.</p>
        </section>

        <section class="employee-workforce-card" aria-labelledby="leave-history-title">
          <header>
            <div>
              <p class="employee-workforce-eyebrow">Time off</p>
              <h2 id="leave-history-title">Leave records</h2>
            </div>
            <span>{{ workforce.summary.earnedLeaveAccrued }} EL days accrued under the draft policy</span>
          </header>
          <div v-if="workforce.leaveRecords.length" class="employee-workforce-table-wrap">
            <table>
              <thead><tr><th>Type</th><th>Date</th><th>Days</th><th>Status</th><th>Note</th></tr></thead>
              <tbody>
                <tr v-for="leave in workforce.leaveRecords" :key="leave.id">
                  <td>{{ leave.type.toUpperCase() }}</td>
                  <td>{{ formatDate(leave.startDate) }}</td>
                  <td>{{ formatDays(leave.days) }}</td>
                  <td><span :class="['employee-workforce-status', `is-${leave.status}`]">{{ leave.status }}</span></td>
                  <td>{{ leave.note || '—' }}</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p v-else class="employee-workforce-empty">No leave records have been recorded yet.</p>
        </section>

        <section class="employee-workforce-card" aria-labelledby="points-title">
          <header>
            <div>
              <p class="employee-workforce-eyebrow">Performance review · Draft guidance</p>
              <h2 id="points-title">Merit and demerit formula</h2>
            </div>
            <span>Human review only · No automatic pay or promotion changes</span>
          </header>
          <div class="employee-workforce-formula-grid">
            <div>
              <h3>Merit points · up to {{ policy.meritMaximumPerQuarter }} per quarter</h3>
              <ul>
                <li v-for="item in policy.meritRubric" :key="item.category">
                  {{ item.category }}: 0–{{ item.maximum }} points
                </li>
              </ul>
            </div>
            <div>
              <h3>Demerit guidance</h3>
              <ul><li v-for="item in policy.demeritGuidance" :key="item">{{ item }}</li></ul>
            </div>
          </div>
          <p class="employee-workforce-formula-note">
            Net points = merit points − demerit points, over the rolling 12-month review period.
            {{ policy.promotionReviewThreshold }}+ points may prompt a promotion review;
            {{ policy.incrementReviewThreshold }}+ may prompt an increment review.
            These are draft review thresholds, not guarantees or automatic decisions.
          </p>
          <div v-if="workforce.meritDemeritRecords.length" class="employee-workforce-table-wrap">
            <table>
              <thead><tr><th>Date</th><th>Type</th><th>Category</th><th>Points</th><th>Reason</th></tr></thead>
              <tbody>
                <tr v-for="entry in workforce.meritDemeritRecords" :key="entry.id">
                  <td>{{ formatDate(entry.date) }}</td>
                  <td><span :class="['employee-workforce-status', `is-${entry.type}`]">{{ entry.type }}</span></td>
                  <td>{{ entry.category }}</td>
                  <td>{{ entry.type === 'demerit' ? '−' : '+' }}{{ formatPoints(entry.points) }}</td>
                  <td>{{ entry.note }}</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p v-else class="employee-workforce-empty">No merit or demerit points have been recorded yet.</p>
        </section>
      </template>
    </template>
  </section>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue';
import { acknowledgeEmployeeTerms, getOwnEmployeeWorkforce } from '../../utils/authApi.js';

const props = defineProps({
  session: {
    type: Object,
    required: true
  }
});

const emit = defineEmits(['session-expired']);
const isLoading = ref(true);
const isSavingAcknowledgement = ref(false);
const loadError = ref('');
const actionError = ref('');
const acknowledged = ref(false);
const terms = ref(null);
const termsAccepted = ref(false);
const workforce = ref(null);
const policy = ref({});

const reviewGuidance = computed(() => {
  if (workforce.value?.summary.promotionReviewRecommended) return 'Promotion review recommended';
  if (workforce.value?.summary.incrementReviewRecommended) return 'Increment review recommended';
  return 'For review, not an automatic decision';
});

const loadEmployeeData = async () => {
  isLoading.value = true;
  loadError.value = '';
  actionError.value = '';
  try {
    const data = await getOwnEmployeeWorkforce(props.session.token);
    terms.value = data.terms;
    termsAccepted.value = data.termsAccepted;
    workforce.value = data.workforce;
    policy.value = data.policy || {};
  } catch (error) {
    if (error.status === 401) {
      emit('session-expired');
      return;
    }
    loadError.value = error.message || 'Could not load your employee records.';
  } finally {
    isLoading.value = false;
  }
};

const acceptTerms = async () => {
  if (!acknowledged.value || !terms.value?.version) return;
  isSavingAcknowledgement.value = true;
  actionError.value = '';
  try {
    await acknowledgeEmployeeTerms(props.session.token, terms.value.version);
    await loadEmployeeData();
  } catch (error) {
    if (error.status === 401) {
      emit('session-expired');
      return;
    }
    actionError.value = error.message || 'Could not record your acknowledgement.';
  } finally {
    isSavingAcknowledgement.value = false;
  }
};

const formatMoney = value => new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 2
}).format(Number(value) || 0);

const formatDays = value => (Number(value) || 0).toFixed(2).replace(/\.?0+$/, '');
const formatPoints = value => (Number(value) || 0).toFixed(1).replace(/\.0$/, '');

const formatDate = value => {
  if (!value) return '—';
  const text = String(value).slice(0, 10);
  const date = /^\d{4}-\d{2}-\d{2}$/.test(text)
    ? new Date(`${text}T00:00:00`)
    : new Date(value);
  return Number.isNaN(date.getTime()) ? text : date.toLocaleDateString('en-IN');
};

const formatPeriod = value => {
  if (!/^\d{4}-\d{2}$/.test(String(value || ''))) return '—';
  return new Date(`${value}-01T00:00:00`).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' });
};

onMounted(loadEmployeeData);
</script>

<style scoped>
.employee-workforce-page {
  width: min(calc(100% - 3rem), 1120px);
  margin: 2rem auto 4rem;
  color: #233d33;
}

.employee-workforce-header,
.employee-workforce-card,
.employee-workforce-terms,
.employee-workforce-terms-state,
.employee-workforce-state {
  border: 1px solid #dce8dc;
  border-radius: 20px;
  background: #fff;
  box-shadow: 0 16px 42px rgba(37, 71, 62, 0.07);
}

.employee-workforce-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1.5rem;
  padding: clamp(1.25rem, 4vw, 2rem);
  background: linear-gradient(125deg, #fff, #f1f8ef);
}

.employee-workforce-header h1,
.employee-workforce-card h2,
.employee-workforce-terms h2,
.employee-workforce-terms-state h2 {
  margin: 0;
  color: #21483a;
}

.employee-workforce-header h1 {
  font-size: clamp(1.6rem, 4vw, 2.4rem);
  letter-spacing: -0.05em;
}

.employee-workforce-header p:last-child {
  margin: 0.55rem 0 0;
  color: #687d72;
}

.employee-workforce-eyebrow {
  margin: 0 0 0.35rem;
  color: #398866;
  font-size: 0.72rem;
  font-weight: 850;
  letter-spacing: 0.12em;
  text-transform: uppercase;
}

.employee-workforce-role {
  padding: 0.55rem 0.8rem;
  border: 1px solid #d2e6d5;
  border-radius: 999px;
  color: #34775b;
  background: #f3faf2;
  font-size: 0.8rem;
  font-weight: 800;
  text-transform: capitalize;
}

.employee-workforce-summary {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 0.9rem;
  margin: 1rem 0;
}

.employee-workforce-summary article {
  display: grid;
  align-content: start;
  gap: 0.45rem;
  min-height: 120px;
  padding: 1rem;
  border: 1px solid #dce8dc;
  border-radius: 16px;
  background: #fff;
}

.employee-workforce-summary span,
.employee-workforce-summary small {
  color: #718278;
  font-size: 0.78rem;
}

.employee-workforce-summary strong {
  color: #28664d;
  font-size: 1.4rem;
}

.employee-workforce-card {
  margin-top: 1rem;
  padding: clamp(1rem, 3vw, 1.5rem);
}

.employee-workforce-card > header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  margin-bottom: 1rem;
}

.employee-workforce-card > header > span {
  color: #718278;
  font-size: 0.78rem;
  text-align: right;
}

.employee-workforce-table-wrap {
  overflow-x: auto;
}

.employee-workforce-table-wrap table {
  width: 100%;
  border-collapse: collapse;
  text-align: left;
}

.employee-workforce-table-wrap th,
.employee-workforce-table-wrap td {
  padding: 0.7rem 0.6rem;
  border-bottom: 1px solid #e8eee8;
  font-size: 0.83rem;
  vertical-align: top;
}

.employee-workforce-table-wrap th {
  color: #688073;
  font-size: 0.7rem;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.employee-workforce-empty {
  margin: 0;
  padding: 1rem;
  border-radius: 12px;
  color: #718278;
  background: #f7faf6;
}

.employee-workforce-status {
  display: inline-flex;
  padding: 0.2rem 0.5rem;
  border-radius: 999px;
  color: #42675a;
  background: #edf5ec;
  font-size: 0.72rem;
  font-weight: 800;
  text-transform: capitalize;
}

.employee-workforce-status.is-approved,
.employee-workforce-status.is-merit {
  color: #28664d;
  background: #e7f5eb;
}

.employee-workforce-status.is-pending,
.employee-workforce-status.is-demerit {
  color: #8a5a26;
  background: #fff3df;
}

.employee-workforce-formula-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 1rem;
}

.employee-workforce-formula-grid > div {
  padding: 1rem;
  border: 1px solid #e3ebe2;
  border-radius: 14px;
  background: #f9fbf7;
}

.employee-workforce-formula-grid h3 {
  margin: 0 0 0.65rem;
  color: #315a49;
  font-size: 0.95rem;
}

.employee-workforce-formula-grid ul {
  display: grid;
  gap: 0.4rem;
  margin: 0;
  padding-left: 1.1rem;
  color: #64776f;
  font-size: 0.84rem;
  line-height: 1.5;
}

.employee-workforce-formula-note {
  margin: 1rem 0 0;
  color: #66776f;
  font-size: 0.84rem;
  line-height: 1.6;
}

.employee-workforce-terms,
.employee-workforce-terms-state,
.employee-workforce-state {
  margin-top: 1rem;
  padding: clamp(1rem, 3vw, 1.5rem);
}

.employee-workforce-terms > header p:last-child,
.employee-workforce-terms-state > p:last-child {
  color: #687d72;
  line-height: 1.6;
}

.employee-workforce-terms-copy {
  max-height: 420px;
  overflow: auto;
  margin: 1rem 0;
  padding: 1rem;
  border: 1px solid #e2ebe2;
  border-radius: 12px;
  color: #3c5147;
  background: #f9fbf7;
  font-size: 0.88rem;
  line-height: 1.65;
  white-space: pre-line;
}

.employee-workforce-acknowledgement {
  display: flex;
  align-items: flex-start;
  gap: 0.65rem;
  margin: 1rem 0;
  color: #425b4e;
  font-size: 0.88rem;
  line-height: 1.5;
}

.employee-workforce-acknowledgement input {
  width: 18px;
  height: 18px;
  flex: 0 0 18px;
  accent-color: #34775b;
}

.employee-workforce-primary,
.employee-workforce-state button {
  min-height: 44px;
  padding: 0.65rem 1rem;
  border: 0;
  border-radius: 10px;
  color: #fff;
  background: #34775b;
  font: inherit;
  font-weight: 800;
  cursor: pointer;
}

.employee-workforce-primary:disabled {
  opacity: 0.55;
  cursor: not-allowed;
}

.employee-workforce-error,
.employee-workforce-error-text {
  color: #9a4141;
}

.employee-workforce-error-text {
  font-size: 0.88rem;
}

@media (max-width: 760px) {
  .employee-workforce-page {
    width: min(calc(100% - 1.25rem), 1120px);
    margin-top: 1rem;
  }

  .employee-workforce-header,
  .employee-workforce-card > header {
    align-items: flex-start;
    flex-direction: column;
  }

  .employee-workforce-summary,
  .employee-workforce-formula-grid {
    grid-template-columns: 1fr;
  }

  .employee-workforce-card > header > span {
    text-align: left;
  }

  .employee-workforce-table-wrap table {
    min-width: 620px;
  }
}
</style>
