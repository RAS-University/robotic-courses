/* Local teaching demonstrations for the revised NN lesson. */
const NNLesson = (() => {
  'use strict';

  function predict(weights, bias, inputs) {
    return weights.reduce((sum, weight, i) => sum + weight * inputs[i], bias) >= 0 ? 1 : 0;
  }

  function learnPerceptron(weights, bias, inputs, target, rate) {
    const prediction = predict(weights, bias, inputs);
    const error = target - prediction;
    return {
      weights: weights.map((weight, i) => weight + rate * error * inputs[i]),
      bias: bias + rate * error,
      prediction
    };
  }

  function hopfieldWeights(patterns) {
    return patterns[0].map((_, i) => patterns[0].map((__, j) =>
      i === j ? 0 : patterns.reduce((sum, pattern) => sum + pattern[i] * pattern[j], 0) / patterns[0].length
    ));
  }

  function energy(state, weights) {
    return -0.5 * state.reduce((sum, value, i) =>
      sum + value * weights[i].reduce((field, weight, j) => field + weight * state[j], 0), 0);
  }

  function hopfieldSweep(state, weights) {
    const next = state.slice();
    // Asynchronous updates: later neurons see the new states of earlier neurons.
    next.forEach((old, i) => {
      const field = weights[i].reduce((sum, weight, j) => sum + weight * next[j], 0);
      next[i] = field > 0 ? 1 : field < 0 ? -1 : old;
    });
    return next;
  }

  function initialize(root) {
    root.querySelectorAll('[data-nn-quiz]').forEach(form => {
      const feedback = form.querySelector('[data-nn-summary]') || form.querySelector('[role="status"]');
      form.addEventListener('submit', event => {
        event.preventDefault();
        if (form.dataset.quizType === 'true-false') {
          const statements = Array.from(form.querySelectorAll('[data-nn-statement]'));
          let answered = 0;
          let correct = 0;
          statements.forEach(statement => {
            const selected = statement.querySelector('input:checked');
            const result = statement.querySelector('[role="status"]');
            if (!selected) {
              result.textContent = 'Choose True or False.';
              delete result.dataset.result;
              return;
            }
            answered += 1;
            const ok = selected.value === statement.dataset.answer;
            if (ok) correct += 1;
            result.textContent = (ok ? 'Correct. ' : 'Try again. ') + (ok ? statement.dataset.explanation : statement.dataset.hint);
            result.dataset.result = ok ? 'correct' : 'incorrect';
          });
          feedback.textContent = answered < statements.length
            ? `Answer every statement. Answered ${answered} of ${statements.length}; ${correct} correct so far.`
            : `${correct} of ${statements.length} correct. ${correct === statements.length ? 'All statements are correct.' : 'Review the feedback and try again.'}`;
          if (answered === statements.length) {
            feedback.dataset.result = correct === statements.length ? 'correct' : 'incorrect';
          } else {
            delete feedback.dataset.result;
          }
          return;
        }
        const selected = form.querySelector('input:checked');
        if (!selected) {
          feedback.textContent = 'Choose an answer first.';
          delete feedback.dataset.result;
          return;
        }
        const correct = selected.value === form.dataset.answer;
        feedback.textContent = (correct ? 'Correct. ' : 'Try again. ') + (correct ? form.dataset.explanation : form.dataset.hint);
        feedback.dataset.result = correct ? 'correct' : 'incorrect';
      });
      form.addEventListener('reset', () => {
        feedback.textContent = '';
        delete feedback.dataset.result;
        form.querySelectorAll('[data-nn-statement] [role="status"]').forEach(result => {
          result.textContent = '';
          delete result.dataset.result;
        });
      });
    });

    const widget = root.querySelector('[data-nn-perceptron]');
    if (widget) {
      const inputs = [1, 0.5];
      const sliders = Array.from(widget.querySelectorAll('input[type="range"]'));
      const render = () => {
        const [w1, w2, bias] = sliders.map(slider => Number(slider.value));
        sliders.forEach(slider => {
          widget.querySelector(`[data-value="${slider.name}"]`).textContent = Number(slider.value).toFixed(1);
        });
        const score = w1 * inputs[0] + w2 * inputs[1] + bias;
        widget.querySelector('[data-nn-output]').textContent = `Score = ${score.toFixed(2)}; output = ${predict([w1, w2], bias, inputs)}. Target = 1.`;
      };
      sliders.forEach(slider => slider.addEventListener('input', render));
      widget.querySelector('button').addEventListener('click', () => {
        const [w1, w2, bias] = sliders.map(slider => Number(slider.value));
        const update = learnPerceptron([w1, w2], bias, inputs, 1, 0.2);
        // Half-step input and a 0.2 rate produce updates aligned to 0.1 slider steps.
        [...update.weights, update.bias].forEach((value, i) => { sliders[i].value = value.toFixed(1); });
        render();
        widget.querySelector('[data-nn-feedback]').textContent = update.prediction === 1
          ? 'The example is already classified correctly, so the perceptron makes no update.'
          : 'One update used target − prediction = 1 and learning rate 0.2. Weights and bias increased.';
      });
      render();
    }

    const memory = root.querySelector('[data-nn-memory]');
    if (memory) {
      const patterns = [
        ['01110', '10001', '10001', '10001', '01110'],
        ['00100', '01100', '00100', '00100', '01110']
      ].map(rows => rows.join('').split('').map(bit => bit === '1' ? 1 : -1));
      const weights = hopfieldWeights(patterns);
      const buttons = Array.from(memory.querySelectorAll('[data-cell]'));
      const status = memory.querySelector('[role="status"]');
      let state = patterns[0].slice();
      let sweeps = 0;
      let timer = null;
      const stop = () => {
        if (timer !== null) window.clearInterval(timer);
        timer = null;
        memory.querySelector('[data-run]').textContent = 'Animate recall';
      };
      const render = message => {
        buttons.forEach((button, i) => {
          button.setAttribute('aria-pressed', String(state[i] === 1));
          button.classList.toggle('nn-pixel-on', state[i] === 1);
        });
        const match = patterns.findIndex(pattern => pattern.every((value, i) => value === state[i]));
        status.textContent = `${message} Sweeps: ${sweeps}. Energy: ${energy(state, weights).toFixed(2)}. ${match >= 0 ? 'Stored digit: ' + match + '.' : 'Not an exact stored pattern.'}`;
      };
      const step = () => {
        const next = hopfieldSweep(state, weights);
        const stable = next.every((value, i) => value === state[i]);
        state = next;
        sweeps += 1;
        if (stable) stop();
        render(stable ? 'Stable state reached.' : 'Updated each neuron once, in sequence.');
      };
      buttons.forEach((button, i) => button.addEventListener('click', () => {
        stop(); state[i] *= -1; sweeps = 0; render('Pixel flipped.');
      }));
      memory.querySelector('[data-load]').addEventListener('click', () => {
        stop(); state = patterns[Number(memory.querySelector('select').value)].slice(); sweeps = 0; render('Stored pattern loaded.');
      });
      memory.querySelector('[data-corrupt]').addEventListener('click', () => {
        stop();
        // Repeatable corruption makes the exercise easy to reproduce.
        [2, 7, 18].forEach(i => { state[i] *= -1; });
        sweeps = 0; render('Three pixels flipped.');
      });
      memory.querySelector('[data-step]').addEventListener('click', () => { stop(); step(); });
      memory.querySelector('[data-run]').addEventListener('click', () => {
        if (timer !== null) { stop(); return; }
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { step(); return; }
        memory.querySelector('[data-run]').textContent = 'Pause recall';
        timer = window.setInterval(step, 700);
      });
      window.addEventListener('pagehide', stop, { once: true });
      render('Click pixels to create a noisy cue.');
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    const root = document.querySelector('.nn-lesson');
    if (root) initialize(root);
  });

  return { predict, learnPerceptron, hopfieldWeights, energy, hopfieldSweep };
})();
