// Multiple-choice questions for the Deep Learning for Autonomous Vehicles lessons.
//
// Markup:
// <div class="dlav-mcq" data-answer="b">            (several correct options: data-answer="a,c")
//   <p class="dlav-q">Question text</p>
//   <label><input type="radio" name="q1" value="a"> Option A</label>
//   <label><input type="radio" name="q1" value="b"> Option B</label>
//   <button type="button">Check answer</button>
//   <div class="dlav-result" aria-live="polite"></div>
//   <div class="dlav-explain">Why the answer is right.</div>
// </div>
// Use type="checkbox" instead of "radio" when more than one option is correct.
(function () {
  function toSet(list) {
    return list.map(function (s) { return s.trim(); }).filter(Boolean).sort().join(',');
  }

  function setUp(block) {
    var button = block.querySelector('button');
    var result = block.querySelector('.dlav-result');
    if (!button || !result) return;

    button.addEventListener('click', function () {
      var correct = toSet((block.getAttribute('data-answer') || '').split(','));
      var picked = toSet(Array.prototype.map.call(
        block.querySelectorAll('input:checked'),
        function (input) { return input.value; }
      ));

      block.classList.remove('is-correct', 'is-incorrect');
      if (!picked) {
        result.textContent = 'Select an answer first.';
        return;
      }
      var ok = picked === correct;
      block.classList.add('is-answered', ok ? 'is-correct' : 'is-incorrect');
      result.textContent = ok ? 'Correct.' : 'Not quite. Read the explanation below and try again.';
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    Array.prototype.forEach.call(document.querySelectorAll('.dlav-mcq'), setUp);
  });
})();
