<template>
  <header class="home-header">
    <a class="home-brand" href="/" aria-label="IT HUNT home">
      <img src="/img/ithunt-logo.svg?v=theme-2026" alt="" width="64" height="64">
      <span>
        <strong>IT HUNT</strong>
        <small>Software Solutions &amp; IT Career Development</small>
      </span>
    </a>

    <div class="home-header-actions">
      <template v-if="mode === 'home'">
        <template v-if="user">
          <span class="session-greeting">Hi, {{ user.name }}</span>
          <button class="home-signin-cta" type="button" @click="$emit('logout')">Sign out</button>
        </template>
        <button v-else class="home-signin-cta" type="button" @click="$emit('sign-in')">
          Sign in
        </button>
        <button class="home-header-cta" type="button" @click="$emit('project-form')">
          <span class="home-header-cta-long">NIELIT project form</span>
          <span class="home-header-cta-short">NIELIT form</span>
          <span aria-hidden="true">↗</span>
        </button>
      </template>

      <template v-else>
        <button class="home-header-cta" type="button" @click="$emit('home')">
          <span aria-hidden="true">←</span>
          <span class="home-header-cta-long">IT HUNT home</span>
          <span class="home-header-cta-short">Home</span>
        </button>
        <template v-if="mode === 'project' && user">
          <span class="session-greeting">Hi, {{ user.name }}</span>
          <button class="home-signin-cta" type="button" @click="$emit('logout')">Sign out</button>
        </template>
      </template>
    </div>
  </header>
</template>

<script setup>
defineProps({
  mode: {
    type: String,
    required: true,
    validator: value => ['home', 'auth', 'project'].includes(value)
  },
  user: {
    type: Object,
    default: null
  }
});

defineEmits(['home', 'sign-in', 'project-form', 'logout']);
</script>
