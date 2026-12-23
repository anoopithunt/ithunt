<template>
  <main class="nielit-app">
    <NielitProjectSection
      @submit-nielit-project="openPdfPreview"
    />

    <NielitPdfPreviewModal
      v-if="showPdfPreview"
      :projectData="submittedProject"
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

const openPdfPreview = async (project) => {
  submittedProject.value = project;
  showPdfPreview.value = true;

  try {
    await saveNielitProject(project);
  } catch (error) {
    console.warn(error.message);
  }
};
</script>

<style>
html,
body,
#app {
  min-height: 100%;
  margin: 0;
}

body {
  background:
    radial-gradient(circle at 12% 18%, rgba(255, 214, 63, 0.18), transparent 18rem),
    radial-gradient(circle at 88% 82%, rgba(54, 183, 143, 0.12), transparent 22rem),
    #edf8df;
  color: #1f2d2a;
  font-family: Inter, ui-sans-serif, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
}

.nielit-app {
  min-height: 100vh;
}
</style>
