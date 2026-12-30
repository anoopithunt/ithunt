<template>
  <header class="home-header">
    <a class="home-brand" href="/" aria-label="IT HUNT home">
      <img src="/img/ithunt-logo.webp?v=webp-logo-20261230" alt="" width="64" height="64">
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
  isolation: isolate;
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
  border-bottom: 1px solid #dcebd7;
  background: linear-gradient(112deg, #fff 0%, #f3f8e9 56%, #e8f5ee 100%);
  box-shadow: 0 8px 24px rgba(48, 79, 58, 0.1);
  backdrop-filter: blur(14px);
}

.home-header::after {
  position: absolute;
  right: 0;
  bottom: 0;
  left: 0;
  height: 3px;
  background: linear-gradient(90deg, #f1d36d 0%, #9de29d 45%, #66d8bf 100%);
  content: "";
}

.home-brand {
  display: inline-flex;
  align-items: center;
  gap: 0.65rem;
  color: #1f3b34;
  text-decoration: none;
}

.home-brand img {
  width: 64px;
  height: 64px;
  flex: 0 0 64px;
  padding: 5px;
  border: 1px solid #dcebd7;
  border-radius: 17px;
  background: #fff;
  box-shadow: 0 6px 16px rgba(48, 79, 58, 0.12);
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
  color: #668176;
  font-size: 0.72rem;
}

.home-header-actions {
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
  font-weight: 750;
  text-decoration: none;
  white-space: nowrap;
  cursor: pointer;
  transition: transform 160ms ease, box-shadow 160ms ease, background 160ms ease;
}

.home-header-cta {
  padding: 0.65rem 1.1rem;
  border: 1px solid #2b9b78;
  color: #fff;
  background: linear-gradient(120deg, #36b78f, #2b9b78);
  box-shadow: 0 7px 18px rgba(43, 139, 103, 0.2);
}

.home-header-cta-short {
  display: none;
}

.home-signin-cta {
  padding: 0.65rem 1rem;
  border: 1px solid #bad9c5;
  color: #2b765e;
  background: rgba(255, 255, 255, 0.8);
}

.home-header-cta:hover,
.home-signin-cta:hover {
  transform: translateY(-2px);
}

.home-signin-cta:hover {
  border-color: #8bc6a0;
  color: #1f624c;
  background: #edf7e7;
  box-shadow: 0 7px 18px rgba(48, 79, 58, 0.12);
}

.home-header-cta:hover {
  border-color: #247b61;
  color: #fff;
  background: linear-gradient(120deg, #2b9b78, #247b61);
  box-shadow: 0 10px 22px rgba(43, 139, 103, 0.24);
}

.home-brand:focus-visible,
.home-header-cta:focus-visible,
.home-signin-cta:focus-visible {
  outline: 3px solid #f1d36d;
  outline-offset: 3px;
}

@media (max-width: 560px) {
  .home-header {
    min-height: 74px;
    padding-inline: 0.75rem;
  }

  .home-brand {
    gap: 0.45rem;
  }

  .home-brand img {
    width: 48px;
    height: 48px;
    flex-basis: 48px;
    padding: 4px;
    border-radius: 14px;
  }

  .home-brand strong {
    font-size: 1rem;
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
