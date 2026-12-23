// Deep Learning for Autonomous Vehicles: heading and table-of-contents numbers.
// Same look as the site's numbered layout (assets/js/numbered/numbered-toc.js), but with a
// three-part prefix, because each lecture is a sub-page of section 11.9 (e.g. 11.9.2).
// The prefix comes from the wrapper: <div class="dlav-lesson" data-number="11.9.2">.
// H1 gets the prefix, H2 prefix.k, H3 prefix.k.m; H4 is not numbered.
document.addEventListener('DOMContentLoaded', function () {
  const wrapper = document.querySelector('.dlav-lesson[data-number]');
  if (!wrapper) return;
  const prefix = wrapper.getAttribute('data-number').trim();
  if (!prefix) return;

  let h2 = 0, h3 = 0;
  const numbers = {};
  wrapper.querySelectorAll('h1, h2, h3').forEach(function (h) {
    if (!h.id) return;
    if (h.tagName === 'H1') { numbers[h.id] = prefix; }
    else if (h.tagName === 'H2') { h2 += 1; h3 = 0; numbers[h.id] = prefix + '.' + h2; }
    else { h3 += 1; numbers[h.id] = prefix + '.' + h2 + '.' + h3; }
  });

  const toc = wrapper.querySelector('#markdown-toc');
  if (toc) {
    toc.querySelectorAll('a[href^="#"]').forEach(function (a) {
      const n = numbers[a.getAttribute('href').slice(1)];
      if (!n || a.querySelector('.toc-number')) return;
      const span = document.createElement('span');
      span.className = 'toc-number';
      span.textContent = n + ' ';
      a.insertBefore(span, a.firstChild);
    });
  }

  wrapper.querySelectorAll('h1, h2, h3').forEach(function (h) {
    const n = numbers[h.id];
    if (!n || h.querySelector('.heading-number')) return;
    const span = document.createElement('span');
    span.className = 'heading-number';
    span.textContent = n + ' ';
    const anchor = h.querySelector('a.anchor-heading');
    if (anchor && anchor.parentNode === h) h.insertBefore(span, anchor.nextSibling);
    else h.insertBefore(span, h.firstChild);
  });
});
