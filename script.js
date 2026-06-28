// Scroll reveal animation
document.addEventListener('DOMContentLoaded', () => {
  const revealEls = document.querySelectorAll('.domain-card, .about-inner, .section-header');

  revealEls.forEach(el => el.classList.add('reveal'));

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry, i) => {
      if (entry.isIntersecting) {
        setTimeout(() => {
          entry.target.classList.add('visible');
        }, entry.target.dataset.delay || 0);
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1 });

  // Stagger domain cards
  document.querySelectorAll('.domain-card').forEach((card, i) => {
    card.dataset.delay = i * 60;
  });

  revealEls.forEach(el => observer.observe(el));

  // Empire map hotspots — "Explore" buttons over each structure
  document.querySelectorAll('.map-hotspot').forEach(btn => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.target;
      if (target) window.open(target, '_blank', 'noopener');
    });
  });

  // Domains grid — clickable cards linking to their respective tools
  document.querySelectorAll('.domain-card-link').forEach(card => {
    const target = card.dataset.target;
    if (!target) return;
    card.addEventListener('click', () => {
      window.open(target, '_blank', 'noopener');
    });
    card.addEventListener('keydown', (event) => {
      if (event.key !== 'Enter' && event.key !== ' ') return;
      event.preventDefault();
      window.open(target, '_blank', 'noopener');
    });
  });
});
