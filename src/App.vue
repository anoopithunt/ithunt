<template>
  <main class="nielit-app">
    <NielitProjectSection
      @submit-nielit-project="openPdfPreview"
    />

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
import NielitPdfPreviewModal from './components/modals/NielitPdfPreviewModal.vue';
import { saveNielitProject } from './utils/nielitApiClient.js';

const showPdfPreview = ref(false);
const submittedProject = ref({});
const emailStatus = ref(null);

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
</style>
