<template>
  <header class="home-header">
    <a class="home-brand" href="/" aria-label="IT HUNT home">
      <img src="/img/ithunt-logo.svg?v=theme-2026" alt="" width="64" height="64">
      <span>
        <strong>IT HUNT</strong>
        <small>Software Development Company</small>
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
        <a v-if="!user" class="home-header-cta" href="tel:+919795771806">
          <span class="home-header-cta-long">Contact our team</span>
          <span class="home-header-cta-short">Contact</span>
          <span aria-hidden="true">↗</span>
        </a>
        <button v-else class="home-header-cta" type="button" @click="$emit('project-form')">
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

<style scoped>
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
  gap: 0.3rem;
  color: #1f3b34;
  text-decoration: none;
}

.home-brand img {
  width: 64px;
  height: 64px;
  flex: 0 0 64px;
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

.session-greeting {
  max-width: 220px;
  overflow: hidden;
  color: #42675a;
  font-size: 0.84rem;
  font-weight: 700;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.home-header-cta,
.home-signin-cta {
  min-height: 46px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.65rem;
  flex-shrink: 0;
  border-radius: 999px;
  font: inherit;
  font-size: 0.9rem;
  font-weight: 700;
  text-decoration: none;
  white-space: nowrap;
  cursor: pointer;
  transition: transform 160ms ease, box-shadow 160ms ease, background 160ms ease;
}

.home-header-cta {
  padding: 0.65rem 1.1rem;
  border: 1px solid #b9d8bd;
  color: #2b765e;
  background: rgba(255, 255, 255, 0.7);
}

.home-header-cta-short {
  display: none;
}

.home-signin-cta {
  padding: 0.65rem 1rem;
  border: 1px solid #2b9b78;
  color: #fff;
  background: #2b9b78;
}

.home-header-cta:hover,
.home-signin-cta:hover {
  transform: translateY(-1px);
}

.home-signin-cta:hover {
  border-color: #b9d8bd;
  color: #2b765e;
  background: #fff;
}

.home-header-cta:hover {
  border-color: #2b9b78;
  color: #fff;
  background: #2b9b78;
}

@media (max-width: 560px) {
  .home-header {
    min-height: 74px;
    padding-inline: 0.75rem;
  }

  .home-brand {
    gap: 0.2rem;
  }

  .home-brand img {
    width: 48px;
    height: 48px;
    flex-basis: 48px;
  }

  .home-brand small {
    display: none;
  }

  .home-header-actions {
    gap: 0.35rem;
  }

  .home-header .session-greeting {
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
}

@media (prefers-reduced-motion: reduce) {
  .home-header-cta,
  .home-signin-cta {
    transition: none;
  }
}
</style>
