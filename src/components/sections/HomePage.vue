<template>
  <div>
    <section class="home-hero" aria-labelledby="home-title">
      <div class="home-copy">
        <p class="home-eyebrow"><span></span> Software development · Digital products · Cloud solutions</p>
        <h1 id="home-title">Software built for business.<br><em>Ready for what’s next.</em></h1>
        <p class="home-intro">
          IT HUNT is a software development company based in India. We partner with organizations
          to design and build custom web and mobile applications, digital platforms, and
          cloud-connected products that solve real business challenges.
        </p>
        <div class="home-actions">
          <a class="home-primary-cta" href="tel:+919795771806">
            Talk to our team <span aria-hidden="true">→</span>
          </a>
          <a class="home-secondary-cta" href="#capabilities">Explore our capabilities</a>
        </div>
        <p class="home-location"><span aria-hidden="true">⌖</span> Based in Prayagraj, India · Built with a global outlook</p>
      </div>

      <div class="home-visual" aria-hidden="true">
        <div class="visual-orbit orbit-one"></div>
        <div class="visual-orbit orbit-two"></div>
        <div class="visual-mark">IT<span>HUNT</span></div>
        <div class="delivery-card">
          <p class="delivery-card-label">From challenge to launch</p>
          <div class="delivery-step">
            <span class="delivery-step-number">01</span>
            <span>Understand the opportunity</span>
            <span class="delivery-check">✓</span>
          </div>
          <div class="delivery-step">
            <span class="delivery-step-number">02</span>
            <span>Design the right solution</span>
            <span class="delivery-check">✓</span>
          </div>
          <div class="delivery-step">
            <span class="delivery-step-number">03</span>
            <span>Build, launch, evolve</span>
            <span class="delivery-check">↗</span>
          </div>
        </div>
        <span class="visual-bubble bubble-design">DESIGN</span>
        <span class="visual-bubble bubble-build">BUILD</span>
      </div>
    </section>

    <section id="capabilities" class="purpose-section" aria-labelledby="purpose-title">
      <div class="purpose-heading">
        <p class="home-eyebrow"><span></span> What we build</p>
        <h2 id="purpose-title">Digital products that move business forward.</h2>
        <p>
          From a focused application to a connected business platform, we turn complex needs
          into dependable software that can grow with your organization.
        </p>
      </div>
      <div class="purpose-cards">
        <article class="purpose-card">
          <span class="purpose-icon" aria-hidden="true">01</span>
          <h3>Custom software</h3>
          <p>Purpose-built applications and platforms shaped around your workflows, goals, and users.</p>
        </article>
        <article class="purpose-card">
          <span class="purpose-icon" aria-hidden="true">02</span>
          <h3>Web &amp; mobile products</h3>
          <p>Modern digital experiences engineered for performance, accessibility, and reliable use.</p>
        </article>
        <article class="purpose-card">
          <span class="purpose-icon" aria-hidden="true">03</span>
          <h3>Cloud &amp; integrations</h3>
          <p>Connect systems, streamline operations, and create resilient foundations for growth.</p>
        </article>
      </div>
    </section>

    <footer class="home-footer">
      <div class="home-footer-company">
        <strong>IT HUNT LLP</strong>
        <span>LLPIN 21edd222 <span aria-hidden="true">·</span> Digital products. Engineered for impact.</span>
      </div>
      <a href="tel:+919795771806">Call +91 97957 71806</a>
    </footer>
  </div>
</template>

<style scoped>
.home-hero,
.purpose-section,
.home-footer {
  width: min(calc(100% - 3rem), 1120px);
  margin-inline: auto;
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

.home-copy > * {
  animation: home-rise-in 700ms cubic-bezier(0.2, 0.75, 0.25, 1) backwards;
}

.home-copy > :nth-child(1) { animation-delay: 50ms; }
.home-copy > :nth-child(2) { animation-delay: 120ms; }
.home-copy > :nth-child(3) { animation-delay: 190ms; }
.home-copy > :nth-child(4) { animation-delay: 260ms; }
.home-copy > :nth-child(5) { animation-delay: 330ms; }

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

.home-primary-cta,
.home-secondary-cta {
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
  border: 1px solid #d5e4c4;
  color: #42675a;
  background: rgba(255, 255, 255, 0.56);
}

.home-secondary-cta:hover {
  background: #fff;
  transform: translateY(-1px);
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
  animation: home-visual-in 850ms cubic-bezier(0.2, 0.75, 0.25, 1) 100ms both;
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
  animation: orbit-turn 34s linear infinite;
}

.orbit-two {
  width: 220px;
  height: 220px;
  border-style: dashed;
  border-color: rgba(194, 169, 57, 0.38);
  animation: orbit-turn 26s linear infinite reverse;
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

.delivery-card {
  width: min(82%, 350px);
  padding: 1.2rem;
  border: 1px solid rgba(255, 255, 255, 0.92);
  border-radius: 20px;
  background: rgba(255, 255, 255, 0.88);
  box-shadow: 0 18px 40px rgba(58, 97, 70, 0.15);
  backdrop-filter: blur(12px);
  animation: card-float 6s ease-in-out 850ms infinite;
}

.delivery-card-label {
  margin: 0 0 0.85rem;
  color: #72823b;
  font-size: 0.72rem;
  font-weight: 800;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.delivery-step {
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

.delivery-step-number {
  color: #9baa70;
  font-size: 0.7rem;
  font-weight: 800;
}

.delivery-check {
  width: 24px;
  height: 24px;
  display: grid;
  place-items: center;
  border-radius: 50%;
  color: #21835f;
  background: #e8f4dc;
  font-size: 0.8rem;
}

.visual-bubble {
  position: absolute;
  width: 62px;
  height: 62px;
  display: grid;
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

.bubble-design {
  top: 22%;
  left: 9%;
  animation: bubble-float 4.5s ease-in-out infinite;
}

.bubble-build {
  right: 8%;
  bottom: 17%;
  color: #685b18;
  background: #f0d95c;
  animation: bubble-float 5.2s ease-in-out -1.5s infinite;
}

.purpose-heading {
  animation: home-rise-in 700ms cubic-bezier(0.2, 0.75, 0.25, 1) both;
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
  animation: home-rise-in 700ms cubic-bezier(0.2, 0.75, 0.25, 1) backwards;
  transition: transform 200ms ease, box-shadow 200ms ease, border-color 200ms ease;
}

.purpose-card:nth-child(2) {
  animation-delay: 100ms;
}

.purpose-card:nth-child(3) {
  animation-delay: 200ms;
}

.purpose-card:hover {
  transform: translateY(-5px);
  border-color: #bfd9b2;
  box-shadow: 0 16px 34px rgba(58, 97, 70, 0.11);
}

.purpose-icon {
  width: 38px;
  height: 38px;
  display: grid;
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
  animation: home-fade-in 800ms ease both;
}

.home-footer a {
  color: #2b765e;
  font-weight: 700;
  text-decoration: none;
}

.home-footer-company {
  min-width: 0;
  display: grid;
  gap: 0.2rem;
}

.home-footer-company strong {
  color: #2e4b40;
  font-size: 0.84rem;
  letter-spacing: 0.02em;
}

.home-footer-company > span {
  overflow-wrap: anywhere;
  line-height: 1.5;
}

@keyframes home-rise-in {
  from {
    opacity: 0;
    transform: translateY(18px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@keyframes home-fade-in {
  from { opacity: 0; }
  to { opacity: 1; }
}

@keyframes home-visual-in {
  from {
    opacity: 0;
    transform: translateY(16px) scale(0.97);
  }
  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}

@keyframes orbit-turn {
  to { transform: rotate(360deg); }
}

@keyframes card-float {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-7px); }
}

@keyframes bubble-float {
  0%, 100% { transform: translateY(0) rotate(-4deg); }
  50% { transform: translateY(-9px) rotate(4deg); }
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
  .home-footer {
    width: min(calc(100% - 1.5rem), 1120px);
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

  .delivery-card {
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
  .home-copy > *,
  .home-visual,
  .visual-orbit,
  .delivery-card,
  .bubble-design,
  .bubble-build,
  .purpose-heading,
  .purpose-card,
  .home-footer {
    animation: none;
  }

  .home-primary-cta,
  .home-secondary-cta,
  .purpose-card {
    transition: none;
  }
}
</style>
