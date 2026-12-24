<template>
  <section class="dashboard" aria-labelledby="dashboard-title">
    <div v-if="isLoading" class="dashboard-loading" role="status">
      <span class="dashboard-spinner" aria-hidden="true"></span>
      Loading your dashboard…
    </div>

    <template v-else>
      <header class="dashboard-welcome">
        <div>
          <p class="dashboard-eyebrow"><span></span> Your IT HUNT account</p>
          <h1 id="dashboard-title">Welcome, {{ profile.name || 'Learner' }}</h1>
          <p>Manage your personal information and keep your learning profile up to date.</p>
        </div>
        <button class="dashboard-project-link" type="button" @click="$emit('open-project-form')">
          NIELIT project form <span aria-hidden="true">→</span>
        </button>
      </header>

      <p v-if="loadError" class="dashboard-notice dashboard-error" role="alert">
        {{ loadError }}
        <button type="button" @click="loadProfile">Retry</button>
      </p>

      <div class="dashboard-summary" aria-label="Account overview">
        <article class="summary-card">
          <span class="summary-icon" aria-hidden="true">✦</span>
          <div>
            <p>Learning path</p>
            <strong>{{ profile.course || 'Not assigned' }}</strong>
          </div>
        </article>
        <article class="summary-card">
          <span class="summary-icon" aria-hidden="true">#</span>
          <div>
            <p>Registration ID</p>
            <strong>{{ profile.registrationNo || profile.userId || 'Not available' }}</strong>
          </div>
        </article>
        <article class="summary-card">
          <span class="summary-icon" aria-hidden="true">✓</span>
          <div>
            <p>Account status</p>
            <strong>{{ profile.verified === false ? 'Pending approval' : 'Active' }}</strong>
          </div>
        </article>
      </div>

      <section class="profile-card" aria-labelledby="profile-title">
        <header class="profile-card-header">
          <div>
            <p class="dashboard-eyebrow">Personal information</p>
            <h2 id="profile-title">Your profile</h2>
          </div>
          <button
            v-if="!isEditing"
            class="profile-edit-button"
            type="button"
            @click="startEditing"
          >
            Edit details
          </button>
        </header>

        <p v-if="saveError" class="dashboard-notice dashboard-error" role="alert">{{ saveError }}</p>
        <p v-if="saveSuccess" class="dashboard-notice dashboard-success" role="status">{{ saveSuccess }}</p>

        <form v-if="isEditing" class="profile-form" @submit.prevent="saveProfile">
          <label class="profile-field">
            <span>Full name</span>
            <input v-model.trim="profile.name" autocomplete="name" required>
          </label>
          <label class="profile-field">
            <span>Email address <small>Cannot be changed here</small></span>
            <input :value="profile.email" type="email" autocomplete="email" disabled>
          </label>
          <label class="profile-field">
            <span>Mobile number</span>
            <input v-model.trim="profile.phone" type="tel" autocomplete="tel" inputmode="tel">
          </label>
          <label class="profile-field">
            <span>District / city</span>
            <input v-model.trim="profile.district" autocomplete="address-level2">
          </label>
          <label class="profile-field profile-field-wide">
            <span>Residential address</span>
            <textarea v-model.trim="profile.address" autocomplete="street-address" rows="2"></textarea>
          </label>
          <label class="profile-field">
            <span>Gender</span>
            <select v-model="profile.gender">
              <option value="">Prefer not to say</option>
              <option value="Female">Female</option>
              <option value="Male">Male</option>
              <option value="Other">Other</option>
            </select>
          </label>
          <label class="profile-field">
            <span>Date of birth</span>
            <input v-model="profile.dob" type="date" autocomplete="bday">
          </label>
          <label class="profile-field">
            <span>Guardian name</span>
            <input v-model.trim="profile.guardianName" autocomplete="off">
          </label>
          <label class="profile-field">
            <span>Guardian phone</span>
            <input v-model.trim="profile.guardianPhone" type="tel" inputmode="tel">
          </label>
          <label class="profile-field profile-field-wide">
            <span>About you</span>
            <textarea v-model.trim="profile.bio" rows="3" maxlength="500" placeholder="A short introduction (optional)"></textarea>
          </label>
          <div class="profile-form-actions profile-field-wide">
            <button class="profile-cancel-button" type="button" :disabled="isSaving" @click="cancelEditing">
              Cancel
            </button>
            <button class="profile-save-button" type="submit" :disabled="isSaving">
              {{ isSaving ? 'Saving…' : 'Save changes' }}
            </button>
          </div>
        </form>

        <dl v-else class="profile-details">
          <div class="profile-detail">
            <dt>Full name</dt>
            <dd>{{ profile.name || 'Not provided' }}</dd>
          </div>
          <div class="profile-detail">
            <dt>Email address</dt>
            <dd>{{ profile.email || 'Not provided' }}</dd>
          </div>
          <div class="profile-detail">
            <dt>Mobile number</dt>
            <dd>{{ profile.phone || 'Not provided' }}</dd>
          </div>
          <div class="profile-detail">
            <dt>District / city</dt>
            <dd>{{ profile.district || 'Not provided' }}</dd>
          </div>
          <div class="profile-detail profile-detail-wide">
            <dt>Residential address</dt>
            <dd>{{ profile.address || 'Not provided' }}</dd>
          </div>
          <div class="profile-detail">
            <dt>Gender</dt>
            <dd>{{ profile.gender || 'Not provided' }}</dd>
          </div>
          <div class="profile-detail">
            <dt>Date of birth</dt>
            <dd>{{ profile.dob || 'Not provided' }}</dd>
          </div>
          <div class="profile-detail">
            <dt>Guardian name</dt>
            <dd>{{ profile.guardianName || 'Not provided' }}</dd>
          </div>
          <div class="profile-detail">
            <dt>Guardian phone</dt>
            <dd>{{ profile.guardianPhone || 'Not provided' }}</dd>
          </div>
          <div class="profile-detail profile-detail-wide">
            <dt>About you</dt>
            <dd>{{ profile.bio || 'Add a short introduction using Edit details.' }}</dd>
          </div>
        </dl>
      </section>
    </template>
  </section>
</template>

<script setup>
import { onMounted, reactive, ref } from 'vue';
import { getStudentProfile, updateStudentProfile } from '../../utils/authApi.js';

const props = defineProps({
  session: {
    type: Object,
    required: true
  }
});

const emit = defineEmits(['open-project-form', 'profile-updated', 'session-expired']);

const profile = reactive({
  name: props.session.user.name || '',
  email: props.session.user.email || '',
  phone: props.session.user.phone || '',
  address: '',
  district: '',
  gender: '',
  dob: '',
  guardianName: '',
  guardianPhone: '',
  bio: '',
  course: props.session.user.course || '',
  registrationNo: props.session.user.registrationNo || '',
  userId: props.session.user.userId || '',
  verified: props.session.user.verified
});

const isLoading = ref(true);
const isEditing = ref(false);
const isSaving = ref(false);
const loadError = ref('');
const saveError = ref('');
const saveSuccess = ref('');
let savedProfile = { ...profile };

const syncProfile = (record) => {
  Object.assign(profile, {
    name: record.name || record.fullName || record.candidateName || profile.name,
    email: record.email || profile.email,
    phone: record.phone || record.mobile || profile.phone,
    address: record.address ?? profile.address,
    district: record.district ?? profile.district,
    gender: record.gender ?? profile.gender,
    dob: record.dob ?? profile.dob,
    guardianName: record.guardianName || record.fatherName || profile.guardianName,
    guardianPhone: record.guardianPhone ?? profile.guardianPhone,
    bio: record.bio ?? profile.bio,
    course: record.course || profile.course,
    registrationNo: record.registrationNo || profile.registrationNo,
    userId: record.userId || profile.userId,
    verified: record.verified ?? profile.verified
  });
  savedProfile = { ...profile };
};

const loadProfile = async () => {
  isLoading.value = true;
  loadError.value = '';
  try {
    const record = await getStudentProfile(props.session.token);
    syncProfile(record || {});
    emit('profile-updated', { ...profile });
  } catch (error) {
    if (error.status === 401) {
      emit('session-expired');
      return;
    }
    loadError.value = error.message || 'Could not load your profile.';
  } finally {
    isLoading.value = false;
  }
};

const startEditing = () => {
  saveError.value = '';
  saveSuccess.value = '';
  isEditing.value = true;
};

const cancelEditing = () => {
  Object.assign(profile, savedProfile);
  saveError.value = '';
  isEditing.value = false;
};

const saveProfile = async () => {
  isSaving.value = true;
  saveError.value = '';
  saveSuccess.value = '';
  const details = {
    email: profile.email,
    name: profile.name,
    fullName: profile.name,
    candidateName: profile.name,
    phone: profile.phone,
    mobile: profile.phone,
    address: profile.address,
    district: profile.district,
    gender: profile.gender,
    dob: profile.dob,
    guardianName: profile.guardianName,
    guardianPhone: profile.guardianPhone,
    bio: profile.bio
  };

  try {
    const response = await updateStudentProfile(props.session.token, details);
    syncProfile(response.data || details);
    emit('profile-updated', { ...profile });
    isEditing.value = false;
    saveSuccess.value = response.message || 'Your profile was updated.';
  } catch (error) {
    if (error.status === 401) {
      emit('session-expired');
      return;
    }
    saveError.value = error.message || 'Could not save your profile.';
  } finally {
    isSaving.value = false;
  }
};

onMounted(loadProfile);
</script>

<style scoped>
.dashboard {
  width: min(calc(100% - 3rem), 1120px);
  margin: 0 auto;
  padding: clamp(1.5rem, 5vw, 3.5rem) 0 4rem;
}

.dashboard-loading {
  min-height: 55vh;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.8rem;
  color: #527367;
  font-weight: 700;
}

.dashboard-spinner {
  width: 23px;
  height: 23px;
  border: 3px solid #d5e7cc;
  border-top-color: #31a980;
  border-radius: 50%;
  animation: dashboard-spin 800ms linear infinite;
}

@keyframes dashboard-spin {
  to { transform: rotate(360deg); }
}

.dashboard-welcome {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1.5rem;
  margin-bottom: 1.75rem;
}

.dashboard-eyebrow {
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

.dashboard-eyebrow span {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #36b78f;
}

.dashboard-welcome h1 {
  margin: 0;
  color: #1f3b34;
  font-size: clamp(2rem, 5vw, 3.4rem);
  letter-spacing: -0.06em;
}

.dashboard-welcome > div > p:last-child {
  margin: 0.55rem 0 0;
  color: #64776f;
  line-height: 1.6;
}

.dashboard-project-link,
.profile-edit-button,
.profile-save-button,
.profile-cancel-button {
  min-height: 44px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.55rem;
  padding: 0.65rem 1rem;
  border-radius: 999px;
  font: inherit;
  font-weight: 750;
  cursor: pointer;
}

.dashboard-project-link,
.profile-save-button {
  border: 1px solid #2b9b78;
  color: #fff;
  background: linear-gradient(135deg, #36b78f, #2b9b78);
}

.dashboard-summary {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 0.9rem;
  margin-bottom: 1.25rem;
}

.summary-card {
  min-width: 0;
  display: flex;
  align-items: center;
  gap: 0.8rem;
  padding: 1.1rem;
  border: 1px solid #dce8c7;
  border-radius: 16px;
  background: rgba(255, 255, 255, 0.78);
}

.summary-icon {
  width: 42px;
  height: 42px;
  flex: 0 0 42px;
  display: grid;
  place-items: center;
  border-radius: 13px;
  color: #2b8866;
  background: #eaf4de;
  font-size: 1.15rem;
  font-weight: 850;
}

.summary-card p {
  margin: 0 0 0.25rem;
  color: #718278;
  font-size: 0.75rem;
}

.summary-card strong {
  display: block;
  overflow: hidden;
  color: #2e4b40;
  font-size: 0.9rem;
  text-overflow: ellipsis;
}

.profile-card {
  padding: clamp(1.15rem, 3vw, 2rem);
  border: 1px solid #dce8c7;
  border-radius: 22px;
  background: rgba(255, 255, 255, 0.88);
  box-shadow: 0 18px 48px rgba(73, 104, 67, 0.09);
}

.profile-card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  padding-bottom: 1.2rem;
  border-bottom: 1px solid #e8eee0;
}

.profile-card-header h2 {
  margin: 0;
  color: #25473e;
  font-size: 1.4rem;
  letter-spacing: -0.04em;
}

.profile-card-header .dashboard-eyebrow {
  margin-bottom: 0.3rem;
}

.profile-edit-button,
.profile-cancel-button {
  border: 1px solid #cdddbf;
  color: #42675a;
  background: #f7faef;
}

.profile-details,
.profile-form {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 1.1rem 1.5rem;
  margin: 0;
  padding-top: 1.35rem;
}

.profile-detail {
  min-width: 0;
}

.profile-detail dt {
  margin-bottom: 0.35rem;
  color: #829087;
  font-size: 0.77rem;
  font-weight: 650;
}

.profile-detail dd {
  margin: 0;
  color: #2e4b40;
  font-size: 0.95rem;
  font-weight: 650;
  line-height: 1.5;
  overflow-wrap: anywhere;
}

.profile-detail-wide,
.profile-field-wide {
  grid-column: 1 / -1;
}

.profile-form {
  align-items: start;
}

.profile-field {
  min-width: 0;
  display: grid;
  gap: 0.4rem;
  color: #496158;
  font-size: 0.8rem;
  font-weight: 700;
}

.profile-field small {
  color: #87958a;
  font-size: 0.7rem;
  font-weight: 500;
}

.profile-field input,
.profile-field select,
.profile-field textarea {
  width: 100%;
  min-width: 0;
  min-height: 44px;
  padding: 0.65rem 0.75rem;
  border: 1px solid #d2dec2;
  border-radius: 10px;
  outline: 0;
  color: #263d35;
  background: #fcfdf9;
  font: inherit;
  font-size: 0.9rem;
}

.profile-field textarea {
  resize: vertical;
}

.profile-field input:focus,
.profile-field select:focus,
.profile-field textarea:focus {
  border-color: #36b78f;
  box-shadow: 0 0 0 3px rgba(54, 183, 143, 0.13);
}

.profile-field input:disabled {
  color: #718278;
  background: #f1f5ea;
}

.profile-form-actions {
  display: flex;
  justify-content: flex-end;
  gap: 0.65rem;
  padding-top: 0.25rem;
}

.profile-save-button:disabled,
.profile-cancel-button:disabled {
  cursor: wait;
  opacity: 0.65;
}

.dashboard-notice {
  margin: 0 0 1rem;
  padding: 0.75rem 1rem;
  border-radius: 11px;
  font-size: 0.85rem;
  line-height: 1.5;
}

.dashboard-error {
  color: #923d33;
  background: #fff0ec;
}

.dashboard-error button {
  margin-left: 0.6rem;
  border: 0;
  color: inherit;
  background: transparent;
  font: inherit;
  font-weight: 800;
  text-decoration: underline;
  cursor: pointer;
}

.dashboard-success {
  color: #246548;
  background: #eaf6e7;
}

@media (max-width: 760px) {
  .dashboard-welcome {
    align-items: flex-start;
    flex-direction: column;
  }

  .dashboard-summary {
    grid-template-columns: minmax(0, 1fr);
  }
}

@media (max-width: 560px) {
  .dashboard {
    width: min(calc(100% - 1.5rem), 1120px);
    padding-top: 1.5rem;
  }

  .dashboard-project-link {
    width: 100%;
  }

  .summary-card {
    padding: 0.9rem;
  }

  .profile-details,
  .profile-form {
    grid-template-columns: minmax(0, 1fr);
    gap: 1rem;
  }

  .profile-detail-wide,
  .profile-field-wide {
    grid-column: auto;
  }

  .profile-form-actions {
    flex-direction: column-reverse;
  }

  .profile-form-actions button {
    width: 100%;
  }
}

@media (prefers-reduced-motion: reduce) {
  .dashboard-spinner {
    animation: none;
  }
}
</style>
