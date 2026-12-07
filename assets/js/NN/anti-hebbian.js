/* Four-bar feature-learning experiment, adapted from Foldiak (1990).
 * All filters and statistics are computed from the local learning rules below.
 */
const NNAntiHebbian = (() => {
  'use strict';

  const probability = 0.2;
  const trainingLength = 4000;
  const barNames = ['Horizontal bar 1', 'Horizontal bar 2', 'Vertical bar 1', 'Vertical bar 2'];
  const bars = Array.from({ length: 4 }, (_, feature) =>
    Array.from({ length: 16 }, (__, pixel) =>
      Number(feature < 2 ? Math.floor(pixel / 4) === feature + 1 : pixel % 4 === feature - 1)));
  const patterns = Array.from({ length: 16 }, (_, mask) =>
    Array.from({ length: 16 }, (__, pixel) =>
      Number(bars.some((bar, feature) => (mask & (1 << feature)) && bar[pixel]))));
  const patternProbabilities = patterns.map((_, mask) => {
    const count = [0, 1, 2, 3].filter(bit => mask & (1 << bit)).length;
    return probability ** count * (1 - probability) ** (4 - count);
  });

  function randomGenerator(seed) {
    let state = seed >>> 0;
    return () => {
      state = (Math.imul(1664525, state) + 1013904223) >>> 0;
      return state / 4294967296;
    };
  }

  function model(random, lateral) {
    return {
      lateral,
      filters: Array.from({ length: 4 }, () => Array.from({ length: 16 }, () => random() * 0.25)),
      weights: Array.from({ length: 4 }, () => Array(4).fill(0)),
      thresholds: Array(4).fill(0.5)
    };
  }

  function respond(network, input) {
    let output = Array(4).fill(0);
    const drive = network.filters.map((filter, i) =>
      filter.reduce((sum, weight, pixel) => sum + weight * input[pixel], -network.thresholds[i]));
    // Relax the continuous recurrent state before thresholding its settled activity.
    for (let step = 0; step < 80; step += 1) {
      output = output.map((value, i) => {
        const field = network.weights[i].reduce((sum, weight, j) => sum + weight * output[j], drive[i]);
        return value + 0.2 * (1 / (1 + Math.exp(-10 * field)) - value);
      });
    }
    return output.map(value => Number(value > 0.5));
  }

  function learn(network, input) {
    const output = respond(network, input);
    network.filters.forEach((filter, i) => {
      filter.forEach((weight, pixel) => {
        filter[pixel] += 0.02 * output[i] * (input[pixel] - weight);
      });
      // Both comparison networks use the same activity regulation.
      network.thresholds[i] += 0.01 * (output[i] - probability);
      if (network.lateral) {
        network.weights[i].forEach((weight, j) => {
          network.weights[i][j] = i === j ? 0 : Math.min(0,
            weight - 0.05 * (output[i] * output[j] - probability ** 2));
        });
      }
    });
  }

  function statistics(network) {
    // Exact evaluation on every possible patch, weighted by its sampling probability.
    const outputs = patterns.map(input => respond(network, input));
    const means = Array.from({ length: 4 }, (_, i) =>
      outputs.reduce((sum, output, k) => sum + patternProbabilities[k] * output[i], 0));
    const correlations = means.map((mean, i) => means.map((other, j) => {
      const denominator = Math.sqrt(mean * (1 - mean) * other * (1 - other));
      if (denominator < 1e-10) return null;
      const joint = outputs.reduce((sum, output, k) => sum + patternProbabilities[k] * output[i] * output[j], 0);
      return Math.max(-1, Math.min(1, (joint - mean * other) / denominator));
    }));
    const pairs = [];
    for (let i = 0; i < 4; i += 1) {
      for (let j = i + 1; j < 4; j += 1) pairs.push(correlations[i][j]);
    }
    return {
      means,
      correlations,
      // A silent or constant unit is undefined, not evidence of successful decorrelation.
      meanAbsoluteCorrelation: pairs.some(value => value === null)
        ? null : pairs.reduce((sum, value) => sum + Math.abs(value), 0) / pairs.length
    };
  }

  function experiment(seed = 42) {
    // Identical initialization and exactly the same samples in both conditions.
    const plain = model(randomGenerator(seed), false);
    const lateral = model(randomGenerator(seed), true);
    const random = randomGenerator(seed + 1);
    return { plain, lateral, random, steps: 0, input: patterns[0].slice() };
  }

  function advance(state, count) {
    const end = Math.min(trainingLength, state.steps + count);
    while (state.steps < end) {
      let mask = 0;
      for (let feature = 0; feature < 4; feature += 1) {
        if (state.random() < probability) mask |= 1 << feature;
      }
      state.input = patterns[mask];
      learn(state.plain, state.input);
      learn(state.lateral, state.input);
      state.steps += 1;
    }
    return state;
  }

  function testPattern(state, mask) {
    const input = patterns[mask];
    const plain = respond(state.plain, input);
    const lateral = respond(state.lateral, input);
    // Identify preferences after learning by probing each isolated bar.
    // No target feature is assigned to a neuron during training.
    const isolated = bars.map(bar => respond(state.lateral, bar));
    const featureUnits = isolated.map(output => output.reduce((units, active, unit) => {
      if (active) units.push(unit);
      return units;
    }, []));
    const oneToOne = featureUnits.every(units => units.length === 1) &&
      new Set(featureUnits.map(units => units[0])).size === 4;
    const preferences = Array(4).fill(null);
    const missed = [];
    const unexpected = [];
    if (oneToOne) {
      featureUnits.forEach(([unit], feature) => {
        preferences[unit] = barNames[feature];
        const present = Boolean(mask & (1 << feature));
        if (present && !lateral[unit]) missed.push(barNames[feature]);
        if (!present && lateral[unit]) unexpected.push(barNames[feature]);
      });
    }
    return { input, plain, lateral, preferences, oneToOne, missed, unexpected,
      probability: patternProbabilities[mask] };
  }

  function initialize(widget) {
    let state = experiment();
    let timer = null;
    const status = widget.querySelector('[data-ah-status]');
    const comparison = widget.querySelector('[data-ah-comparison]');
    const run = widget.querySelector('[data-ah-run]');
    const step = widget.querySelector('[data-ah-step]');
    const controls = widget.querySelector('[data-ah-controls]');
    const progress = widget.querySelector('progress');
    const count = widget.querySelector('[data-ah-count]');
    const testing = widget.querySelector('[data-ah-testing]');
    const testBars = testing.querySelector('fieldset');
    const barToggles = Array.from(testBars.querySelectorAll('input'));
    const testComparison = testing.querySelector('[data-ah-test-comparison]');
    const testFeedback = testing.querySelector('[data-ah-test-feedback]');
    const matrixHost = widget.querySelector('[data-ah-matrix]');
    const cards = [];
    const testCards = [];

    function activations(values, label, preferences = []) {
      const group = document.createElement('div');
      group.className = 'nn-ah-activations';
      group.setAttribute('role', 'group');
      group.setAttribute('aria-label', label);
      values.forEach((value, unit) => {
        const cell = document.createElement('div');
        cell.className = 'nn-ah-unit';
        cell.dataset.active = String(Boolean(value));
        const activity = document.createElement('strong');
        activity.textContent = String(value);
        const name = document.createElement('span');
        name.textContent = `Unit ${unit + 1}`;
        cell.append(activity, name);
        if (preferences[unit]) {
          const preference = document.createElement('small');
          preference.textContent = preferences[unit];
          cell.appendChild(preference);
        }
        group.appendChild(cell);
      });
      return group;
    }

    function pixelGrid(values, label) {
      const grid = document.createElement('div');
      grid.className = 'nn-ah-pixels';
      grid.setAttribute('role', 'img');
      grid.setAttribute('aria-label', label);
      values.forEach(value => {
        const pixel = document.createElement('span');
        pixel.style.backgroundColor = `rgb(${Math.round(255 - value * 180)}, ${Math.round(255 - value * 208)}, ${Math.round(255 - value * 95)})`;
        grid.appendChild(pixel);
      });
      return grid;
    }

    comparison.replaceChildren();
    ['Hebbian feedforward learning', 'Hebbian + anti-Hebbian learning'].forEach(title => {
      const card = document.createElement('section');
      card.className = 'nn-ah-card';
      const heading = document.createElement('h5');
      heading.textContent = title;
      const filters = document.createElement('div');
      filters.className = 'nn-ah-filters';
      const metric = document.createElement('p');
      const activity = document.createElement('p');
      activity.className = 'nn-ah-activity';
      const liveLabel = document.createElement('p');
      liveLabel.className = 'nn-ah-response-label';
      liveLabel.textContent = 'Response to the latest training patch (1 = active, 0 = inactive)';
      const live = document.createElement('div');
      card.append(heading, filters, metric, activity, liveLabel, live);
      comparison.appendChild(card);
      cards.push({ filters, metric, activity, live });

      const testCard = document.createElement('section');
      testCard.className = 'nn-ah-card';
      const testHeading = document.createElement('h6');
      testHeading.textContent = title;
      const response = document.createElement('div');
      testCard.append(testHeading, response);
      testComparison.appendChild(testCard);
      testCards.push(response);
    });

    const table = document.createElement('table');
    table.className = 'nn-ah-matrix';
    const caption = document.createElement('caption');
    caption.textContent = 'Signed lateral weights: row i receives inhibition from column j.';
    const head = document.createElement('thead');
    const headings = document.createElement('tr');
    const corner = document.createElement('th');
    corner.textContent = 'To / From';
    corner.setAttribute('scope', 'col');
    headings.appendChild(corner);
    for (let unit = 1; unit <= 4; unit += 1) {
      const label = document.createElement('th');
      label.textContent = `Unit ${unit}`;
      label.setAttribute('scope', 'col');
      headings.appendChild(label);
    }
    head.appendChild(headings);
    const body = document.createElement('tbody');
    const weightCells = Array.from({ length: 4 }, (_, i) => {
      const row = document.createElement('tr');
      const label = document.createElement('th');
      label.textContent = `Unit ${i + 1}`;
      label.setAttribute('scope', 'row');
      row.appendChild(label);
      const cells = Array.from({ length: 4 }, (__, j) => {
        const cell = document.createElement('td');
        if (i === j) cell.className = 'nn-ah-no-self';
        row.appendChild(cell);
        return cell;
      });
      body.appendChild(row);
      return cells;
    });
    table.append(caption, head, body);
    matrixHost.appendChild(table);

    const renderTest = () => {
      const complete = state.steps >= trainingLength;
      testBars.disabled = !complete;
      testComparison.hidden = !complete;
      const mask = barToggles.reduce((bits, toggle, feature) =>
        toggle.checked ? bits | (1 << feature) : bits, 0);
      testing.querySelector('[data-ah-test-input]').replaceChildren(pixelGrid(patterns[mask],
        'Selected input patch: ' + (barNames.filter((_, feature) => mask & (1 << feature)).join(', ') || 'no bars') + '.'));
      if (!complete) {
        testFeedback.textContent = 'Finish training on 4,000 patches to enable the bar controls. The activations above show responses during training.';
        return;
      }
      const result = testPattern(state, mask);
      testCards[0].replaceChildren(activations(result.plain, 'Hebbian-only responses to the selected patch'));
      testCards[1].replaceChildren(activations(result.lateral, 'Combined-network responses to the selected patch', result.preferences));
      const frequency = `This exact bar combination occurs in ${(result.probability * 100).toFixed(2)}% of generated patches. `;
      let explanation = 'Compare which units respond in each network. ';
      if (result.oneToOne) {
        explanation = result.missed.length || result.unexpected.length
          ? (result.missed.length ? `The combined network misses ${result.missed.join(' and ')}. ` : '') +
            (result.unexpected.length ? `It also responds for absent ${result.unexpected.join(' and ')}. ` : '') +
            'Low average correlation does not guarantee perfect feature recovery on every patch.'
          : 'The combined network responds to the selected bars according to its isolated-bar preferences.';
      }
      testFeedback.textContent = frequency + explanation;
    };

    const render = () => {
      [state.plain, state.lateral].forEach((network, index) => {
        cards[index].filters.replaceChildren(...network.filters.map((filter, i) => {
          const figure = document.createElement('figure');
          const caption = document.createElement('figcaption');
          caption.textContent = `Unit ${i + 1}`;
          figure.append(pixelGrid(filter, `Learned 4 by 4 filter for unit ${i + 1}; darker pixels have larger weights.`), caption);
          return figure;
        }));
        const result = statistics(network);
        cards[index].metric.textContent = 'Mean absolute output correlation: ' +
          (result.meanAbsoluteCorrelation === null ? 'undefined (a unit is constant).' : result.meanAbsoluteCorrelation.toFixed(4));
        cards[index].activity.textContent = 'Active on ' + result.means.map(mean => `${Math.round(mean * 100)}%`).join(', ') + ' of patches (units 1–4).';
        cards[index].live.replaceChildren(activations(respond(network, state.input),
          'Unit responses to the latest training patch'));
      });
      const input = widget.querySelector('[data-ah-input]');
      input.replaceChildren(pixelGrid(state.input, 'Most recently presented 4 by 4 camera patch.'));
      progress.value = state.steps;
      count.textContent = `${state.steps.toLocaleString()} / ${trainingLength.toLocaleString()} patches`;
      step.disabled = state.steps >= trainingLength;
      run.disabled = state.steps >= trainingLength;
      weightCells.forEach((row, i) => row.forEach((cell, j) => {
        const weight = state.lateral.weights[i][j];
        // Fixed scale across time: changing the scale would hide weight evolution.
        const strength = Math.min(1, -weight / 2.5);
        cell.textContent = weight.toFixed(3);
        cell.setAttribute('aria-label', `From unit ${j + 1} to unit ${i + 1}: ${weight.toFixed(3)}${i === j ? '; no self-connection' : ''}`);
        if (i !== j) {
          const rgb = [255 - 148 * strength, 255 - 222 * strength, 255 - 87 * strength].map(Math.round);
          cell.style.backgroundColor = `rgb(${rgb.join(', ')})`;
          const linear = rgb.map(channel => {
            const value = channel / 255;
            return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
          });
          const luminance = linear[0] * 0.2126 + linear[1] * 0.7152 + linear[2] * 0.0722;
          cell.style.color = luminance > 0.179 ? '#000000' : '#ffffff';
        }
      }));
      renderTest();
    };
    const stop = () => {
      if (timer !== null) window.clearInterval(timer);
      timer = null;
      run.textContent = 'Animate training';
    };
    const batch = () => {
      advance(state, 100);
      render();
      if (state.steps >= trainingLength) {
        stop();
        status.textContent = 'Training complete. Use the bar controls below to test both networks, and compare the learned lateral weights. Reset to repeat the experiment.';
      }
    };
    step.addEventListener('click', () => {
      stop();
      batch();
      if (state.steps < trainingLength) status.textContent = `Presented ${state.steps} patches. Compare the two networks or continue training.`;
    });
    run.addEventListener('click', () => {
      if (timer !== null) {
        stop();
        status.textContent = `Paused after ${state.steps} patches.`;
        return;
      }
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        batch();
        if (state.steps < trainingLength) status.textContent = `Presented ${state.steps} patches. Reduced-motion mode uses one batch per click.`;
        return;
      }
      run.textContent = 'Pause training';
      status.textContent = 'Training both networks on the same patches.';
      timer = window.setInterval(batch, 120);
    });
    widget.querySelector('[data-ah-reset]').addEventListener('click', () => {
      stop();
      state = experiment();
      barToggles.forEach(toggle => { toggle.checked = true; });
      render();
      status.textContent = 'Reset. Both networks start with identical random filters. Choose a training control to begin.';
    });
    window.addEventListener('pagehide', stop, { once: true });
    barToggles.forEach(toggle => toggle.addEventListener('change', renderTest));
    render();
    controls.hidden = false;
    testing.hidden = false;
    widget.querySelector('[data-ah-lateral]').hidden = false;
    status.textContent = 'Both networks start with identical random filters. Choose a training control to begin.';
  }

  if (typeof document !== 'undefined') {
    document.addEventListener('DOMContentLoaded', () => {
      document.querySelectorAll('[data-nn-anti-hebbian]').forEach(initialize);
    });
  }
  return { experiment, advance, respond, statistics, testPattern, patterns, bars, barNames, trainingLength };
})();
