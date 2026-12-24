<template>
  <section class="auth-layout" aria-labelledby="auth-heading">
    <aside class="auth-intro">
      <p class="home-eyebrow"><span></span> IT HUNT student access</p>
      <h1>Keep moving toward your <em>tech goals.</em></h1>
      <p>
        Sign in to your account, or create a student account to apply for access.
        New registrations are reviewed by the IT HUNT team.
      </p>
      <div class="auth-points">
        <span><b>01</b> Practical technology learning</span>
        <span><b>02</b> Guided projects and support</span>
        <span><b>03</b> A clear path to grow</span>
      </div>
    </aside>

    <div class="auth-card">
      <template v-if="registeredEmail">
        <div class="auth-result-icon" aria-hidden="true">✓</div>
        <p class="auth-card-eyebrow">Registration received</p>
        <h2 id="auth-heading">Thanks for signing up.</h2>
        <p class="auth-result-copy">
          Your student registration for <strong>{{ registeredEmail }}</strong> is pending
          review. You can sign in once the IT HUNT team approves your account.
        </p>
        <button class="auth-submit" type="button" @click="resetToLogin">
          Go to sign in <span aria-hidden="true">→</span>
        </button>
      </template>

      <template v-else-if="signedInUser">
        <div class="auth-result-icon" aria-hidden="true">✓</div>
        <p class="auth-card-eyebrow">Signed in</p>
        <h2 id="auth-heading">Welcome, {{ signedInUser.name || signedInUser.fullName || 'learner' }}.</h2>
        <p class="auth-result-copy">You’re signed in to your IT HUNT account.</p>
        <button class="auth-submit" type="button" @click="$emit('back-home')">
          Continue to home <span aria-hidden="true">→</span>
        </button>
      </template>

      <template v-else>
        <p class="auth-card-eyebrow">Welcome to IT HUNT</p>
        <h2 id="auth-heading">{{ mode === 'login' ? 'Sign in to your account' : 'Create a student account' }}</h2>
        <p class="auth-card-description">
          {{ mode === 'login' ? 'Continue your learning journey.' : 'Your registration will be reviewed before account access is activated.' }}
        </p>

        <div class="auth-tabs" role="tablist" aria-label="Account access">
          <button
            id="login-tab"
            class="auth-tab"
            :class="{ active: mode === 'login' }"
            type="button"
            role="tab"
            :aria-selected="mode === 'login'"
            aria-controls="login-panel"
            @click="setMode('login')"
          >
            Sign in
          </button>
          <button
            id="signup-tab"
            class="auth-tab"
            :class="{ active: mode === 'signup' }"
            type="button"
            role="tab"
            :aria-selected="mode === 'signup'"
            aria-controls="signup-panel"
            @click="setMode('signup')"
          >
            Sign up
          </button>
        </div>

        <form v-if="mode === 'login'" id="login-panel" class="auth-form" role="tabpanel" aria-labelledby="login-tab" @submit.prevent="handleSignIn">
          <label class="auth-field">
            <span>Email or User ID</span>
            <input
              v-model.trim="loginIdentifier"
              type="text"
              name="loginIdentifier"
              autocomplete="username"
              placeholder="you@example.com"
              required
            >
          </label>
          <label class="auth-field">
            <span>Password</span>
            <div class="auth-password-control">
              <input
                v-model="loginPassword"
                :type="showLoginPassword ? 'text' : 'password'"
                name="loginPassword"
                autocomplete="current-password"
                placeholder="Enter your password"
                required
              >
              <button
                class="auth-password-toggle"
                type="button"
                :aria-label="showLoginPassword ? 'Hide password' : 'Show password'"
                @click="showLoginPassword = !showLoginPassword"
              >
                <svg v-if="showLoginPassword" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <path d="M3 3l18 18" />
                  <path d="M10.6 10.6a2 2 0 002.8 2.8" />
                  <path d="M9.9 5.2A10.7 10.7 0 0112 5c6.4 0 10 7 10 7a15.7 15.7 0 01-3 3.8M6.2 6.2C3.5 8 2 12 2 12s3.6 7 10 7a10.7 10.7 0 004.1-.8" />
                </svg>
                <svg v-else viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z" />
                  <circle cx="12" cy="12" r="3" />
                </svg>
              </button>
            </div>
          </label>
          <p v-if="errorMessage" class="auth-message auth-error" role="alert">{{ errorMessage }}</p>
          <button class="auth-submit" type="submit" :disabled="isSubmitting">
            <span v-if="isSubmitting">Signing in…</span>
            <span v-else>Sign in <span aria-hidden="true">→</span></span>
          </button>
        </form>

        <form v-else id="signup-panel" class="auth-form" role="tabpanel" aria-labelledby="signup-tab" @submit.prevent="handleSignUp">
          <div class="auth-field-grid">
            <label class="auth-field">
              <span>Full name</span>
              <input v-model.trim="signup.name" type="text" autocomplete="name" placeholder="Your full name" required>
            </label>
            <label class="auth-field">
              <span>Father's name</span>
              <input v-model.trim="signup.fatherName" type="text" placeholder="Father's full name" required>
            </label>
          </div>
          <div class="auth-field-grid">
            <label class="auth-field">
              <span>Email address</span>
              <input v-model.trim="signup.email" type="email" autocomplete="email" placeholder="you@example.com" required>
            </label>
            <label class="auth-field">
              <span>Mobile number</span>
              <input v-model.trim="signup.phone" type="tel" autocomplete="tel" inputmode="tel" placeholder="Your mobile number" required>
            </label>
          </div>
          <label class="auth-field">
            <span>Residential address</span>
            <input v-model.trim="signup.address" type="text" autocomplete="street-address" placeholder="Street, town or village" required>
          </label>
          <div class="auth-field-grid">
            <label class="auth-field">
              <span>District / city</span>
              <input v-model.trim="signup.district" type="text" autocomplete="address-level2" placeholder="e.g. Prayagraj" required>
            </label>
            <label class="auth-field">
              <span>Learning path</span>
              <select v-model="signup.course" required>
                <option value="NIELIT O/A Level Diploma">NIELIT O/A Level Diploma</option>
                <option value="Software Development Training">Software Development</option>
                <option value="Web Development Training">Web Development</option>
              </select>
            </label>
          </div>
          <div class="auth-field-grid">
            <label class="auth-field">
              <span>Password <small>(at least 12 characters)</small></span>
              <div class="auth-password-control">
                <input
                  v-model="signup.password"
                  :type="showSignupPassword ? 'text' : 'password'"
                  autocomplete="new-password"
                  minlength="12"
                  maxlength="72"
                  placeholder="Create a strong password"
                  required
                >
                <button
                  class="auth-password-toggle"
                  type="button"
                  :aria-label="showSignupPassword ? 'Hide password' : 'Show password'"
                  @click="showSignupPassword = !showSignupPassword"
                >
                  <svg v-if="showSignupPassword" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                    <path d="M3 3l18 18" />
                    <path d="M10.6 10.6a2 2 0 002.8 2.8" />
                    <path d="M9.9 5.2A10.7 10.7 0 0112 5c6.4 0 10 7 10 7a15.7 15.7 0 01-3 3.8M6.2 6.2C3.5 8 2 12 2 12s3.6 7 10 7a10.7 10.7 0 004.1-.8" />
                  </svg>
                  <svg v-else viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                    <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z" />
                    <circle cx="12" cy="12" r="3" />
                  </svg>
                </button>
              </div>
            </label>
            <label class="auth-field">
              <span>Confirm password</span>
              <div class="auth-password-control">
                <input
                  v-model="signup.confirmPassword"
                  :type="showConfirmPassword ? 'text' : 'password'"
                  autocomplete="new-password"
                  minlength="12"
                  maxlength="72"
                  placeholder="Enter it again"
                  required
                >
                <button
                  class="auth-password-toggle"
                  type="button"
                  :aria-label="showConfirmPassword ? 'Hide password' : 'Show password'"
                  @click="showConfirmPassword = !showConfirmPassword"
                >
                  <svg v-if="showConfirmPassword" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                    <path d="M3 3l18 18" />
                    <path d="M10.6 10.6a2 2 0 002.8 2.8" />
                    <path d="M9.9 5.2A10.7 10.7 0 0112 5c6.4 0 10 7 10 7a15.7 15.7 0 01-3 3.8M6.2 6.2C3.5 8 2 12 2 12s3.6 7 10 7a10.7 10.7 0 004.1-.8" />
                  </svg>
                  <svg v-else viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                    <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z" />
                    <circle cx="12" cy="12" r="3" />
                  </svg>
                </button>
              </div>
            </label>
          </div>
          <p v-if="errorMessage" class="auth-message auth-error" role="alert">{{ errorMessage }}</p>
          <button class="auth-submit" type="submit" :disabled="isSubmitting">
            <span v-if="isSubmitting">Submitting registration…</span>
            <span v-else>Create student account <span aria-hidden="true">→</span></span>
          </button>
          <p class="auth-privacy-note">Registration is reviewed before access is approved. No payment is recorded by signing up.</p>
        </form>
      </template>
    </div>
  </section>
</template>

<script setup>
import { reactive, ref } from 'vue';
import { signIn, signUpStudent } from '../../utils/authApi.js';

defineEmits(['back-home']);

const mode = ref('login');
const isSubmitting = ref(false);
const errorMessage = ref('');
const registeredEmail = ref('');
const signedInUser = ref(null);
const loginIdentifier = ref('');
const loginPassword = ref('');
const showLoginPassword = ref(false);
const showSignupPassword = ref(false);
const showConfirmPassword = ref(false);
const signup = reactive({
  name: '',
  fatherName: '',
  email: '',
  phone: '',
  address: '',
  district: 'Prayagraj',
  course: 'NIELIT O/A Level Diploma',
  password: '',
  confirmPassword: ''
});

const setMode = (nextMode) => {
  mode.value = nextMode;
  errorMessage.value = '';
};

const resetToLogin = () => {
  registeredEmail.value = '';
  setMode('login');
};

const handleSignIn = async () => {
  errorMessage.value = '';
  isSubmitting.value = true;
  try {
    const response = await signIn({
      email: loginIdentifier.value,
      password: loginPassword.value
    });
    const user = response.data?.user;
    if (!user) throw new Error('The server did not return an account profile.');
    signedInUser.value = user;
  } catch (error) {
    errorMessage.value = error.message || 'Unable to sign in. Please try again.';
  } finally {
    isSubmitting.value = false;
  }
};

const handleSignUp = async () => {
  errorMessage.value = '';
  if (signup.password !== signup.confirmPassword) {
    errorMessage.value = 'Passwords do not match.';
    return;
  }
  if (new TextEncoder().encode(signup.password).length > 72) {
    errorMessage.value = 'Password must be no more than 72 bytes. Try a shorter password.';
    return;
  }

  isSubmitting.value = true;
  try {
    await signUpStudent({
      name: signup.name,
      fatherName: signup.fatherName,
      email: signup.email,
      phone: signup.phone,
      mobile: signup.phone,
      address: signup.address,
      district: signup.district,
      course: signup.course,
      feeStatus: 'Pending Verification',
      amountPaid: '₹0',
      paymentMode: 'Not provided',
      password: signup.password
    });
    registeredEmail.value = signup.email;
  } catch (error) {
    errorMessage.value = error.message || 'Unable to submit registration. Please try again.';
  } finally {
    isSubmitting.value = false;
  }
};
</script>

<style scoped>
.auth-layout {
  width: min(calc(100% - 3rem), 1120px);
  min-height: calc(100vh - 5rem);
  display: grid;
  grid-template-columns: minmax(0, 0.85fr) minmax(0, 1.15fr);
  align-items: center;
  gap: clamp(2rem, 7vw, 6rem);
  margin: 0 auto;
  padding: 2rem 0 4rem;
}

.auth-intro h1 {
  max-width: 500px;
  margin: 0;
  color: #1f3b34;
  font-size: clamp(2.5rem, 5vw, 4.2rem);
  line-height: 1.05;
  letter-spacing: -0.06em;
}

.auth-intro h1 em {
  color: #36a983;
  font-style: normal;
}

.auth-intro > p:not(.home-eyebrow) {
  max-width: 450px;
  margin: 1rem 0 0;
  color: #64776f;
  line-height: 1.7;
}

.auth-points {
  display: grid;
  gap: 0.85rem;
  margin-top: 2rem;
  color: #456157;
  font-size: 0.9rem;
  font-weight: 650;
}

.auth-points span {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.auth-points b {
  color: #8d9c5e;
  font-size: 0.75rem;
}

.auth-card {
  width: 100%;
  max-width: 610px;
  justify-self: end;
  padding: clamp(1.25rem, 4vw, 2.5rem);
  border: 1px solid #dce8c7;
  border-radius: 24px;
  background: rgba(255, 255, 255, 0.88);
  box-shadow: 0 24px 60px rgba(73, 104, 67, 0.12);
}

.auth-card-eyebrow {
  margin: 0 0 0.45rem;
  color: #71872d;
  font-size: 0.75rem;
  font-weight: 800;
  letter-spacing: 0.1em;
  text-transform: uppercase;
}

.auth-card h2 {
  margin: 0;
  color: #25473e;
  font-size: clamp(1.5rem, 3vw, 2rem);
  letter-spacing: -0.04em;
}

.auth-card-description,
.auth-result-copy {
  margin: 0.55rem 0 1.25rem;
  color: #718278;
  font-size: 0.9rem;
  line-height: 1.6;
}

.auth-tabs {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.35rem;
  margin: 1.25rem 0;
  padding: 0.3rem;
  border: 1px solid #e1e9d5;
  border-radius: 12px;
  background: #f5f8ee;
}

.auth-tab {
  min-height: 42px;
  border: 0;
  border-radius: 9px;
  color: #718278;
  background: transparent;
  font: inherit;
  font-weight: 700;
  cursor: pointer;
}

.auth-tab.active {
  color: #2d765d;
  background: #fff;
  box-shadow: 0 2px 8px rgba(57, 91, 67, 0.1);
}

.auth-form {
  display: grid;
  gap: 0.9rem;
}

.auth-field-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.8rem;
}

.auth-field {
  min-width: 0;
  display: grid;
  gap: 0.4rem;
  color: #496158;
  font-size: 0.8rem;
  font-weight: 700;
}

.auth-field small {
  color: #87958a;
  font-size: 0.7rem;
  font-weight: 500;
}

.auth-field input,
.auth-field select {
  width: 100%;
  min-width: 0;
  min-height: 46px;
  padding: 0.7rem 0.8rem;
  border: 1px solid #d2dec2;
  border-radius: 10px;
  outline: 0;
  color: #263d35;
  background: #fcfdf9;
  font: inherit;
  font-size: 0.9rem;
}

.auth-password-control {
  position: relative;
}

.auth-password-control input {
  padding-right: 3rem;
}

.auth-password-toggle {
  position: absolute;
  top: 50%;
  right: 0.5rem;
  width: 36px;
  height: 36px;
  display: grid;
  place-items: center;
  padding: 0;
  transform: translateY(-50%);
  border: 0;
  border-radius: 8px;
  color: #718278;
  background: transparent;
  cursor: pointer;
}

.auth-password-toggle:hover {
  color: #2b765e;
  background: #edf5e6;
}

.auth-password-toggle:focus-visible {
  outline: 2px solid #36b78f;
  outline-offset: 1px;
}

.auth-password-toggle svg {
  width: 19px;
  height: 19px;
}

.auth-field input::placeholder {
  color: #9aa79e;
  font-weight: 400;
}

.auth-field input:focus,
.auth-field select:focus {
  border-color: #36b78f;
  box-shadow: 0 0 0 3px rgba(54, 183, 143, 0.13);
}

.auth-message {
  margin: 0;
  font-size: 0.85rem;
  line-height: 1.5;
}

.auth-error {
  color: #a43a2f;
}

.auth-submit {
  min-height: 48px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.6rem;
  padding: 0.75rem 1rem;
  border: 0;
  border-radius: 11px;
  color: #fff;
  background: linear-gradient(135deg, #36b78f, #2b9b78);
  box-shadow: 0 8px 18px rgba(54, 183, 143, 0.19);
  font: inherit;
  font-weight: 750;
  cursor: pointer;
}

.auth-submit:hover:not(:disabled) {
  box-shadow: 0 10px 24px rgba(54, 183, 143, 0.27);
}

.auth-submit:disabled {
  cursor: wait;
  opacity: 0.7;
}

.auth-privacy-note {
  margin: 0;
  color: #78877c;
  font-size: 0.72rem;
  line-height: 1.5;
  text-align: center;
}

.auth-result-icon {
  width: 46px;
  height: 46px;
  display: grid;
  place-items: center;
  margin-bottom: 1rem;
  border-radius: 15px;
  color: #21835f;
  background: #e8f4dc;
  font-size: 1.4rem;
  font-weight: 900;
}

.auth-result-copy strong {
  color: #36534a;
  overflow-wrap: anywhere;
}

@media (max-width: 800px) {
  .auth-layout {
    grid-template-columns: minmax(0, 1fr);
    gap: 1.5rem;
    padding-block: 1.5rem 3rem;
  }

  .auth-intro h1 {
    max-width: 650px;
    font-size: clamp(2rem, 7vw, 3.2rem);
  }

  .auth-intro > p:not(.home-eyebrow) {
    margin-top: 0.65rem;
  }

  .auth-points {
    display: none;
  }

  .auth-card {
    justify-self: stretch;
    max-width: none;
  }
}

@media (max-width: 560px) {
  .auth-layout {
    width: min(calc(100% - 1.5rem), 1120px);
    gap: 1rem;
  }

  .auth-intro h1 {
    font-size: clamp(1.9rem, 9vw, 2.7rem);
  }

  .auth-intro > p:not(.home-eyebrow) {
    font-size: 0.9rem;
  }

  .auth-card {
    padding: 1.15rem;
    border-radius: 18px;
  }

  .auth-field-grid {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
