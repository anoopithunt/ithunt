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
  background: #f8fafc;
}

.nielit-app {
  min-height: 100vh;
}
</style>
