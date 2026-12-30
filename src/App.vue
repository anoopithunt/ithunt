<template>
  <main class="nielit-app">
    <template v-if="showProjectForm">
      <AppHeader
        mode="project"
        :user="authSession?.user"
        @home="showProjectForm = false"
        @logout="logout"
      />
      <NielitProjectSection
        @submit-nielit-project="openPdfPreview"
        @cancel-submission="showProjectForm = false"
      />
    </template>

    <template v-else-if="showAuthSection">
      <AppHeader mode="auth" @home="showAuthSection = false" />
      <AuthSection
        @back-home="showAuthSection = false"
        @authenticated="handleAuthenticated"
      />
    </template>

    <template v-else>
      <AppHeader
        mode="home"
        :user="authSession?.user"
        @sign-in="showAuthSection = true"
        @project-form="showProjectForm = true"
        @logout="logout"
      />
      <SuperAdminDashboard
        v-if="authSession?.user?.role === 'superadmin'"
        :session="authSession"
        @session-expired="logout"
      />
      <UserDashboard
        v-else-if="authSession?.user?.role === 'student'"
        :session="authSession"
        @profile-updated="handleProfileUpdated"
        @session-expired="logout"
        @open-project-form="showProjectForm = true"
      />
      <EmployeeDashboard
        v-else-if="authSession"
        :session="authSession"
        @session-expired="logout"
      />
      <HomePage v-else @project-form="showProjectForm = true" />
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
import AppHeader from './components/AppHeader.vue';
import AuthSection from './components/sections/AuthSection.vue';
import HomePage from './components/sections/HomePage.vue';
import NielitProjectSection from './components/sections/NielitProjectSection.vue';
import SuperAdminDashboard from './components/sections/SuperAdminDashboard.vue';
import UserDashboard from './components/sections/UserDashboard.vue';
import EmployeeDashboard from './components/sections/EmployeeDashboard.vue';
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
