<template>
  <main class="nielit-app">
    <template v-if="showProjectForm">
      <header class="form-topbar">
        <button class="home-return" type="button" @click="showProjectForm = false">
          <span aria-hidden="true">←</span> IT HUNT home
        </button>
        <div v-if="authSession" class="session-actions">
          <span class="session-greeting">Signed in as {{ authSession.user.name }}</span>
          <button class="session-logout" type="button" @click="logout">Sign out</button>
        </div>
      </header>
      <NielitProjectSection
        @submit-nielit-project="openPdfPreview"
        @cancel-submission="showProjectForm = false"
      />
    </template>

    <template v-else-if="showAuthSection">
      <header class="form-topbar">
        <button class="home-return" type="button" @click="showAuthSection = false">
          <span aria-hidden="true">←</span> IT HUNT home
        </button>
      </header>
      <AuthSection
        @back-home="showAuthSection = false"
        @authenticated="handleAuthenticated"
      />
    </template>

    <template v-else>
      <header class="home-header">
        <a class="home-brand" href="/" aria-label="IT HUNT home">
          <img src="/img/ithunt-logo.svg?v=theme-2026" alt="" width="52" height="52">
          <span>
            <strong>IT HUNT</strong>
            <small>Technology learning &amp; software</small>
          </span>
        </a>
        <div class="home-header-actions">
          <template v-if="authSession">
            <span class="session-greeting">Hi, {{ authSession.user.name }}</span>
            <button class="home-signin-cta" type="button" @click="logout">Sign out</button>
          </template>
          <button v-else class="home-signin-cta" type="button" @click="showAuthSection = true">
            Sign in
          </button>
          <button class="home-header-cta" type="button" @click="showProjectForm = true">
            <span class="home-header-cta-long">NIELIT project form</span>
            <span class="home-header-cta-short">NIELIT form</span>
            <span aria-hidden="true">↗</span>
          </button>
        </div>
      </header>

      <UserDashboard
        v-if="authSession"
        :session="authSession"
        @profile-updated="handleProfileUpdated"
        @session-expired="logout"
        @open-project-form="showProjectForm = true"
      />
      <template v-else>
        <section class="home-hero" aria-labelledby="home-title">
          <div class="home-copy">
            <p class="home-eyebrow"><span></span> Practical learning. Real-world skills.</p>
            <h1 id="home-title">Learn technology.<br><em>Build with purpose.</em></h1>
            <p class="home-intro">
              IT HUNT is a technology training and software organization in Holagarh, Prayagraj.
              We help learners build practical digital skills through guided learning and projects.
            </p>
            <div class="home-actions">
              <button class="home-primary-cta" type="button" @click="showProjectForm = true">
                Start NIELIT project submission <span aria-hidden="true">→</span>
              </button>
              <a class="home-secondary-cta" href="#our-purpose">Why IT HUNT?</a>
            </div>
            <p class="home-location"><span aria-hidden="true">⌖</span> Holagarh, Prayagraj, Uttar Pradesh</p>
          </div>

          <div class="home-visual" aria-hidden="true">
            <div class="visual-orbit orbit-one"></div>
            <div class="visual-orbit orbit-two"></div>
            <div class="visual-mark">IT<span>HUNT</span></div>
            <div class="learning-card">
              <p class="learning-card-label">A path with purpose</p>
              <div class="learning-step">
                <span class="learning-step-number">01</span>
                <span>Learn the fundamentals</span>
                <span class="learning-check">✓</span>
              </div>
              <div class="learning-step">
                <span class="learning-step-number">02</span>
                <span>Practice with projects</span>
                <span class="learning-check">✓</span>
              </div>
              <div class="learning-step">
                <span class="learning-step-number">03</span>
                <span>Grow your confidence</span>
                <span class="learning-check">↗</span>
              </div>
            </div>
            <span class="visual-bubble bubble-learn">LEARN</span>
            <span class="visual-bubble bubble-grow">GROW</span>
          </div>
        </section>

        <section id="our-purpose" class="purpose-section" aria-labelledby="purpose-title">
          <div class="purpose-heading">
            <p class="home-eyebrow"><span></span> What we believe</p>
            <h2 id="purpose-title">Technology should open doors.</h2>
            <p>
              Our purpose is to make technology education more hands-on, useful, and connected
              to the opportunities learners want to pursue.
            </p>
          </div>
          <div class="purpose-cards">
            <article class="purpose-card">
              <span class="purpose-icon" aria-hidden="true">01</span>
              <h3>Learn by doing</h3>
              <p>Build understanding through practical skills, not just theory.</p>
            </article>
            <article class="purpose-card">
              <span class="purpose-icon" aria-hidden="true">02</span>
              <h3>Make ideas real</h3>
              <p>Use guided projects to turn learning into work you can show.</p>
            </article>
            <article class="purpose-card">
              <span class="purpose-icon" aria-hidden="true">03</span>
              <h3>Move forward</h3>
              <p>Grow confidence for further study and technology careers.</p>
            </article>
          </div>
        </section>

        <footer class="home-footer">
          <span>IT HUNT <span aria-hidden="true">·</span> Learn, build, grow.</span>
          <a href="tel:+919795771806">Call +91 97957 71806</a>
        </footer>
      </template>
    </template>

    <NielitPdfPreviewModal
      v-if="showPdfPreview"
      :projectData="submittedProject"
      :emailStatus="emailStatus"
      @close="showPdfPreview = false"
    />
  </main>
</template>

<script setup>
import { ref } from 'vue';
import NielitProjectSection from './components/sections/NielitProjectSection.vue';
import AuthSection from './components/sections/AuthSection.vue';
import UserDashboard from './components/sections/UserDashboard.vue';
import NielitPdfPreviewModal from './components/modals/NielitPdfPreviewModal.vue';
import { clearAuthSession, getStoredAuthSession, saveAuthSession } from './utils/authApi.js';
import { saveNielitProject } from './utils/nielitApiClient.js';

const showProjectForm = ref(false);
const showAuthSection = ref(false);
const showPdfPreview = ref(false);
const submittedProject = ref({});
const emailStatus = ref(null);
const authSession = ref(getStoredAuthSession());

const handleAuthenticated = (session) => {
  saveAuthSession(session);
  authSession.value = session;
  showAuthSection.value = false;
};

const handleProfileUpdated = (profile) => {
  const user = { ...authSession.value.user };
  for (const field of [
    'name', 'phone', 'address', 'district', 'gender', 'dob', 'guardianName',
    'guardianPhone', 'bio', 'course', 'registrationNo', 'userId', 'verified'
  ]) {
    if (profile[field] !== undefined) user[field] = profile[field];
  }

  const session = { ...authSession.value, user };
  saveAuthSession(session);
  authSession.value = session;
};

const logout = () => {
  clearAuthSession();
  authSession.value = null;
  showProjectForm.value = false;
  showAuthSection.value = false;
  showPdfPreview.value = false;
};

const openPdfPreview = async (project) => {
  submittedProject.value = project;
  emailStatus.value = null;
  showPdfPreview.value = true;

  try {
    const response = await saveNielitProject(project);
    emailStatus.value = response.email || {
      success: false,
      error: 'The server did not return an email delivery status.'
    };
  } catch (error) {
    emailStatus.value = { success: false, error: error.message };
  }
};
</script>

<style>
*,
*::before,
*::after {
  box-sizing: border-box;
}

html,
body,
#app {
  min-height: 100%;
  width: 100%;
  margin: 0;
}

html {
  min-width: 320px;
}

body {
  min-width: 320px;
  background:
    radial-gradient(circle at 12% 18%, rgba(255, 214, 63, 0.18), transparent 18rem),
    radial-gradient(circle at 88% 82%, rgba(54, 183, 143, 0.12), transparent 22rem),
    #edf8df;
  color: #1f2d2a;
  font-family: Inter, ui-sans-serif, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
}

.nielit-app {
  min-height: 100vh;
  min-width: 0;
  width: 100%;
}

.home-hero,
.purpose-section,
.home-footer,
.form-topbar {
  width: min(calc(100% - 3rem), 1120px);
  margin-inline: auto;
}

.home-header {
  position: sticky;
  top: 0;
  z-index: 30;
  width: 100%;
  min-height: 88px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  margin: 0;
  padding-inline: max(calc((100% - 1120px) / 2), 1.5rem);
  border-bottom: 1px solid #d9e8d1;
  background: rgba(255, 255, 255, 0.94);
  box-shadow: 0 8px 24px rgba(48, 79, 58, 0.08);
  backdrop-filter: blur(14px);
}

.home-brand {
  display: inline-flex;
  align-items: center;
  gap: 0.75rem;
  color: #1f3b34;
  text-decoration: none;
}

.home-brand img {
  width: 48px;
  height: 48px;
  object-fit: contain;
}

.home-brand strong,
.home-brand small {
  display: block;
}

.home-brand strong {
  font-size: 1.15rem;
  letter-spacing: 0.08em;
}

.home-brand small {
  margin-top: 0.15rem;
  color: #718278;
  font-size: 0.72rem;
}

.home-header-actions {
  display: flex;
  align-items: center;
  gap: 0.55rem;
}

.session-actions {
  display: flex;
  align-items: center;
  gap: 0.65rem;
}

.session-greeting {
  max-width: 220px;
  overflow: hidden;
  color: #42675a;
  font-size: 0.84rem;
  font-weight: 700;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.session-logout {
  min-height: 40px;
  padding: 0.5rem 0.9rem;
  border: 1px solid #b9d8bd;
  border-radius: 999px;
  color: #2b765e;
  background: rgba(255, 255, 255, 0.7);
  font: inherit;
  font-weight: 700;
  cursor: pointer;
}

.session-logout:hover {
  background: #fff;
}

.home-header-cta,
.home-signin-cta,
.home-primary-cta,
.home-secondary-cta,
.home-return {
  min-height: 46px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.65rem;
  border-radius: 999px;
  font: inherit;
  font-weight: 700;
  text-decoration: none;
  cursor: pointer;
  transition: transform 160ms ease, box-shadow 160ms ease, background 160ms ease;
}

.home-header-cta {
  padding: 0.65rem 1.1rem;
  color: #2b765e;
  border: 1px solid #b9d8bd;
  background: rgba(255, 255, 255, 0.7);
}

.home-header-cta-short {
  display: none;
}

.home-signin-cta {
  padding: 0.65rem 1rem;
  color: #fff;
  border: 1px solid #2b9b78;
  background: #2b9b78;
}

.home-header-cta:hover,
.home-signin-cta:hover,
.home-secondary-cta:hover,
.home-return:hover {
  background: #fff;
  transform: translateY(-1px);
}

.home-signin-cta:hover {
  color: #2b765e;
  border-color: #b9d8bd;
}

.home-header-cta:hover {
  color: #fff;
  border-color: #2b9b78;
  background: #2b9b78;
}

.home-hero {
  display: grid;
  grid-template-columns: minmax(0, 1.1fr) minmax(300px, 0.9fr);
  align-items: center;
  gap: clamp(2rem, 6vw, 5rem);
  padding-block: clamp(3rem, 8vw, 6.5rem);
}

.home-copy {
  min-width: 0;
}

.home-eyebrow {
  display: flex;
  align-items: center;
  gap: 0.55rem;
  margin: 0 0 1rem;
  color: #607532;
  font-size: 0.78rem;
  font-weight: 800;
  letter-spacing: 0.11em;
  text-transform: uppercase;
}

.home-eyebrow > span {
  width: 8px;
  height: 8px;
  flex: 0 0 8px;
  border-radius: 50%;
  background: #36b78f;
  box-shadow: 0 0 0 5px rgba(54, 183, 143, 0.13);
}

.home-copy h1 {
  margin: 0;
  color: #1f3b34;
  font-size: clamp(2.6rem, 6.2vw, 5.1rem);
  line-height: 1.04;
  letter-spacing: -0.065em;
}

.home-copy h1 em {
  color: #36a983;
  font-style: normal;
}

.home-intro {
  max-width: 600px;
  margin: 1.5rem 0 0;
  color: #5d716a;
  font-size: clamp(1rem, 1.7vw, 1.12rem);
  line-height: 1.75;
}

.home-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.75rem;
  margin-top: 1.75rem;
}

.home-primary-cta {
  padding: 0.85rem 1.3rem;
  border: 0;
  color: #fff;
  background: linear-gradient(135deg, #36b78f, #2b9b78);
  box-shadow: 0 10px 24px rgba(54, 183, 143, 0.22);
}

.home-primary-cta:hover {
  transform: translateY(-2px);
  box-shadow: 0 13px 28px rgba(54, 183, 143, 0.3);
}

.home-secondary-cta {
  padding: 0.8rem 1.1rem;
  color: #42675a;
  border: 1px solid #d5e4c4;
  background: rgba(255, 255, 255, 0.56);
}

.home-location {
  margin: 1.5rem 0 0;
  color: #718278;
  font-size: 0.86rem;
}

.home-location span {
  margin-right: 0.25rem;
  color: #36a983;
}

.home-visual {
  position: relative;
  min-height: 410px;
  display: grid;
  place-items: center;
  overflow: hidden;
  isolation: isolate;
  border: 1px solid rgba(189, 213, 160, 0.8);
  border-radius: 36px;
  background:
    radial-gradient(circle at 22% 18%, rgba(255, 219, 84, 0.55) 0 5px, transparent 6px),
    radial-gradient(circle at 83% 27%, rgba(54, 183, 143, 0.2) 0 8px, transparent 9px),
    linear-gradient(145deg, #f8f6d8, #e1f1d1 58%, #d2ebd8);
  box-shadow: 0 26px 65px rgba(70, 104, 67, 0.12);
}

.visual-orbit {
  position: absolute;
  z-index: -1;
  border: 1px solid rgba(77, 147, 112, 0.2);
  border-radius: 50%;
}

.orbit-one {
  width: 310px;
  height: 310px;
}

.orbit-two {
  width: 220px;
  height: 220px;
  border-style: dashed;
  border-color: rgba(194, 169, 57, 0.38);
}

.visual-mark {
  position: absolute;
  top: 2rem;
  display: flex;
  align-items: center;
  gap: 0.4rem;
  color: #1f3b34;
  font-size: 1.8rem;
  font-weight: 900;
  letter-spacing: -0.08em;
}

.visual-mark span {
  color: #36a983;
}

.learning-card {
  width: min(82%, 350px);
  padding: 1.2rem;
  border: 1px solid rgba(255, 255, 255, 0.92);
  border-radius: 20px;
  background: rgba(255, 255, 255, 0.88);
  box-shadow: 0 18px 40px rgba(58, 97, 70, 0.15);
  backdrop-filter: blur(12px);
}

.learning-card-label {
  margin: 0 0 0.85rem;
  color: #72823b;
  font-size: 0.72rem;
  font-weight: 800;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.learning-step {
  min-height: 48px;
  display: grid;
  grid-template-columns: 2rem minmax(0, 1fr) 1.5rem;
  align-items: center;
  gap: 0.5rem;
  border-top: 1px solid #edf1e4;
  color: #36534a;
  font-size: 0.86rem;
  font-weight: 650;
}

.learning-step-number {
  color: #9baa70;
  font-size: 0.7rem;
  font-weight: 800;
}

.learning-check {
  display: grid;
  width: 24px;
  height: 24px;
  place-items: center;
  border-radius: 50%;
  color: #21835f;
  background: #e8f4dc;
  font-size: 0.8rem;
}

.visual-bubble {
  position: absolute;
  display: grid;
  width: 62px;
  height: 62px;
  place-items: center;
  border: 4px solid rgba(255, 255, 255, 0.8);
  border-radius: 50%;
  color: #fff;
  background: #36b78f;
  box-shadow: 0 8px 20px rgba(53, 134, 101, 0.22);
  font-size: 0.62rem;
  font-weight: 900;
  letter-spacing: 0.06em;
}

.bubble-learn {
  top: 22%;
  left: 9%;
}

.bubble-grow {
  right: 8%;
  bottom: 17%;
  color: #685b18;
  background: #f0d95c;
}

.purpose-section {
  padding-block: 0 4.5rem;
}

.purpose-heading {
  max-width: 650px;
  margin: 0 auto 2rem;
  text-align: center;
}

.purpose-heading .home-eyebrow {
  justify-content: center;
}

.purpose-heading h2 {
  margin: 0;
  color: #25473e;
  font-size: clamp(1.8rem, 4vw, 2.8rem);
  line-height: 1.15;
  letter-spacing: -0.045em;
}

.purpose-heading > p:last-child {
  margin: 0.8rem auto 0;
  color: #718278;
  line-height: 1.65;
}

.purpose-cards {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 1rem;
}

.purpose-card {
  min-width: 0;
  padding: 1.35rem;
  border: 1px solid #dce8c7;
  border-radius: 18px;
  background: rgba(255, 255, 255, 0.76);
}

.purpose-icon {
  display: grid;
  width: 38px;
  height: 38px;
  place-items: center;
  border-radius: 12px;
  color: #607532;
  background: #fff2aa;
  font-size: 0.72rem;
  font-weight: 900;
}

.purpose-card h3 {
  margin: 1rem 0 0.35rem;
  color: #2d4d42;
  font-size: 1.05rem;
}

.purpose-card p {
  margin: 0;
  color: #718278;
  font-size: 0.9rem;
  line-height: 1.6;
}

.home-footer {
  min-height: 68px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  border-top: 1px solid rgba(93, 113, 106, 0.16);
  color: #718278;
  font-size: 0.82rem;
}

.home-footer a {
  color: #2b765e;
  font-weight: 700;
  text-decoration: none;
}

.form-topbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  padding-top: 1rem;
}

.home-return {
  min-height: 40px;
  padding: 0.5rem 0.9rem;
  border: 1px solid #d5e4c4;
  color: #42675a;
  background: rgba(255, 255, 255, 0.72);
}

@media (max-width: 800px) {
  .home-hero {
    grid-template-columns: minmax(0, 1fr);
    gap: 2rem;
    padding-block: 3rem;
  }

  .home-visual {
    min-height: 350px;
  }

  .purpose-cards {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 560px) {
  .home-hero,
  .purpose-section,
  .home-footer,
  .form-topbar {
    width: min(calc(100% - 1.5rem), 1120px);
  }

  .home-header {
    min-height: 74px;
    padding-inline: 0.75rem;
  }

  .home-brand {
    gap: 0.45rem;
  }

  .home-brand img {
    width: 40px;
    height: 40px;
  }

  .home-brand small {
    display: none;
  }

  .home-header-cta {
    min-height: 40px;
    padding: 0.5rem 0.75rem;
    font-size: 0.78rem;
  }

  .home-header-cta-short {
    display: inline;
  }

  .home-header-cta-long {
    display: none;
  }

  .home-signin-cta {
    min-height: 40px;
    padding: 0.5rem 0.7rem;
    font-size: 0.78rem;
  }

  .home-header-actions {
    gap: 0.35rem;
  }

  .home-header .session-greeting {
    display: none;
  }

  .home-hero {
    padding-block: 2.75rem;
  }

  .home-copy h1 {
    font-size: clamp(2.4rem, 11vw, 3.65rem);
  }

  .home-actions {
    align-items: stretch;
    flex-direction: column;
  }

  .home-primary-cta,
  .home-secondary-cta {
    width: 100%;
  }

  .home-visual {
    min-height: 320px;
    border-radius: 26px;
  }

  .learning-card {
    width: min(88%, 350px);
    padding: 1rem;
  }

  .purpose-section {
    padding-bottom: 2.5rem;
  }

  .purpose-cards {
    grid-template-columns: minmax(0, 1fr);
  }

  .home-footer {
    min-height: 64px;
    flex-wrap: wrap;
    padding-block: 0.75rem;
  }
}

@media (prefers-reduced-motion: reduce) {
  .home-header-cta,
  .home-signin-cta,
  .home-primary-cta,
  .home-secondary-cta,
  .home-return {
    transition: none;
  }
}
</style>
