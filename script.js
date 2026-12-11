// Advanced portfolio interactions — edit the profile data in index.html.
document.addEventListener('DOMContentLoaded', () => {
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

  // Footer year
  $('#currentYear').textContent = new Date().getFullYear();

  // Mobile navigation
  const menuToggle = $('#menuToggle');
  const navLinks = $('#navLinks');
  menuToggle.addEventListener('click', () => {
    const opened = navLinks.classList.toggle('open');
    menuToggle.setAttribute('aria-expanded', String(opened));
    menuToggle.setAttribute('aria-label', opened ? 'Close navigation' : 'Open navigation');
    menuToggle.textContent = opened ? '×' : '☰';
  });
  $$('#navLinks a').forEach(link => link.addEventListener('click', () => {
    navLinks.classList.remove('open');
    menuToggle.setAttribute('aria-expanded', 'false');
    menuToggle.textContent = '☰';
  }));

  // Dark / light theme with local preference
  const themeToggle = $('#themeToggle');
  const savedTheme = localStorage.getItem('aashik-theme');
  if (savedTheme === 'light' || savedTheme === 'dark') document.documentElement.dataset.theme = savedTheme;
  const updateThemeIcon = () => themeToggle.textContent = document.documentElement.dataset.theme === 'dark' ? '☼' : '☾';
  updateThemeIcon();
  themeToggle.addEventListener('click', () => {
    const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = next;
    localStorage.setItem('aashik-theme', next);
    updateThemeIcon();
  });

  // Typing headline
  const typingText = $('#typingText');
  const roles = ['ECE Student', 'Embedded Systems Learner', 'Problem Solver', 'Tech Enthusiast'];
  let roleIndex = 0, charIndex = 0, deleting = false;
  function typeRole() {
    const current = roles[roleIndex];
    typingText.textContent = current.slice(0, charIndex);
    if (!deleting && charIndex < current.length) charIndex++;
    else if (deleting && charIndex > 0) charIndex--;
    else if (!deleting) { deleting = true; setTimeout(typeRole, 1100); return; }
    else { deleting = false; roleIndex = (roleIndex + 1) % roles.length; }
    setTimeout(typeRole, deleting ? 45 : 85);
  }
  if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) typeRole();

  // Scroll reveal
  const revealItems = $$('.reveal');
  if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const observer = new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.isIntersecting) { entry.target.classList.add('visible'); observer.unobserve(entry.target); }
    }), { threshold: 0.12 });
    revealItems.forEach(item => observer.observe(item));
  } else revealItems.forEach(item => item.classList.add('visible'));

  // Scroll progress and back-to-top button
  const progress = $('#scrollProgress'), toTop = $('#toTop');
  function handleScroll() {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    progress.style.width = `${max > 0 ? (window.scrollY / max) * 100 : 0}%`;
    toTop.classList.toggle('visible', window.scrollY > 500);
  }
  window.addEventListener('scroll', handleScroll, { passive: true });
  handleScroll();
  toTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

  // Skill category filtering
  $$('.skill-filters [data-skill]').forEach(button => button.addEventListener('click', () => {
    $$('.skill-filters [data-skill]').forEach(item => item.classList.toggle('active', item === button));
    const filter = button.dataset.skill;
    $$('.skill-card').forEach(card => card.classList.toggle('is-hidden', filter !== 'all' && card.dataset.category !== filter));
  }));

  // Project filtering
  $$('.project-filters [data-project]').forEach(button => button.addEventListener('click', () => {
    $$('.project-filters [data-project]').forEach(item => item.classList.toggle('active', item === button));
    const filter = button.dataset.project;
    $$('.project-card').forEach(card => {
      const categories = card.dataset.category.split(' ');
      card.classList.toggle('is-hidden', filter !== 'all' && !categories.includes(filter));
    });
  }));

  // Project detail modal — content is kept as text, not injected as HTML.
  const projectInfo = {
    heart: { category: 'BIOMEDICAL / EMBEDDED', title: 'ESP32 Heart Sound Recorder', description: 'A prototype concept for capturing and storing heart-sound audio using an ESP32-based system.', highlights: ['Microphone front-end concept using a MAX9814 module.', 'ESP32-based sampling and control logic.', 'Audio file storage concept using a microSD module.'], tags: ['ESP32', 'MAX9814', 'MicroSD', 'Embedded C++'] },
    stick: { category: 'ASSISTIVE / EMBEDDED', title: 'Smart Blind Walking Stick', description: 'An assistive prototype concept designed to detect nearby obstacles and provide alerts to the user.', highlights: ['Distance sensing using an ultrasonic sensor.', 'Alert output through a buzzer or vibration motor.', 'Microcontroller-based sensor processing.'], tags: ['Ultrasonic Sensor', 'Arduino', 'Buzzer', 'Embedded C++'] },
    temp: { category: 'SENSING / EMBEDDED', title: 'Digital Temperature Monitor', description: 'A digital temperature monitoring prototype using a microcontroller and a digital temperature sensor.', highlights: ['Temperature reading through a DS18B20 sensor.', 'OneWire communication interface.', 'Expandable concept for displaying or logging readings.'], tags: ['Arduino UNO', 'DS18B20', 'OneWire', 'C/C++'] },
    fitness: { category: 'SOFTWARE / AI', title: 'Fitness & Nutrition AI Agent', description: 'A software concept for recording fitness and nutrition information through a conversational bot.', highlights: ['Python-based bot workflow.', 'Structured data storage using SQLite.', 'Potential integration with a language model API.'], tags: ['Python', 'SQLite', 'Telegram Bot'] }
  };
  const modal = $('#projectModal');
  const closeModal = () => { modal.classList.remove('open'); modal.setAttribute('aria-hidden', 'true'); document.body.style.overflow = ''; };
  $$('.project-open').forEach(button => button.addEventListener('click', () => {
    const data = projectInfo[button.dataset.open];
    if (!data) return;
    $('#modalCategory').textContent = data.category;
    $('#modalTitle').textContent = data.title;
    $('#modalDescription').textContent = data.description;
    const list = $('#modalHighlights'); list.replaceChildren();
    data.highlights.forEach(item => { const li = document.createElement('li'); li.textContent = item; list.appendChild(li); });
    const tags = $('#modalTags'); tags.replaceChildren();
    data.tags.forEach(item => { const span = document.createElement('span'); span.textContent = item; tags.appendChild(span); });
    modal.classList.add('open'); modal.setAttribute('aria-hidden', 'false'); document.body.style.overflow = 'hidden'; $('#modalClose').focus();
  }));
  $('#modalClose').addEventListener('click', closeModal);
  $$('[data-close-modal]').forEach(item => item.addEventListener('click', closeModal));
  document.addEventListener('keydown', event => { if (event.key === 'Escape' && modal.classList.contains('open')) closeModal(); });

  // Contact email: replace this value with your real email address.
  const contactEmail = 'YOUR_EMAIL@example.com';
  $('#emailLink').href = `mailto:${contactEmail}`;
  const toast = $('#toast'); let toastTimer;
  function showToast(message) {
    toast.textContent = message; toast.classList.add('show');
    clearTimeout(toastTimer); toastTimer = setTimeout(() => toast.classList.remove('show'), 2400);
  }
  $('#copyEmail').addEventListener('click', async () => {
    if (contactEmail.includes('YOUR_EMAIL')) { showToast('Add your email address in script.js first.'); return; }
    try { await navigator.clipboard.writeText(contactEmail); showToast('Email copied to clipboard.'); }
    catch { showToast(`Your email: ${contactEmail}`); }
  });
});
