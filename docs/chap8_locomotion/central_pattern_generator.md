---
title: 8.4 Central Pattern Generators
parent: "Chapter 8: Locomotion"
has_children: false
nav_order: 4
layout: numbered
math: mathjax
chapter: 8
section: 4
publish: true
nav_exclude: true
---

<!-- Link external JavaScript file -->
<script src="../questions.js"></script>

<a name="top"></a>
<a href="#top" id="back-to-top" title="Back to Top">🔝​</a>

# Central Pattern Generators

<!-- bundle exec jekyll serve -->
<style>
/* Hide headings below level 2 from the table of contents */
#markdown-toc > li > ul > li > ul {
  display: none;
}

.exercise-accordion {
  margin: 1.5rem 0;
  border: 1px solid #d0d7de;
  border-radius: 8px;
  overflow: hidden;
}
.exercise-accordion > summary {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 1rem 1.25rem;
  cursor: pointer;
  font-size: 1.05rem;
  font-weight: 600;
  background-color: #f6f8fa;
  list-style: none;
}
.exercise-accordion > summary::-webkit-details-marker {
  display: none;
}
.exercise-accordion > summary::after {
  content: "▾";
  font-size: 1.2rem;
  transition: transform 0.25s ease;
}
.exercise-accordion[open] > summary::after {
  transform: rotate(180deg);
}
.exercise-accordion-content {
  padding: 1.25rem;
  border-top: 1px solid #d0d7de;
}
.notation-box {
  background-color: #f6f8fa;
  border: 1px solid #d0d7de;
  border-radius: 8px;
  padding: 1rem 1.25rem;
  margin: 1.5rem 0;
}
.example-heading {
  margin-top: 2rem;
  padding-left: 0.75rem;
  border-left: 4px solid #2563eb;
  font-size: 1.3rem !important;
  font-weight: 700;
  text-transform: none;
  letter-spacing: normal;
}
</style>
- Table of Contents
{:toc}

## Course overview

A Central Pattern Generator (CPG) is a dynamical system that produces rhythmic activity on its own, and it is one of the most direct ways of generating the motion of a legged robot. This page shows how to build one, starting from a single oscillator and ending with a controller that walks, changes gait, and adapts.

The guiding question is:

> **How can a small network of oscillators generate the rhythm of locomotion, and how do we design that network so that it produces the gait we want, on the robot we have?**

Here is a video of Salamandra robotica II, an amphibious robot developed at the EPFL Biorobotics Laboratory:

<div style="text-align: center;">
  <iframe
    width="700"
    height="394"
    src="https://www.youtube.com/embed/YVU8M_xcZec"
    title="Salamandra robotica II transitions from walking to swimming"
    frameborder="0"
    allowfullscreen>
  </iframe>
</div>

Salamandra robotica II is inspired by the salamander. Here it moves from walking to swimming, the kind of gait transition this page explains.

*Source: "Salamandra robotica II transitions from walking to swimming," video by the EPFL Biorobotics Laboratory, IEEE Spectrum ([youtube.com/watch?v=YVU8M_xcZec](https://www.youtube.com/watch?v=YVU8M_xcZec)).*

A CPG is attractive for a simple reason: it turns a complex coordination problem into a few parameters. Once the network is designed, a command as simple as a single input signal can change the speed of a robot or switch it from walking to trotting, with no trajectory to plan. Designing that network, however, raises several questions. How do we choose the limit cycle? How do we control amplitude and frequency separately? Which output drives which joint? How do we move from one gait to another without the robot falling?

This page builds on earlier results rather than repeating them. The gaits and phase relationships of 8.1 (Module 3), which describe how legs are coordinated, tell us what the coupling between oscillators must produce. The return maps of § 8.2.3.4, used there to analyse periodic gaits, let us prove that a limit cycle is stable. Finally, the Cost of Transport of § 8.2.4 lets us evaluate the efficiency of the gaits we generate.

By the end of this page, you will be able to:

- Explain how the spinal cord produces rhythm, and what this implies for robot control;
- Design an oscillator, as a neural network or as differential equations, with independent control of amplitude and frequency, and prove that its limit cycle is stable;
- Couple oscillators and map their outputs to joints, to generate and switch gaits on quadrupeds, hexapods and bipeds;
- Combine a rhythmic controller with sensory feedback and discrete movements;
- Make an oscillator adapt its frequency to an input signal.


### A note on notation

<div class="notation-box" markdown="1">

- $x, y$: the state variables of an oscillator
- $r$: the amplitude of an oscillator; $\theta$: its phase (rad)
- $\mu$: the parameter that sets the amplitude; $\gamma$: the gain that sets how fast the amplitude converges
- $\omega$: the intrinsic frequency of an oscillator (rad/s)
- $w\_{ij}$: the coupling weight from oscillator $j$ to oscillator $i$; $\varphi\_{ij}$: the phase bias between them
- $\Phi\_i$: the desired phase of oscillator $i$ in a gait; $\psi$: a phase difference
- $\beta$: the duty factor of a leg
- $d$: a descending drive signal
- $F$: an external input to an oscillator; $\epsilon$: the strength of that input

Be careful with two symbols. Here, $\omega$ is an oscillator frequency, and not the LIP frequency $\sqrt{g/z\_0}$ of 8.2. Likewise, $r$ is an amplitude, and not the current leg length of the SLIP.

</div>

---

## Biological basis of CPGs

### Spinal generation of rhythm

The rhythm of locomotion was long explained as a chain of reflexes, in which the sensory signal from one phase of a step triggers the next. Graham Brown (1911) contradicted this explanation: in cats whose spinal cord and hind-limb sensory nerves had been cut, the flexor and extensor muscles still contracted in alternation. The rhythm is therefore generated within the spinal cord. A neural circuit that produces rhythmic activity without rhythmic input is called a **Central Pattern Generator**.

<figure style="margin: 1.5rem auto; text-align: center;">

  <img
    src="{{ '/assets/images/locomotion/cpg/graham_brown_experiment.svg' | relative_url }}"
    alt="Left: a diagram in which the descending commands from the brain to a spinal circuit and the sensory nerves from the hind limb to that circuit are both cut, while the circuit still drives the flexor and extensor muscles. Right: two square-wave traces showing flexor and extensor activity alternating over time."
    style="width: 90%; max-width: 680px; height: auto;">

  <figcaption style="max-width: 850px; margin: 0.5rem auto; font-size: 0.9rem; color: #4b5563;">
    <strong>Figure 1: The experiment of Graham Brown (1911).</strong>
    The descending commands and the sensory nerves of the hind limb are both cut, and the flexor and extensor muscles still alternate. The traces are schematic, not recorded data.
  </figcaption>

</figure>

Such circuits exist in vertebrates and invertebrates alike. An isolated lamprey spinal cord, with a chemical in the bath as its only stimulus, produces the motor pattern of swimming. This *fictive locomotion* shows that a constant input can produce a rhythmic output. The lamprey spinal cord acts as a chain of coupled oscillators, and the phase lags between them form the travelling wave of swimming. In humans, the evidence is indirect and comes from studies of spinal cord injury.

### Descending control

The brain does not need to specify the timing of each muscle. In the salamander, electrical stimulation of a midbrain region produces walking at low intensity and swimming at higher intensity, and within each gait a stronger stimulus gives a faster rhythm. A single non-rhythmic signal thus sets both the gait and the speed.

<figure style="margin: 1.5rem auto; text-align: center;">

  <img
    src="{{ '/assets/images/locomotion/cpg/drive_frequency_model.svg' | relative_url }}"
    alt="Plot of oscillation frequency against drive. There is no oscillation below a drive of 1 or above 5. Between 1 and 3 the model walks, with frequency rising from 0.2 to 0.6 Hz. At a drive of 3 the frequency jumps and, up to 5, the model swims, with frequency rising from 0.9 to 1.3 Hz."
    style="width: 85%; max-width: 620px; height: auto;">

  <figcaption style="max-width: 850px; margin: 0.5rem auto; font-size: 0.9rem; color: #4b5563;">
    <strong>Figure 2: Gait selection by a single drive signal, in a model of the salamander CPG.</strong>
    Increasing the drive raises the frequency within each gait. At a drive of 3, the limb oscillators saturate, and the model switches from walking to swimming at a higher frequency. These are model frequencies, reduced to fit the robot's motors; in the salamander <em>Pleurodeles waltlii</em>, walking ranges from 0.6 to 1.2 Hz and swimming from 1.6 to 2.9 Hz. Simplified and adapted from Ijspeert et al. (2007), Fig. 2.
  </figcaption>

</figure>

### Sensory modulation

Sensory feedback is not required for the rhythm, but it shapes it. It can speed the rhythm up, slow it down or reset its phase, and so adapts the motor pattern to the body and the ground (Marder & Bucher, 2001). A decerebrate cat on a treadmill receives no command from the brain but keeps its sensory feedback, and it still produces coordinated stepping that adapts to the belt (Grillner, 1985).

<figure style="margin: 1.5rem auto; text-align: center;">

  <img
    src="{{ '/assets/images/locomotion/cpg/sensory_modulation_loop.svg' | relative_url }}"
    alt="Block diagram. The brain sends a non-rhythmic command to the CPG in the spinal cord. The CPG sends a rhythmic output to the muscles, which act on the body and the ground. A dashed sensory feedback path returns from the body and the ground to the CPG, and speeds up, slows down or resets the rhythm."
    style="width: 90%; max-width: 680px; height: auto;">

  <figcaption style="max-width: 850px; margin: 0.5rem auto; font-size: 0.9rem; color: #4b5563;">
    <strong>Figure 3: Organisation of locomotor control.</strong>
    The brain sends a non-rhythmic command, the CPG generates the rhythm, and sensory feedback modulates that rhythm.
  </figcaption>

</figure>

### From biological to robotic CPGs

Robotic CPGs keep these principles and leave out the biological detail (Ijspeert, 2008). The engineering definition is:

> A CPG is a dynamical system capable of autonomously generating rhythmic activity, typically implemented as a set of coupled nonlinear oscillators or as a recurrent neural network.

Such a system oscillates with no reference trajectory, takes a few low-dimensional signals as its command, and uses feedback only to modulate its rhythm. A CPG-driven robot therefore keeps stepping when a sensor fails.

<details class="exercise-accordion" markdown="1">

<summary>
  <span>Quiz 1 : Biological basis of CPGs</span>
</summary>

<div class="exercise-accordion-content" markdown="1">

##### Question 1: Graham Brown's experiment

Graham Brown cut both the spinal cord and the sensory nerves of the hind limbs of cats, and the muscles still contracted in alternation. What does this show?

<label style="display: block;">
  <input type="radio" name="cpg-bio-q1" value="a"> Stepping is a chain of reflexes, in which each phase triggers the next
</label>
<label style="display: block;">
  <input type="radio" name="cpg-bio-q1" value="b"> The brain produces the rhythm of locomotion
</label>
<label style="display: block;">
  <input type="radio" name="cpg-bio-q1" value="c"> The spinal cord can produce a rhythm without commands from the brain and without sensory feedback
</label>
<label style="display: block;">
  <input type="radio" name="cpg-bio-q1" value="d"> Sensory feedback plays no role in locomotion
</label>

<br>

<button
  type="button"
  onclick="checkMCQ(
    'cpg-bio-q1',
    'c',
    'Correct! Both possible sources of rhythm from outside the spinal cord were removed, and the rhythm remained, so it must be generated within the cord.',
    'Incorrect. The experiment removed the input from the brain and the sensory input from the limbs. Ask what is left that could still produce the rhythm. Note also that showing a rhythm can exist without feedback does not show that feedback is useless.'
  )">
  Check answer
</button>

<p id="cpg-bio-q1-feedback"></p>

---

##### Question 2 (True/False): Input and output

A CPG needs a rhythmic input in order to produce a rhythmic output.

<label style="display: block;">
  <input type="radio" name="cpg-bio-q2" value="true"> True
</label>
<label style="display: block;">
  <input type="radio" name="cpg-bio-q2" value="false"> False
</label>

<br>

<button
  type="button"
  onclick="checkTrueFalse(
    'cpg-bio-q2',
    'false',
    'Correct! The isolated lamprey spinal cord produces the pattern of swimming with a chemical in the bath as its only stimulus. The input is not rhythmic, so the rhythm comes from the circuit.',
    'Incorrect. This is the defining property of a CPG: the input carries no rhythm, as in the isolated lamprey spinal cord, and the circuit generates the rhythm itself.'
  )">
  Check answer
</button>

<p id="cpg-bio-q2-feedback"></p>

---

##### Question 3: Stimulating the salamander midbrain

What happens when the stimulation of the salamander midbrain is increased from a low level to a high level?

<label style="display: block;">
  <input type="radio" name="cpg-bio-q3" value="a"> The animal switches from a walking pattern to a swimming pattern
</label>
<label style="display: block;">
  <input type="radio" name="cpg-bio-q3" value="b"> The animal switches from a swimming pattern to a walking pattern
</label>
<label style="display: block;">
  <input type="radio" name="cpg-bio-q3" value="c"> The rhythm stops
</label>
<label style="display: block;">
  <input type="radio" name="cpg-bio-q3" value="d"> The gait stays the same, and only the amplitude changes
</label>

<br>

<button
  type="button"
  onclick="checkMCQ(
    'cpg-bio-q3',
    'a',
    'Correct! Low stimulation gives walking and higher stimulation gives swimming. A single, non-rhythmic signal selects the gait.',
    'Incorrect. In the salamander, low stimulation gives walking and higher stimulation gives swimming. The point for robotics is that one simple signal can select the gait.'
  )">
  Check answer
</button>

<p id="cpg-bio-q3-feedback"></p>

---

##### Question 4: The role of sensory feedback

A robot driven by a CPG loses the signal from a foot-contact sensor. Which statement matches the biological principle of this section?

<label style="display: block;">
  <input type="radio" name="cpg-bio-q4" value="a"> The rhythm stops, because each phase is triggered by a sensory event
</label>
<label style="display: block;">
  <input type="radio" name="cpg-bio-q4" value="b"> The rhythm continues, but it can no longer be adapted using that signal
</label>
<label style="display: block;">
  <input type="radio" name="cpg-bio-q4" value="c"> Nothing changes, because feedback never affects a CPG
</label>
<label style="display: block;">
  <input type="radio" name="cpg-bio-q4" value="d"> The robot must switch to another gait
</label>

<br>

<button
  type="button"
  onclick="checkMCQ(
    'cpg-bio-q4',
    'b',
    'Correct! Feedback modulates the rhythm but is not required for it to exist. Losing a sensor removes some adaptation, not the rhythm itself.',
    'Incorrect. A CPG produces its rhythm on its own, so the rhythm survives. Feedback still matters, however: it is what adapts the rhythm to the body and the ground.'
  )">
  Check answer
</button>

<p id="cpg-bio-q4-feedback"></p>

</div>
</details>

---

## Limit cycles

### Definition

The mathematical object behind a CPG is the limit cycle.

> A **limit cycle** is an isolated periodic solution of a dynamical system: a closed orbit in state space that the system traverses repeatedly. If the limit cycle is stable, a perturbation moves the state off the cycle temporarily, and the system naturally returns to it.

A **perturbation** is a change of the state that is not produced by the dynamics: at an instant $t\_0$, the state jumps from $\mathbf{x}(t\_0)$ to $\mathbf{x}(t\_0) + \Delta\mathbf{x}$, and the system then evolves under its unchanged equations. For a CPG alone, the state is that of the oscillators, and a brief sensory input can perturb it. For a whole robot, the state also includes joint positions and velocities, and a push on the trunk or a leg stopped by an obstacle is a perturbation. A lasting change of a parameter or of an input is not a perturbation: it changes the equations, and may therefore change the limit cycle itself.

The word *isolated* is essential. The harmonic oscillator $\ddot{x} + \omega^2 x = 0$ is periodic, but it has a closed orbit for every amplitude, and its amplitude is set by the initial condition. A perturbation moves it to a neighbouring orbit, where it stays. Isolated closed orbits exist only in nonlinear systems (Strogatz, 2018).

<figure style="margin: 1.5rem auto; text-align: center;">

  <img
    src="{{ '/assets/images/locomotion/cpg/limit_cycle_vs_linear.svg' | relative_url }}"
    alt="Two phase portraits. Left, a linear oscillator: concentric circles, and a perturbation that moves the state from one circle to a larger one, where it stays. Right, a limit cycle: one circle, with one trajectory spiralling onto it from inside and one from outside."
    style="width: 90%; max-width: 680px; height: auto;">

  <figcaption style="max-width: 850px; margin: 0.5rem auto; font-size: 0.9rem; color: #4b5563;">
    <strong>Figure 4: Linear oscillator and stable limit cycle.</strong>
    In a linear oscillator, a perturbation changes the orbit permanently. A stable limit cycle attracts trajectories that start inside or outside it. Nothing measures an error and computes a correction: the return is a property of the flow itself.
  </figcaption>

</figure>

Two properties make a stable limit cycle suited to locomotion:

- **Stability without tracking.** Return to the cycle is a property of the dynamics, not of an error-correcting controller.
- **Phase, not time.** A limit cycle has no clock. Once perturbed, the system may return to the cycle at a different phase. If a leg is delayed by an obstacle, the rhythm continues from where the body actually is.

### The Hopf oscillator

The Hopf oscillator is a simple system whose limit cycle can be chosen directly. With no external input, it is

$$
\dot{x} = (\mu - r^2)x - \omega y , \qquad
\dot{y} = (\mu - r^2)y + \omega x ,
$$

with $r = \sqrt{x^2 + y^2}$. Writing $x = r\cos\theta$ and $y = r\sin\theta$ separates amplitude and phase:

$$
\dot{r} = r(\mu - r^2) , \qquad \dot{\theta} = \omega .
$$

Choosing the limit cycle therefore reduces to choosing two parameters. For $\mu > 0$, the limit cycle is a circle of radius $\sqrt{\mu}$, traversed at angular frequency $\omega$. For $\mu \leq 0$, there is no limit cycle and the state converges to the origin. The value $\mu = 0$ is a Hopf bifurcation, at which the oscillation appears, as at the lower threshold of Figure 2.

<figure style="margin: 1.5rem auto; text-align: center;">

  <img
    src="{{ '/assets/images/locomotion/cpg/hopf_bifurcation.svg' | relative_url }}"
    alt="Four phase portraits of the Hopf oscillator. For mu equal to minus 0.5 and minus 0.1, all trajectories spiral into the origin. For mu equal to 0.1 and 0.4, the origin is unstable, and trajectories from inside and outside spiral onto a circle whose radius grows with mu."
    style="width: 80%; max-width: 560px; height: auto;">

  <figcaption style="max-width: 850px; margin: 0.5rem auto; font-size: 0.9rem; color: #4b5563;">
    <strong>Figure 5: Hopf bifurcation, for $\omega = 1$ rad/s.</strong>
    For $\mu < 0$, all trajectories converge to the origin (black dot), and there is no oscillation. For $\mu > 0$, the origin is unstable (white dot), and all other trajectories converge to a limit cycle (blue) of radius $\sqrt{\mu}$.
  </figcaption>

</figure>

### Stability of the limit cycle

The stability of the cycle follows from the equation for $r$ alone. Let $f(r) = r(\mu - r^2)$, with $\mu > 0$. Its zeros for $r \geq 0$ are $r = 0$ and $r = \sqrt{\mu}$, and its derivative is $f'(r) = \mu - 3r^2$:

$$
f'(0) = \mu > 0 , \qquad f'(\sqrt{\mu}) = -2\mu < 0 .
$$

The origin is therefore unstable and the cycle is stable. A small deviation $\delta = r - \sqrt{\mu}$ decays as $\delta(t) \approx \delta(0)\, e^{-2\mu t}$, so $\mu$ also sets the speed of convergence. The result is not only local: $f(r) > 0$ for $0 < r < \sqrt{\mu}$ and $f(r) < 0$ for $r > \sqrt{\mu}$, so every trajectory except the origin itself converges to the cycle.

<figure style="margin: 1.5rem auto; text-align: center;">

  <img
    src="{{ '/assets/images/locomotion/cpg/hopf_radial_dynamics.svg' | relative_url }}"
    alt="Plot of the rate of change of r against r. The curve is positive between r equal to 0 and the square root of mu, where it crosses the axis, and negative beyond. Arrows on the axis point towards the crossing, which is marked stable. The origin is marked unstable."
    style="width: 80%; max-width: 560px; height: auto;">

  <figcaption style="max-width: 850px; margin: 0.5rem auto; font-size: 0.9rem; color: #4b5563;">
    <strong>Figure 6: Radial dynamics of the Hopf oscillator, for $\mu = 1$.</strong>
    Where $\dot{r} > 0$ the amplitude grows, and where $\dot{r} < 0$ it decays, so both sides flow towards $r = \sqrt{\mu}$.
  </figcaption>

</figure>

The phase behaves differently. Since $\dot{\theta} = \omega$ does not depend on $\theta$, a perturbation of the phase is neither amplified nor corrected: it remains. The amplitude returns to the cycle, while the phase keeps its shift.

### Link with return maps

The same result can be obtained with the return maps of § 8.2.3.4. Take the half-line $\theta = 0$ as the surface of section. Trajectories cross it every period $T = 2\pi/\omega$, so near the cycle

$$
\delta\_{k+1} = e^{-2\mu T}\, \delta\_k = e^{-4\pi\mu/\omega}\, \delta\_k .
$$

The slope of the return map is below 1 for every $\mu > 0$, which is the stability condition of § 8.2.3.4. The same mathematics describes SLIP self-stability, passive-walker gaits, periodic orbits of hybrid zero dynamics, and CPG rhythms. Only the origin of the periodicity differs: mechanics for SLIP and passive walkers, virtual constraints for hybrid zero dynamics, and neural coupling for CPGs.

<details class="exercise-accordion" markdown="1">

<summary>
  <span>Exercise 1 (pen &amp; paper) : Stability of the Hopf limit cycle</span>
</summary>

<div class="exercise-accordion-content" markdown="1">

Consider the Hopf oscillator of this section, with $\mu > 0$.

##### Question 1: Polar form

Using $r^2 = x^2 + y^2$ and $\tan\theta = y/x$, derive the equations for $\dot{r}$ and $\dot{\theta}$.

<details class="exercise-hint">
  <summary><strong>Solution</strong></summary>

  <div markdown="1">

Differentiating $r^2 = x^2 + y^2$ gives $r\dot{r} = x\dot{x} + y\dot{y}$. The terms in $\omega$ cancel, which leaves $r\dot{r} = (\mu - r^2)(x^2 + y^2) = (\mu - r^2)r^2$, so $\dot{r} = r(\mu - r^2)$.

Differentiating $\tan\theta = y/x$ gives $\dot{\theta} = (x\dot{y} - y\dot{x})/r^2$. Here the terms in $(\mu - r^2)$ cancel, which leaves $\dot{\theta} = \omega(x^2 + y^2)/r^2 = \omega$.

  </div>
</details>

##### Question 2: Convergence rate

An oscillator has $\mu = 4$. What is the radius of its limit cycle? How long does a small deviation take to shrink by a factor of $e$?

<details class="exercise-hint">
  <summary><strong>Solution</strong></summary>

  <div markdown="1">

The radius is $\sqrt{\mu} = 2$. A small deviation decays as $e^{-2\mu t} = e^{-8t}$, so it shrinks by a factor of $e$ in $1/8 = 0.125$ s.

  </div>
</details>

##### Question 3: Return map

For $\mu = 1$ and $\omega = 2\pi$ rad/s, compute the slope of the return map at the limit cycle.

<details class="exercise-hint">
  <summary><strong>Solution</strong></summary>

  <div markdown="1">

The period is $T = 1$ s, so the slope is $e^{-2\mu T} = e^{-2} \approx 0.135$. Each cycle reduces a small deviation by a factor of about 7.

  </div>
</details>

</div>
</details>

<details class="exercise-accordion" markdown="1">

<summary>
  <span>Programming Exercise 1 : Simulating a Hopf oscillator</span>
</summary>

<div class="exercise-accordion-content" markdown="1">

This exercise verifies numerically the results of this section.

##### Download the exercise files

Download the package, extract it, and keep every file in the extracted folder. Setup instructions and the questions are in the `README.md` inside.

<a
  href="{{ '/assets/downloads/locomotion/Exercise_Hopf.zip' | relative_url }}"
  download
  style="
    display: inline-block;
    padding: 10px 16px;
    background-color: #0075db;
    color: white;
    text-decoration: none;
    border-radius: 5px;
    font-weight: bold;
  ">
  Download Exercise 1
</a>

You need Python 3.9 or newer, with `numpy` and `matplotlib`. Run `python run_hopf.py portrait --solution` first.

##### What's in the package

```text
Exercise_Hopf/
├── run_hopf.py          the application: five experiments, numbers and figures
├── cpg/
│   ├── hopf.py          TODO 1, 2: the oscillator and Runge-Kutta 4
│   └── analysis.py      TODO 3: the return map
├── solutions/           reference solutions
└── requirements.txt
```

| TODO | Function | Concept |
|---|---|---|
| 1 | `hopf_rhs` | The Hopf oscillator (this section) |
| 2 | `rk4_step` | Numerical integration (§ 8.4.5.5) |
| 3 | `return_map_ratio` | The slope of the return map (this section) |

##### Experiments

Each experiment prints the numbers to check and saves a figure in `results/`.

1. **Phase portrait** (`python run_hopf.py portrait`). All trajectories, from inside and outside the cycle, converge to the circle of radius $\sqrt{\mu}$.
2. **Return map** (`returnmap`). From $(x, y) = (1.01, 0)$, the deviation from $r = 1$ shrinks over one period by a ratio of about 0.134, close to $e^{-2}$.
3. **Perturbation** (`perturbation`). Adding 0.5 to $x$ at $t = 2.25$ s leaves the amplitude unchanged at $t = 7.25$ s, and shifts the phase by about 0.46 rad.
4. **Amplitude** (`amplitude`). The steady amplitude is 0 for $\mu \leq 0$ and $\sqrt{\mu}$ for $\mu > 0$, as in Figure 5.
5. **Integrators** (`integrators`). With forward Euler, the radius of the cycle grows by about 1% at $\Delta t = 1$ ms and 9% at 10 ms. RK4 keeps it at 1.

</div>
</details>

<details class="exercise-accordion" markdown="1">

<summary>
  <span>Quiz 2 : Limit cycles</span>
</summary>

<div class="exercise-accordion-content" markdown="1">

##### Question 1: Why a limit cycle?

Why is a harmonic oscillator not suitable as a CPG?

<label style="display: block;">
  <input type="radio" name="cpg-lc-q1" value="a"> It cannot oscillate at a chosen frequency
</label>
<label style="display: block;">
  <input type="radio" name="cpg-lc-q1" value="b"> Its closed orbits are not isolated, so a perturbation changes its amplitude permanently
</label>
<label style="display: block;">
  <input type="radio" name="cpg-lc-q1" value="c"> It is too expensive to compute
</label>
<label style="display: block;">
  <input type="radio" name="cpg-lc-q1" value="d"> Its solutions are not periodic
</label>

<br>

<button
  type="button"
  onclick="checkMCQ(
    'cpg-lc-q1',
    'b',
    'Correct! A harmonic oscillator has one closed orbit for every amplitude. After a perturbation it stays on the new orbit, whereas a stable limit cycle attracts it back.',
    'Incorrect. A harmonic oscillator is periodic and its frequency is easy to set. The problem is that its orbits form a continuous family, so nothing brings the amplitude back after a perturbation.'
  )">
  Check answer
</button>

<p id="cpg-lc-q1-feedback"></p>

---

##### Question 2: Parameters of the Hopf oscillator

A Hopf oscillator must oscillate with an amplitude of 3. Which value of the parameter should be chosen?

<label style="display: block;">
  <input type="radio" name="cpg-lc-q2" value="a"> The parameter that sets the amplitude must equal 3
</label>
<label style="display: block;">
  <input type="radio" name="cpg-lc-q2" value="b"> The parameter that sets the amplitude must equal 9
</label>
<label style="display: block;">
  <input type="radio" name="cpg-lc-q2" value="c"> The frequency must equal 3
</label>
<label style="display: block;">
  <input type="radio" name="cpg-lc-q2" value="d"> The parameter that sets the amplitude must be negative
</label>

<br>

<button
  type="button"
  onclick="checkMCQ(
    'cpg-lc-q2',
    'b',
    'Correct! The radius of the limit cycle is the square root of the parameter, so an amplitude of 3 requires a value of 9.',
    'Incorrect. The radius of the limit cycle is the square root of the parameter. A negative value gives no oscillation at all.'
  )">
  Check answer
</button>

<p id="cpg-lc-q2-feedback"></p>

---

##### Question 3 (True/False): Amplitude and phase after a perturbation

After a perturbation, a Hopf oscillator returns to the same amplitude and to the same phase as an unperturbed oscillator.

<label style="display: block;">
  <input type="radio" name="cpg-lc-q3" value="true"> True
</label>
<label style="display: block;">
  <input type="radio" name="cpg-lc-q3" value="false"> False
</label>

<br>

<button
  type="button"
  onclick="checkTrueFalse(
    'cpg-lc-q3',
    'false',
    'Correct! The amplitude returns to the cycle, but the phase keeps its shift. A limit cycle has no clock.',
    'Incorrect. Only the amplitude is restored. Nothing in the equation for the phase corrects a shift, so the rhythm continues from its new phase.'
  )">
  Check answer
</button>

<p id="cpg-lc-q3-feedback"></p>

---

##### Question 4 (True/False): One idea, four places

The stability of a CPG limit cycle is the same mathematical idea as SLIP self-stability, passive-walker gaits and hybrid zero dynamics.

<label style="display: block;">
  <input type="radio" name="cpg-lc-q4" value="true"> True
</label>
<label style="display: block;">
  <input type="radio" name="cpg-lc-q4" value="false"> False
</label>

<br>

<button
  type="button"
  onclick="checkTrueFalse(
    'cpg-lc-q4',
    'true',
    'Correct! All four are stable periodic orbits, analysed with a return map sampled once per cycle. Only the origin of the periodicity differs.',
    'Incorrect. All four are stable periodic orbits, analysed with the return maps of section 8.2.3.4. Only the origin of the periodicity differs.'
  )">
  Check answer
</button>

<p id="cpg-lc-q4-feedback"></p>

</div>
</details>

---

## Amplitude and frequency control

### Independent parameters

In the polar form of the Hopf oscillator, $\mu$ appears only in the equation for $r$, and $\omega$ only in the equation for $\theta$. The two can therefore be set separately: a desired amplitude $A$ requires $\mu = A^2$, and a desired period $T$ requires $\omega = 2\pi/T$.

This separation has a direct meaning for a leg. Speed is the product of stride length and stride frequency. The amplitude of a hip oscillator largely sets the stride length, and $\omega$ sets the stride frequency, so the two can be commanded separately. The separation is a property of this design, and not of oscillators in general: in other oscillators, one parameter can change both amplitude and frequency.

### Response to a change of parameters

A change of $\mu$ or $\omega$ changes the equations, not the state, so the output remains continuous. The amplitude moves to its new value with time constant $1/(2\mu)$, and the phase continues from its current value at the new frequency. A controller can therefore change speed during a stride, with no jump in the joint commands.

<figure style="margin: 1.5rem auto; text-align: center;">

  <img
    src="{{ '/assets/images/locomotion/cpg/hopf_parameter_steps.svg' | relative_url }}"
    alt="Plot of the output x against time over 6 seconds. The output starts as a sine wave of amplitude 1. At 2 seconds, mu steps from 1 to 4 and the amplitude rises smoothly to 2. At 4 seconds, omega doubles and the oscillation becomes twice as fast with the same amplitude. The curve has no jumps."
    style="width: 90%; max-width: 680px; height: auto;">

  <figcaption style="max-width: 850px; margin: 0.5rem auto; font-size: 0.9rem; color: #4b5563;">
    <strong>Figure 7: Response of the Hopf oscillator to step changes of its parameters.</strong>
    At $t = 2$ s, $\mu$ steps from 1 to 4, and the amplitude converges from 1 to 2 with no change of frequency. At $t = 4$ s, $\omega$ doubles from $2\pi$ to $4\pi$ rad/s with no change of amplitude. The output remains continuous.
  </figcaption>

</figure>

The convergence rate depends on $\mu$, and therefore on the amplitude. A gain $\gamma > 0$ removes this constraint:

$$
\dot{r} = \gamma\, r(\mu - r^2) .
$$

The amplitude is still $\sqrt{\mu}$, and the time constant becomes $1/(2\gamma\mu)$.

### Swing and stance

The rhythm of the Hopf oscillator is symmetric, while that of a leg is not: in a walking gait, the duty factor $\beta$ of 8.1 is above 0.5, so stance lasts longer than swing. A symmetric oscillator can produce this asymmetry if its frequency depends on its state (Righetti & Ijspeert, 2008):

$$
\omega(y) = \frac{\omega\_{stance}}{e^{-\kappa y} + 1} + \frac{\omega\_{swing}}{e^{\kappa y} + 1} ,
$$

where $\kappa > 0$ is large. Then $\omega \approx \omega\_{stance}$ when $y > 0$, and $\omega \approx \omega\_{swing}$ when $y < 0$. The equation for $r$ does not change, so the limit cycle is the same circle, traversed at two different speeds. Each half of the cycle covers an angle of $\pi$, which gives

$$
T \approx \frac{\pi}{\omega\_{stance}} + \frac{\pi}{\omega\_{swing}} , \qquad
\beta \approx \frac{\omega\_{swing}}{\omega\_{stance} + \omega\_{swing}} .
$$

<figure style="margin: 1.5rem auto; text-align: center;">

  <img
    src="{{ '/assets/images/locomotion/cpg/hopf_swing_stance.svg' | relative_url }}"
    alt="Plot of the state y against time. The curve has wide positive lobes lasting about 1 second, shaded as stance, and narrow negative lobes lasting about 0.33 seconds, unshaded as swing. The positive and negative peaks both reach magnitude 1."
    style="width: 90%; max-width: 680px; height: auto;">

  <figcaption style="max-width: 850px; margin: 0.5rem auto; font-size: 0.9rem; color: #4b5563;">
    <strong>Figure 8: Asymmetric rhythm, for $\omega\_{stance} = \pi$ rad/s, $\omega\_{swing} = 3\pi$ rad/s and $\kappa = 50$.</strong>
    The amplitude is the same in both phases, and only the speed along the cycle changes. Here $T \approx 1.33$ s and $\beta \approx 0.75$.
  </figcaption>

</figure>

### Mapping a descending command to the parameters

Biology suggests commanding the parameters with a single drive signal. The salamander model of Ijspeert et al. (2007) does this with a different oscillator, which also separates phase and amplitude. Without coupling, each oscillator is

$$
\dot{\theta} = 2\pi\nu , \qquad
\ddot{r} = \alpha\left(\frac{\alpha}{4}(R - r) - \dot{r}\right) , \qquad
x = r(1 + \cos\theta) ,
$$

where $\nu$ sets the frequency in Hz, $R$ sets the amplitude, and $\alpha > 0$ is a constant. The characteristic polynomial of the amplitude equation is $(s + \alpha/2)^2$, so $r$ converges to $R$ without overshoot. Because the amplitude equation is of second order, both $r$ and $\dot{r}$ remain continuous when $R$ changes.

In this model, $\nu$ and $R$ are piecewise-linear functions of the drive $d$ between a lower and an upper threshold, and the oscillator is silent outside this range. This is the mechanism behind Figure 2: one signal sets the frequency and the amplitude together, and the limb and body oscillators saturate at different thresholds.

<details class="exercise-accordion" markdown="1">

<summary>
  <span>Quiz 3 : Setting the parameters of an oscillator</span>
</summary>

<div class="exercise-accordion-content" markdown="1">

##### Question 1: Amplitude and frequency

A hip oscillator must produce an amplitude of 0.4 rad at a stride frequency of 2 Hz. Which parameters should be chosen?

<label style="display: block;">
  <input type="radio" name="cpg-af-q1" value="a"> $\mu = 0.4$ and $\omega = 2$ rad/s
</label>
<label style="display: block;">
  <input type="radio" name="cpg-af-q1" value="b"> $\mu = 0.16$ and $\omega = 2$ rad/s
</label>
<label style="display: block;">
  <input type="radio" name="cpg-af-q1" value="c"> $\mu = 0.16$ and $\omega \approx 12.6$ rad/s
</label>
<label style="display: block;">
  <input type="radio" name="cpg-af-q1" value="d"> $\mu = 0.8$ and $\omega \approx 12.6$ rad/s
</label>

<br>

<button
  type="button"
  onclick="checkMCQ(
    'cpg-af-q1',
    'c',
    'Correct! The amplitude is the square root of μ, so μ = 0.4² = 0.16. The angular frequency is ω = 2π × 2 = 4π ≈ 12.6 rad/s.',
    'Incorrect. The amplitude is the square root of μ, and ω is an angular frequency in rad/s, so ω = 2π times the frequency in Hz.'
  )">
  Check answer
</button>

<p id="cpg-af-q1-feedback"></p>

---

##### Question 2: Convergence

The same oscillator, with $\mu = 0.16$, has an amplitude time constant of about 3.1 s. Which gain $\gamma$ gives a time constant of 0.1 s?

<label style="display: block;">
  <input type="radio" name="cpg-af-q2" value="a"> $\gamma = 3.1$
</label>
<label style="display: block;">
  <input type="radio" name="cpg-af-q2" value="b"> $\gamma = 10$
</label>
<label style="display: block;">
  <input type="radio" name="cpg-af-q2" value="c"> $\gamma = 31.25$
</label>
<label style="display: block;">
  <input type="radio" name="cpg-af-q2" value="d"> $\gamma = 62.5$
</label>

<br>

<button
  type="button"
  onclick="checkMCQ(
    'cpg-af-q2',
    'c',
    'Correct! The time constant is 1/(2γμ), so 1/(2γμ) = 0.1 gives γ = 5/μ = 31.25.',
    'Incorrect. With the gain, the time constant is 1/(2γμ). Set it equal to 0.1 s and solve for γ, with μ = 0.16.'
  )">
  Check answer
</button>

<p id="cpg-af-q2-feedback"></p>

---

##### Question 3: Swing and stance

A leg must have a stride period of 1 s and a duty factor of 0.6. Which frequencies should be chosen?

<label style="display: block;">
  <input type="radio" name="cpg-af-q3" value="a"> $\omega\_{stance} \approx 5.24$ rad/s and $\omega\_{swing} \approx 7.85$ rad/s
</label>
<label style="display: block;">
  <input type="radio" name="cpg-af-q3" value="b"> $\omega\_{stance} \approx 7.85$ rad/s and $\omega\_{swing} \approx 5.24$ rad/s
</label>
<label style="display: block;">
  <input type="radio" name="cpg-af-q3" value="c"> $\omega\_{stance} = \omega\_{swing} = \pi$ rad/s
</label>
<label style="display: block;">
  <input type="radio" name="cpg-af-q3" value="d"> $\omega\_{stance} \approx 3.77$ rad/s and $\omega\_{swing} \approx 2.51$ rad/s
</label>

<br>

<button
  type="button"
  onclick="checkMCQ(
    'cpg-af-q3',
    'a',
    'Correct! Stance lasts 0.6 s and swing 0.4 s. Each covers an angle of π, so the stance frequency is π/0.6 ≈ 5.24 rad/s and the swing frequency is π/0.4 ≈ 7.85 rad/s.',
    'Incorrect. Stance lasts 0.6 s and swing 0.4 s. Each covers an angle of π, so each frequency is π divided by the duration. A longer stance means a lower stance frequency.'
  )">
  Check answer
</button>

<p id="cpg-af-q3-feedback"></p>

---

##### Question 4: Amplitude dynamics

For the amplitude equation of Ijspeert et al. (2007) with $\alpha = 20$ and $R$ constant, how does the error $e = r - R$ behave?

<label style="display: block;">
  <input type="radio" name="cpg-af-q4" value="a"> It oscillates at 10 rad/s while it decays
</label>
<label style="display: block;">
  <input type="radio" name="cpg-af-q4" value="b"> It decays without oscillating, at a rate of 10 s$^{-1}$
</label>
<label style="display: block;">
  <input type="radio" name="cpg-af-q4" value="c"> It decays without oscillating, at a rate of 20 s$^{-1}$
</label>
<label style="display: block;">
  <input type="radio" name="cpg-af-q4" value="d"> It does not decay
</label>

<br>

<button
  type="button"
  onclick="checkMCQ(
    'cpg-af-q4',
    'b',
    'Correct! The characteristic polynomial is (s + α/2)², with the double real root s = -α/2 = -10. A real root means no oscillation, and the solution is (c1 + c2 t) times the exponential of -10 t.',
    'Incorrect. The equation for e has the characteristic polynomial (s + α/2)². Find its root for α = 20: a real root means no oscillation.'
  )">
  Check answer
</button>

<p id="cpg-af-q4-feedback"></p>

</div>
</details>

---

## Implementing a CPG

A CPG can be implemented at two levels of abstraction. A **neural network** specifies neurons and synapses, and the rhythm emerges from their interaction. An **abstract oscillator**, such as the Hopf oscillator, specifies the limit cycle directly. Both are sets of differential equations. They differ in what the designer chooses: the connections, or the rhythm itself.

### Neuron model

A common neuron model is the leaky integrator:

$$
\tau\_i \dot{m}\_i = -m\_i + \sum\_j w\_{ij}\, \rho\_j + I\_i , \qquad
\rho\_i = \frac{1}{1 + e^{-(m\_i + b\_i)}} ,
$$

where $m\_i$ is the mean membrane potential of neuron $i$, $\rho\_i$ its firing rate between 0 and 1, $\tau\_i$ a time constant, $b\_i$ a bias, $I\_i$ an external input, and $w\_{ij}$ the synaptic weight from neuron $j$ to neuron $i$, positive if excitatory and negative if inhibitory. A single neuron of this type cannot oscillate, because a first-order system has no limit cycle. A rhythm requires a network.

#### Example 1: A four-neuron oscillator
{: .example-heading}

Figure 9 shows a network of four neurons. Neurons $E$ and $F$ inhibit each other, and each excites its own inhibitory neuron, $H\_E$ or $H\_F$. The equations for $E$ and $H\_E$ are

$$
\tau \dot{m}\_E = -m\_E - 6\,\rho\_F - 6\,\rho\_{H\_E} + B , \qquad
\tau\_H \dot{m}\_{H\_E} = -m\_{H\_E} + 5\,\rho\_E ,
$$

and those for $F$ and $H\_F$ are obtained by exchanging $E$ and $F$. Here $\tau = 0.05$ s, $\tau\_H = 0.5$ s, $B = 6$, $b\_H = -2$ for the two $H$ neurons, and $b = 0$ for $E$ and $F$.

The rhythm arises from two time scales. If $E$ is active, it silences $F$. It also excites $H\_E$, which slowly accumulates activity and eventually shuts down $E$. This releases $F$, and the same sequence starts on the other side. The input $B$ is constant, so the rhythm is generated by the network. It requires both types of connection: with no mutual inhibition, or with no $H$ neurons, this network does not oscillate.

<figure style="margin: 1.5rem auto; text-align: center;">

  <img
    src="{{ '/assets/images/locomotion/cpg/four_neuron_oscillator.svg' | relative_url }}"
    alt="Left: a network diagram. Neurons E and F inhibit each other with weight minus 6, and receive a tonic input B. Each excites its own inhibitory neuron, H E or H F, with weight plus 5, and is inhibited by it with weight minus 6. Right: the firing rates of E and F against time over 3 seconds, alternating in antiphase with a period of about 0.95 seconds."
    style="width: 90%; max-width: 680px; height: auto;">

  <figcaption style="max-width: 850px; margin: 0.5rem auto; font-size: 0.9rem; color: #4b5563;">
    <strong>Figure 9: A four-neuron oscillator.</strong>
    Arrows are excitatory and dots are inhibitory connections. A constant input produces firing rates in antiphase, with a period of about 0.95 s. The outputs of $E$ and $F$ can drive an extensor and a flexor.
  </figcaption>

</figure>

Billard and Ijspeert (2000) used an oscillator of this family on the AIBO quadruped: four interneurons per joint, with two motoneurons for the extensor and the flexor. The weights above are chosen for this example, and differ from theirs.

#### Example 2: The Matsuoka oscillator
{: .example-heading}

The most common neural building block is the Matsuoka oscillator: two mutually inhibiting neurons with adaptation. Its state variable $v\_i$ plays the role of the $H$ neurons (Matsuoka, 1985):

$$
\tau\_u \dot{u}\_1 = -u\_1 - a\,y\_2 - \eta\,v\_1 + s , \qquad
\tau\_v \dot{v}\_1 = -v\_1 + y\_1 , \qquad
y\_1 = \max(0, u\_1) ,
$$

and the equations for neuron 2 are obtained by exchanging the indices. Here $a$ is the mutual inhibition, $\eta$ the adaptation strength, $s$ the tonic input, and the output is $y\_1 - y\_2$. The oscillator produces a stable rhythm when

$$
1 + \frac{\tau\_u}{\tau\_v} < a < 1 + \eta .
$$

Its firing function is piecewise linear, which gives two exact scaling properties. Multiplying $s$ by $k$ multiplies $u$, $v$ and $y$ by $k$, so amplitude scales with $s$ and frequency does not change. Multiplying $\tau\_u$ and $\tau\_v$ by $k$ stretches time by $k$, so the frequency is divided by $k$ and the amplitude does not change. Like the Hopf oscillator, it therefore separates amplitude and frequency. It also entrains readily to sensory input, as we will see later on this page.

<figure style="margin: 1.5rem auto; text-align: center;">

  <img
    src="{{ '/assets/images/locomotion/cpg/matsuoka_scaling.svg' | relative_url }}"
    alt="Three plots of the Matsuoka oscillator output against time over 3 seconds. The second plot, with the tonic input doubled, has the same period as the first and twice its amplitude. The third, with the time constants doubled, has the same amplitude as the first and twice its period."
    style="width: 85%; max-width: 620px; height: auto;">

  <figcaption style="max-width: 850px; margin: 0.5rem auto; font-size: 0.9rem; color: #4b5563;">
    <strong>Figure 10: Scaling of the Matsuoka oscillator, for $a = 2$, $\eta = 2.5$ and $\tau\_v = 2\tau\_u$.</strong>
    Doubling $s$ doubles the amplitude and keeps the period. Doubling both time constants doubles the period and keeps the amplitude. All three plots use the same vertical scale.
  </figcaption>

</figure>

### Comparison

| Oscillator | Amplitude set by | Frequency set by | Analysis |
|---|---|---|---|
| Hopf | $\mu$ | $\omega$ | Closed form |
| Matsuoka | $s$ | $\tau\_u$ and $\tau\_v$ | Conditions and scaling laws |
| Four-neuron network | No single parameter | No single parameter | Mainly numerical |

Abstract oscillators are simpler to design and analyse. Neural networks are closer to biology, so they can also serve as models of it. Their parameters are more numerous, and their effects are coupled and unintuitive. No systematic procedure takes a robot description to a working network, so reinforcement learning or black-box optimisation is commonly used to set them.

### Coupling oscillators

A CPG is a network of oscillators, and the coupling between them sets their phase relationships. A standard form of coupling, for oscillators with phases $\theta\_i$ and amplitudes $r\_i$, is (Ijspeert et al., 2007)

$$
\dot{\theta}\_i = \omega\_i + \sum\_j r\_j\, w\_{ij} \sin(\theta\_j - \theta\_i - \varphi\_{ij}) ,
$$

where $w\_{ij}$ is the coupling weight and $\varphi\_{ij}$ the phase bias, the desired phase difference. For two oscillators with the same frequency, $r\_1 = r\_2 = 1$, $w\_{12} = w\_{21} = w$ and $\varphi\_{21} = -\varphi\_{12}$, the phase difference $\psi = \theta\_2 - \theta\_1$ obeys

$$
\dot{\psi} = -2w \sin(\psi - \varphi\_{12}) .
$$

For $w > 0$, $\psi$ converges to $\varphi\_{12}$, at rate $2w$ near this value. The phase relationship is therefore a stable property of the network, and not of the initial conditions. With more than two oscillators, the biases must be consistent: if $\Phi\_i$ is the desired phase of oscillator $i$, then $\varphi\_{ij} = \Phi\_j - \Phi\_i$.

The topology is a design choice. The salamander model of Ijspeert et al. (2007) uses a double chain with nearest-neighbour coupling. The AIBO controller of Billard and Ijspeert (2000) couples each hip to all the other hips and to its own knee (Figure 11). Because the control is distributed, losing one oscillator need not stop the others. The network receives only a low-bandwidth command, such as a speed, a heading or a gait, and not joint angles.

<figure style="margin: 1.5rem auto; text-align: center;">

  <img
    src="{{ '/assets/images/locomotion/cpg/coupling_topology.svg' | relative_url }}"
    alt="Network diagram with eight oscillators. The four hip oscillators, front left, front right, hind left and hind right, are each coupled to all the other hips. Each knee oscillator is coupled only to the hip of the same leg."
    style="width: 75%; max-width: 520px; height: auto;">

  <figcaption style="max-width: 850px; margin: 0.5rem auto; font-size: 0.9rem; color: #4b5563;">
    <strong>Figure 11: Coupling topology of a quadruped CPG.</strong>
    Each hip is coupled to all the other hips, and each knee only to its own hip. Adapted from Billard and Ijspeert (2000).
  </figcaption>

</figure>

Explicit coupling is not strictly required. In the CPG-RL controller of Bellegarda and Ijspeert (2022), $w\_{ij} = 0$, and a learned policy coordinates the legs by modulating each oscillator. Owaki and Ishiguro (2017) obtain walking, trotting and galloping with four decoupled oscillators, through local load feedback and the mechanics of the body.

### Mapping outputs to joints

An oscillator produces a signal, and a robot needs joint commands. There are two main ways of connecting them (Figure 12). In **joint space**, one oscillator is assigned to each joint, and its output directly gives the desired angle. In **task space**, one oscillator is assigned to each leg, its output gives a foot position, and inverse kinematics gives the joint angles. In both cases, a joint-level PD controller tracks the desired angles.

<figure style="margin: 1.5rem auto; text-align: center;">

  <img
    src="{{ '/assets/images/locomotion/cpg/joint_mapping_pipelines.svg' | relative_url }}"
    alt="Two block diagrams. Joint space: command, oscillator per joint, joint setpoint, joint PD and motor. Task space: command, oscillator per leg, foot trajectory, inverse kinematics, joint PD and motor."
    style="width: 95%; max-width: 760px; height: auto;">

  <figcaption style="max-width: 850px; margin: 0.5rem auto; font-size: 0.9rem; color: #4b5563;">
    <strong>Figure 12: Two ways of mapping oscillators to joints.</strong>
    In joint space, the output of an oscillator is the setpoint of a joint. In task space, it first defines a foot trajectory.
  </figcaption>

</figure>

The following table shows which output drives which link in three robots:

| Robot | Oscillators | Output used | Links driven |
|---|---|---|---|
| Salamander robot (Ijspeert et al., 2007) | 16 for the body, 4 for the limbs | Difference between left and right body oscillators; phase of the limb oscillators | 6 spine joints; 4 rotating limbs |
| AIBO (Billard & Ijspeert, 2000) | One per hip, one per knee | Extensor and flexor motoneurons | Hips and knees |
| Unitree A1 (Bellegarda & Ijspeert, 2022) | One per leg | Foot position, through inverse kinematics | All the joints of the leg |

In task space, the amplitude and the phase of the oscillator become a foot trajectory. In the plane of motion, Bellegarda and Ijspeert (2022) use

$$
x\_{foot} = -d\_{step}(r - 1)\cos\theta , \qquad
z\_{foot} =
\begin{cases}
-h + g\_c \sin\theta & \text{if } \sin\theta > 0 \\
-h + g\_p \sin\theta & \text{otherwise}
\end{cases}
$$

where $d\_{step}$ is the maximum step length, $h$ the height of the robot, $g\_c$ the ground clearance during swing, and $g\_p$ the ground penetration during stance, with $r$ between 1 and 2. The two half-cycles of the oscillator become the swing and stance phases. The amplitude sets the step length and $\omega$ the stride frequency, as in the previous section, and $h$ and $g\_c$ can be chosen directly.

<figure style="margin: 1.5rem auto; text-align: center;">

  <img
    src="{{ '/assets/images/locomotion/cpg/foot_trajectory.svg' | relative_url }}"
    alt="Closed foot trajectory in the sagittal plane. The upper arc, labelled swing, moves forward and rises above the height line. The lower arc, labelled stance, moves backward and dips slightly below it. The width of the curve is the step length."
    style="width: 75%; max-width: 520px; height: auto;">

  <figcaption style="max-width: 850px; margin: 0.5rem auto; font-size: 0.9rem; color: #4b5563;">
    <strong>Figure 13: Foot trajectory generated by one oscillator.</strong>
    One cycle of $\theta$ gives one stride. The foot rises by $g\_c$ during swing, and moves backward during stance.
  </figcaption>

</figure>

### Numerical integration

On a robot, the oscillator is integrated at the rate of the controller. With forward Euler, $\mathbf{x}\_{k+1} = \mathbf{x}\_k + \Delta t\, \mathbf{f}(\mathbf{x}\_k)$, the step size changes the rhythm itself. Each Euler step of a rotation multiplies the radius by $\sqrt{1 + \omega^2\Delta t^2}$, which adds about $\omega^2\Delta t/2$ to the growth rate. The radius of the Hopf cycle therefore becomes

$$
r \approx \sqrt{\mu + \frac{\omega^2 \Delta t}{2}} .
$$

For $\mu = 1$ and $\omega = 2\pi$ rad/s, the error is about 1% at $\Delta t = 1$ ms, and 9% at $\Delta t = 10$ ms. A higher-order method such as Runge-Kutta, or a smaller step, removes this error.

<details class="exercise-accordion" markdown="1">

<summary>
  <span>Quiz 4 : Implementing a CPG</span>
</summary>

<div class="exercise-accordion-content" markdown="1">

##### Question 1: One neuron

Why can a single leaky-integrator neuron not oscillate?

<label style="display: block;">
  <input type="radio" name="cpg-osc-q1" value="a"> Because its firing rate is bounded
</label>
<label style="display: block;">
  <input type="radio" name="cpg-osc-q1" value="b"> Because it is a first-order system, which has no limit cycle
</label>
<label style="display: block;">
  <input type="radio" name="cpg-osc-q1" value="c"> Because its time constant is too small
</label>
<label style="display: block;">
  <input type="radio" name="cpg-osc-q1" value="d"> Because it has no bias
</label>

<br>

<button
  type="button"
  onclick="checkMCQ(
    'cpg-osc-q1',
    'b',
    'Correct! The state of one neuron lives on a line, and an autonomous trajectory on a line can only move monotonically, so it cannot repeat.',
    'Incorrect. The state of one neuron lives on a line. A trajectory on a line cannot return to where it was without reversing, which an autonomous first-order system cannot do.'
  )">
  Check answer
</button>

<p id="cpg-osc-q1-feedback"></p>

---

##### Question 2: Weight matrix

The neurons of Example 1 are ordered $E$, $F$, $H\_E$, $H\_F$, and $W\_{ij}$ is the weight from neuron $j$ to neuron $i$. What is the row of $W$ for neuron $H\_E$?

<label style="display: block;">
  <input type="radio" name="cpg-osc-q2" value="a"> (5, 0, 0, 0)
</label>
<label style="display: block;">
  <input type="radio" name="cpg-osc-q2" value="b"> (-6, 0, 0, 0)
</label>
<label style="display: block;">
  <input type="radio" name="cpg-osc-q2" value="c"> (0, 0, 5, 0)
</label>
<label style="display: block;">
  <input type="radio" name="cpg-osc-q2" value="d"> (5, 5, 0, 0)
</label>

<br>

<button
  type="button"
  onclick="checkMCQ(
    'cpg-osc-q2',
    'a',
    'Correct! A row of the matrix lists the inputs of a neuron. The only input of this H neuron is the excitation from E, with weight +5.',
    'Incorrect. A row of the matrix lists the inputs of a neuron. Look at Figure 9: which connections arrive at this H neuron?'
  )">
  Check answer
</button>

<p id="cpg-osc-q2-feedback"></p>

---

##### Question 3: Origin of the rhythm

What is the role of the $H$ neurons in Example 1?

<label style="display: block;">
  <input type="radio" name="cpg-osc-q3" value="a"> They provide the rhythmic input to the network
</label>
<label style="display: block;">
  <input type="radio" name="cpg-osc-q3" value="b"> They make $E$ and $F$ compete
</label>
<label style="display: block;">
  <input type="radio" name="cpg-osc-q3" value="c"> They slowly end the activity of the active neuron, which releases the other one
</label>
<label style="display: block;">
  <input type="radio" name="cpg-osc-q3" value="d"> They read the output of the motors
</label>

<br>

<button
  type="button"
  onclick="checkMCQ(
    'cpg-osc-q3',
    'c',
    'Correct! Mutual inhibition makes E and F compete. The H neurons end the activity of the winner, on a slower time scale. The rhythm needs both.',
    'Incorrect. The input of the network is constant, and the competition comes from the mutual inhibition. Ask what stops the winner from staying active forever.'
  )">
  Check answer
</button>

<p id="cpg-osc-q3-feedback"></p>

---

##### Question 4: Equilibrium of the Matsuoka oscillator

At the symmetric equilibrium, $u\_1 = u\_2 > 0$ and $v\_1 = v\_2$. What is the value of $u\_1$ for $a = 2$, $\eta = 2.5$ and $s = 1$?

<label style="display: block;">
  <input type="radio" name="cpg-osc-q4" value="a"> 0.18
</label>
<label style="display: block;">
  <input type="radio" name="cpg-osc-q4" value="b"> 0.22
</label>
<label style="display: block;">
  <input type="radio" name="cpg-osc-q4" value="c"> 0.40
</label>
<label style="display: block;">
  <input type="radio" name="cpg-osc-q4" value="d"> 1.00
</label>

<br>

<button
  type="button"
  onclick="checkMCQ(
    'cpg-osc-q4',
    'a',
    'Correct! At equilibrium v = y = u, so 0 = -u - au - ηu + s, which gives u = s/(1 + a + η) = 1/5.5 ≈ 0.18. Under the conditions of this section this equilibrium is unstable, and the state moves to the limit cycle.',
    'Incorrect. At equilibrium the derivatives are zero, so v = y = u. Substitute this into the equation for u and solve.'
  )">
  Check answer
</button>

<p id="cpg-osc-q4-feedback"></p>

---

##### Question 5: Conditions for oscillation

For $\tau\_u = 0.1$ s, $\tau\_v = 0.2$ s and $\eta = 2.5$, which value of $a$ produces oscillations?

<label style="display: block;">
  <input type="radio" name="cpg-osc-q5" value="a"> $a = 0.5$
</label>
<label style="display: block;">
  <input type="radio" name="cpg-osc-q5" value="b"> $a = 1.3$
</label>
<label style="display: block;">
  <input type="radio" name="cpg-osc-q5" value="c"> $a = 2$
</label>
<label style="display: block;">
  <input type="radio" name="cpg-osc-q5" value="d"> $a = 3.8$
</label>

<br>

<button
  type="button"
  onclick="checkMCQ(
    'cpg-osc-q5',
    'c',
    'Correct! The conditions give 1 + 0.1/0.2 < a < 1 + 2.5, so 1.5 < a < 3.5.',
    'Incorrect. Compute the two bounds of the condition with these values. The value of a must lie between them.'
  )">
  Check answer
</button>

<p id="cpg-osc-q5-feedback"></p>

---

##### Question 6: Matsuoka tonic input

What happens when the tonic input of a Matsuoka oscillator is doubled?

<label style="display: block;">
  <input type="radio" name="cpg-osc-q6" value="a"> The amplitude doubles and the frequency does not change
</label>
<label style="display: block;">
  <input type="radio" name="cpg-osc-q6" value="b"> The frequency doubles and the amplitude does not change
</label>
<label style="display: block;">
  <input type="radio" name="cpg-osc-q6" value="c"> Both double
</label>
<label style="display: block;">
  <input type="radio" name="cpg-osc-q6" value="d"> The oscillation stops
</label>

<br>

<button
  type="button"
  onclick="checkMCQ(
    'cpg-osc-q6',
    'a',
    'Correct! The equations are homogeneous in the input: multiplying the input and all the states by the same factor leaves them valid, so the timing does not change.',
    'Incorrect. Multiplying the input by a factor multiplies all the states by that factor and leaves the equations valid, so only the amplitude changes.'
  )">
  Check answer
</button>

<p id="cpg-osc-q6-feedback"></p>

---

##### Question 7: Step size

A Hopf oscillator is integrated with forward Euler. What happens when the time step is increased?

<label style="display: block;">
  <input type="radio" name="cpg-osc-q7" value="a"> The radius of the cycle decreases
</label>
<label style="display: block;">
  <input type="radio" name="cpg-osc-q7" value="b"> The radius of the cycle increases
</label>
<label style="display: block;">
  <input type="radio" name="cpg-osc-q7" value="c"> The frequency is doubled
</label>
<label style="display: block;">
  <input type="radio" name="cpg-osc-q7" value="d"> Nothing changes
</label>

<br>

<button
  type="button"
  onclick="checkMCQ(
    'cpg-osc-q7',
    'b',
    'Correct! Each Euler step of a rotation moves the state slightly outwards, and this adds to the growth rate of the amplitude.',
    'Incorrect. Forward Euler follows the tangent of the circle, which moves the state slightly outwards at every step, so the radius of the cycle increases.'
  )">
  Check answer
</button>

<p id="cpg-osc-q7-feedback"></p>

---

##### Question 8: Phase coupling

Two oscillators are coupled with weight $w > 0$ and phase bias $\varphi\_{12}$. What does their phase difference do?

<label style="display: block;">
  <input type="radio" name="cpg-osc-q8" value="a"> It converges to the phase bias
</label>
<label style="display: block;">
  <input type="radio" name="cpg-osc-q8" value="b"> It converges to zero
</label>
<label style="display: block;">
  <input type="radio" name="cpg-osc-q8" value="c"> It grows without bound
</label>
<label style="display: block;">
  <input type="radio" name="cpg-osc-q8" value="d"> It keeps its initial value
</label>

<br>

<button
  type="button"
  onclick="checkMCQ(
    'cpg-osc-q8',
    'a',
    'Correct! The phase difference follows a stable equation whose equilibrium is the phase bias, so the bias sets the phase relationship.',
    'Incorrect. Set the rate of change of the phase difference to zero and look at the sign around the solution: the difference is driven towards the phase bias.'
  )">
  Check answer
</button>

<p id="cpg-osc-q8-feedback"></p>

---

##### Question 9: Task-space mapping

In the mapping of Figure 13, what do the two half-cycles of the oscillator become?

<label style="display: block;">
  <input type="radio" name="cpg-osc-q9" value="a"> The left and right legs
</label>
<label style="display: block;">
  <input type="radio" name="cpg-osc-q9" value="b"> The swing and stance phases of one leg
</label>
<label style="display: block;">
  <input type="radio" name="cpg-osc-q9" value="c"> The hip and the knee
</label>
<label style="display: block;">
  <input type="radio" name="cpg-osc-q9" value="d"> The acceleration and deceleration of the body
</label>

<br>

<button
  type="button"
  onclick="checkMCQ(
    'cpg-osc-q9',
    'b',
    'Correct! When the sine of the phase is positive the foot is lifted, and otherwise it stays near the ground and moves backward. Inverse kinematics then gives the joint angles.',
    'Incorrect. One oscillator is assigned to one leg, and one cycle of its phase is one stride. Look at the sign of the sine in the equation for the height of the foot.'
  )">
  Check answer
</button>

<p id="cpg-osc-q9-feedback"></p>

</div>
</details>

---

## Gait transitions

A gait is a set of phase relationships between limbs (8.1). A CPG imposes these relationships through the coupling between its oscillators, so changing gait does not require changing the controller. This section presents three ways of doing so: a single drive signal in the salamander, a tonic input on a quadruped, and a direct change of the coupling.

### Gait transition in the salamander

In the salamander model of Ijspeert et al. (2007), the body CPG is a double chain of oscillators along the spine, and the limb CPG has one oscillator per limb. All oscillators receive the same drive $d$, the descending signal of Figure 2. The couplings from limb to body oscillators are stronger than those within the body.

At low drive, the limb oscillators force the body to follow them, at a low frequency and as a standing wave: the salamander walks. When $d$ reaches 3, the limb oscillators saturate and stop. The body is released, and the higher intrinsic frequency of its oscillators produces a travelling wave: the salamander swims. No signal selects the gait. The transition results from the different saturation of the two CPGs, as a single signal increases. Turning uses the same mechanism: a difference between the left and right drives changes the direction.

### Gait transition on a quadruped

Billard and Ijspeert (2000) implemented a neural CPG on the AIBO quadruped, with coupled oscillators at the hips and knees. As in cats, increasing the tonic input takes the network from walking to trotting and then galloping. It raises the frequency and shifts the phases between the hip oscillators:

| Gait | Tonic input | FL | FR | HR | HL |
|---|---|---|---|---|---|
| Walk | 1 | 0 | 0.5 | 0.25 | 0.75 |
| Trot | 1.4 | 0 | 0.5 | 0 | 0.5 |
| Gallop | 1.6 | 0 | 0.1 | 0.5 | 0.6 |

Phases are given as fractions of a cycle, for the front left (FL), front right (FR), hind right (HR) and hind left (HL) limbs.

The same controller also produces other behaviours. Activating the oscillators of a single hind limb gives scratching, and an additional network produces sitting and lying down. An asymmetric tonic input makes the robot turn towards the side with less excitation.

The mechanics limit what the network can achieve. The AIBO could not gallop, because its legs are not elastic, and its trot was inefficient, so trotting and galloping were observed with the body supported on a shelf. A gait produced by the network is useful only if the body can exploit it.

### Direct control of the phase biases

A transition can also be commanded directly, by changing the phase biases. In Figure 14, four coupled oscillators with $w = 4$ s$^{-1}$ receive the biases of a walk and then those of a trot. The phases converge to the new gait in about 0.3 s, with continuous outputs.

<figure style="margin: 1.5rem auto; text-align: center;">

  <img
    src="{{ '/assets/images/locomotion/cpg/gait_transition_phase_biases.svg' | relative_url }}"
    alt="Four stacked traces over 8 seconds, one for each leg. In the first 4 seconds, each leg is a quarter of a cycle from another, which is a walk. At 4 seconds the phase biases change, and the traces shift smoothly until diagonal legs oscillate together, which is a trot."
    style="width: 90%; max-width: 680px; height: auto;">

  <figcaption style="max-width: 850px; margin: 0.5rem auto; font-size: 0.9rem; color: #4b5563;">
    <strong>Figure 14: Transition from walk to trot by a change of the phase biases.</strong>
    The output of each oscillator, $(1 + \cos\theta\_i)/2$, at a frequency of 1 Hz. At $t = 4$ s, the biases change from those of a walk to those of a trot. The outputs remain continuous, and FL and HR end up in phase, as do FR and HL.
  </figcaption>

</figure>

Bellegarda et al. (2025) use this principle on a real quadruped. A policy trained with deep reinforcement learning modulates the parameters of the oscillators, and a pattern formation layer maps their outputs to joint commands. A gait is selected by changing the coupling, at any velocity. The video below presents this work:

<div style="text-align: center;">
  <iframe
    width="700"
    height="394"
    src="https://www.youtube.com/embed/OLoWSX_R868"
    title="AllGaits: Learning All Quadruped Gaits and Transitions"
    frameborder="0"
    allowfullscreen>
  </iframe>
</div>

The robot shows all 9 typical quadruped gaits with a single policy. This also allows a question to be studied directly: which gait should be used at which speed. Using the Cost of Transport of § 8.2.4, the authors find that trot, the most popular gait in robotics, does not give the lowest cost, and that the best gait depends on the metric considered.

*Source: "AllGaits: Learning All Quadruped Gaits and Transitions," Guillaume Bellegarda, based on Bellegarda et al., IEEE International Conference on Robotics and Automation, 2025 ([youtube.com/watch?v=OLoWSX_R868](https://www.youtube.com/watch?v=OLoWSX_R868)).*

<details class="exercise-accordion" markdown="1">

<summary>
  <span>Quiz 5 : Gait transitions</span>
</summary>

<div class="exercise-accordion-content" markdown="1">

##### Question 1: The salamander transition

Why does the model of Ijspeert et al. (2007) switch from walking to swimming when the drive increases?

<label style="display: block;">
  <input type="radio" name="cpg-gt-q2" value="a"> A separate signal selects the swimming gait
</label>
<label style="display: block;">
  <input type="radio" name="cpg-gt-q2" value="b"> The limb oscillators saturate and stop, which releases the body oscillators
</label>
<label style="display: block;">
  <input type="radio" name="cpg-gt-q2" value="c"> The body oscillators stop, and the limbs take over
</label>
<label style="display: block;">
  <input type="radio" name="cpg-gt-q2" value="d"> Water contact triggers the change
</label>

<br>

<button
  type="button"
  onclick="checkMCQ(
    'cpg-gt-q2',
    'b',
    'Correct! The limb oscillators have a lower saturation threshold. Once they stop, the body oscillates at its own higher frequency, as a travelling wave.',
    'Incorrect. The model receives a single increasing signal. The limb oscillators saturate first, and this is what releases the body.'
  )">
  Check answer
</button>

<p id="cpg-gt-q2-feedback"></p>

---

##### Question 2: Reading a gait

In the trot of Billard and Ijspeert (2000), which limbs move in phase?

<label style="display: block;">
  <input type="radio" name="cpg-gt-q3" value="a"> The two front limbs
</label>
<label style="display: block;">
  <input type="radio" name="cpg-gt-q3" value="b"> The two left limbs
</label>
<label style="display: block;">
  <input type="radio" name="cpg-gt-q3" value="c"> The diagonal limbs
</label>
<label style="display: block;">
  <input type="radio" name="cpg-gt-q3" value="d"> All four limbs
</label>

<br>

<button
  type="button"
  onclick="checkMCQ(
    'cpg-gt-q3',
    'c',
    'Correct! FL and HR have phase 0, and FR and HL have phase 0.5, so diagonal limbs move together.',
    'Incorrect. Read the row of the trot in the table: limbs with the same phase move together.'
  )">
  Check answer
</button>

<p id="cpg-gt-q3-feedback"></p>

---

##### Question 3 (True/False): Changing gait

Changing gait with a CPG requires switching to a separate controller for each gait.

<label style="display: block;">
  <input type="radio" name="cpg-gt-q4" value="true"> True
</label>
<label style="display: block;">
  <input type="radio" name="cpg-gt-q4" value="false"> False
</label>

<br>

<button
  type="button"
  onclick="checkTrueFalse(
    'cpg-gt-q4',
    'false',
    'Correct! The same network runs throughout. Only an input or a phase bias changes, and the outputs remain continuous.',
    'Incorrect. A gait is a set of phase relationships of one network, so changing an input or a phase bias is enough.'
  )">
  Check answer
</button>

<p id="cpg-gt-q4-feedback"></p>

---

##### Question 4: The limits of the body

Why could the AIBO not gallop, although its network produced a gallop?

<label style="display: block;">
  <input type="radio" name="cpg-gt-q5" value="a"> Its legs are not elastic
</label>
<label style="display: block;">
  <input type="radio" name="cpg-gt-q5" value="b"> Its tonic input was too low
</label>
<label style="display: block;">
  <input type="radio" name="cpg-gt-q5" value="c"> Its network had no phase shift
</label>
<label style="display: block;">
  <input type="radio" name="cpg-gt-q5" value="d"> It had no sensory feedback
</label>

<br>

<button
  type="button"
  onclick="checkMCQ(
    'cpg-gt-q5',
    'a',
    'Correct! A network can produce a pattern that the body cannot exploit. A gallop needs elasticity in the legs.',
    'Incorrect. The network did produce the pattern. The limit came from the mechanics of the robot.'
  )">
  Check answer
</button>

<p id="cpg-gt-q5-feedback"></p>

---

##### Question 5: Choosing a gait

What did Bellegarda et al. (2025) find about the trot?

<label style="display: block;">
  <input type="radio" name="cpg-gt-q6" value="a"> It has the lowest Cost of Transport at all speeds
</label>
<label style="display: block;">
  <input type="radio" name="cpg-gt-q6" value="b"> It does not give the lowest Cost of Transport
</label>
<label style="display: block;">
  <input type="radio" name="cpg-gt-q6" value="c"> It cannot be produced by a CPG
</label>
<label style="display: block;">
  <input type="radio" name="cpg-gt-q6" value="d"> It is the only gait a policy can learn
</label>

<br>

<button
  type="button"
  onclick="checkMCQ(
    'cpg-gt-q6',
    'b',
    'Correct! Trot is the most popular gait in robotics, but it does not minimise the Cost of Transport, and other metrics favour other gaits.',
    'Incorrect. The authors compared all the gaits on the same robot. The trot, although popular, does not give the lowest Cost of Transport.'
  )">
  Check answer
</button>

<p id="cpg-gt-q6-feedback"></p>

</div>
</details>

---

## Application to quadrupeds, hexapods and bipeds

The design method of this page applies to any legged robot. Three choices change from one robot to another: the number of oscillators, which follows from the number of legs and joints; the phase biases, which follow from the gait; and the role of the CPG in balance, which follows from the support polygon (§ 8.2.3.1). The exercise below applies the method to the three robot types, with the leg names of Figure 16. Phases are given as fractions of a cycle, as in the previous section.

<figure style="margin: 1.5rem auto; text-align: center;">

  <div style="
    display: flex;
    justify-content: center;
    gap: 16px;
    align-items: flex-end;
    flex-wrap: wrap;" >

  <div style="width: 34%; min-width: 190px;">
      <img
        src="{{ '/assets/images/locomotion/history/hist_titan13.png' | relative_url }}"
        alt="Photograph of the TITAN-XIII sprawling quadruped robot standing on grass"
        style="width: 100%; height: auto;">
      <p><strong>(a) Quadruped: TITAN-XIII</strong></p>
  </div>

  <div style="width: 30%; min-width: 190px;">
      <img
        src="{{ '/assets/images/locomotion/history/hist_osu_hexapod.png' | relative_url }}"
        alt="Photograph of the Ohio State University hexapod, with three legs on each side of a rectangular body"
        style="width: 100%; height: auto;">
      <p><strong>(b) Hexapod: OSU hexapod</strong></p>
  </div>

  <div style="width: 16%; min-width: 120px;">
      <img
        src="{{ '/assets/images/locomotion/history/hist_wabian.png' | relative_url }}"
        alt="Photograph of the WABIAN humanoid robot walking, seen from the side"
        style="width: 100%; height: auto;">
      <p><strong>(c) Biped: WABIAN</strong></p>
  </div>

  </div>

  <figcaption style="max-width: 850px; margin: 0.5rem auto; font-size: 0.9rem; color: #4b5563;">
    <strong>Figure 15: The three robot types.</strong>
    (a) TITAN-XIII, Tokyo Institute of Technology (2013). (b) The OSU hexapod, Ohio State University (1976). (c) WABIAN, Waseda University.
  </figcaption>

</figure>

<figure style="margin: 1.5rem auto; text-align: center;">

  <img
    src="{{ '/assets/images/locomotion/cpg/leg_naming.svg' | relative_url }}"
    alt="Top views of three robots, facing forward. Quadruped legs: FL, FR, HL, HR. Hexapod legs: L1, L2, L3 on the left and R1, R2, R3 on the right, from front to back. Biped legs: L and R."
    style="width: 90%; max-width: 680px; height: auto;">

  <figcaption style="max-width: 850px; margin: 0.5rem auto; font-size: 0.9rem; color: #4b5563;">
    <strong>Figure 16: Leg names used in the exercise.</strong>
    Hexapod legs are numbered from front to back.
  </figcaption>

</figure>

<details class="exercise-accordion" markdown="1">

<summary>
  <span>Exercise 2 (pen &amp; paper) : Designing a CPG for three robot types</span>
</summary>

<div class="exercise-accordion-content" markdown="1">

Each robot has three actuated joints per leg. All gaits have a stride period of 1 s.

#### Part A: Quadruped

##### Question A1: Number of oscillators

How many oscillators are needed in joint space, and in task space?

<details class="exercise-hint">
  <summary><strong>Solution</strong></summary>

  <div markdown="1">

In joint space, one per joint: $4 \times 3 = 12$. In task space, one per leg: 4, followed by inverse kinematics.

  </div>
</details>

##### Question A2: Phase biases of a walk

The walk has the phases FL 0, FR 0.5, HR 0.25, HL 0.75. Using $\varphi\_{ij} = 2\pi(\Phi\_j - \Phi\_i)$, give the phase biases from FL to the three other legs.

<details class="exercise-hint">
  <summary><strong>Solution</strong></summary>

  <div markdown="1">

$\varphi\_{FL,FR} = \pi$, $\varphi\_{FL,HR} = \pi/2$ and $\varphi\_{FL,HL} = 3\pi/2$. Biases of $0$ or $\pi$ do not depend on the sign convention. Those of a walk do, so a sign error produces a different gait.

  </div>
</details>

##### Question A3: Duty factor

The walk must have a duty factor of 0.75. Using the oscillator of § 8.4.4.3, compute $\omega\_{stance}$ and $\omega\_{swing}$.

<details class="exercise-hint">
  <summary><strong>Solution</strong></summary>

  <div markdown="1">

Stance lasts 0.75 s and swing 0.25 s, so $\omega\_{stance} = \pi/0.75 \approx 4.19$ rad/s and $\omega\_{swing} = \pi/0.25 \approx 12.57$ rad/s.

  </div>
</details>

##### Question A4: Stability

How many legs are on the ground during this walk, and during a trot? What does this imply for stability?

<details class="exercise-hint">
  <summary><strong>Solution</strong></summary>

  <div markdown="1">

During the walk, at most one leg swings, so at least three legs support the body and the gait can be statically stable. During a trot, two diagonal legs support the body, and the support polygon degenerates to a line (§ 8.2.3.2). The trot must therefore be stabilised dynamically.

  </div>
</details>

#### Part B: Hexapod

##### Question B1: Tripod gait

In the tripod gait, L1, R2 and L3 move together, and the three other legs move half a cycle later. Give the phases of the six legs, and the duty factor.

<details class="exercise-hint">
  <summary><strong>Solution</strong></summary>

  <div markdown="1">

L1, R2 and L3 have phase 0, and R1, L2 and R3 have phase 0.5. Each tripod is on the ground for half of the cycle, so the duty factor is 0.5, and a symmetric oscillator is enough.

  </div>
</details>

##### Question B2: Metachronal wave gait

In the metachronal wave gait, only one leg swings at a time, in the order L3, L2, L1, R3, R2, R1. Give the phases of the six legs, the duty factor, and the ratio $\omega\_{swing}/\omega\_{stance}$.

<details class="exercise-hint">
  <summary><strong>Solution</strong></summary>

  <div markdown="1">

The phases are L3 0, L2 1/6, L1 2/6, R3 3/6, R2 4/6 and R1 5/6. Each leg swings for one sixth of the cycle, so the duty factor is $5/6$. From $\beta = \omega\_{swing}/(\omega\_{stance} + \omega\_{swing})$, the ratio is $\omega\_{swing}/\omega\_{stance} = 5$.

  </div>
</details>

##### Question B3: Stability

How many legs support the body in each gait? Why does a hexapod rarely need dynamic balance?

<details class="exercise-hint">
  <summary><strong>Solution</strong></summary>

  <div markdown="1">

Three legs in the tripod gait, and five in the wave gait. Three legs always form a support triangle, so both gaits can be statically stable if the centre of mass stays inside the support polygon. The CPG then only needs to produce the rhythm.

  </div>
</details>

#### Part C: Biped

##### Question C1: Oscillators and phase biases

In joint space, how many oscillators are needed for the hip, knee and ankle of both legs? Which phase biases are set by the gait, and which by the leg itself?

<details class="exercise-hint">
  <summary><strong>Solution</strong></summary>

  <div markdown="1">

Six oscillators. The gait sets a bias of $\pi$ between the same joints of the two legs. The biases between the hip, knee and ankle of one leg are not set by the gait: they set the shape of the step, for example a knee flexion that lifts the foot during swing.

  </div>
</details>

##### Question C2: Double support

A biped walks with a duty factor of 0.6. Which fraction of the stride has both feet on the ground?

<details class="exercise-hint">
  <summary><strong>Solution</strong></summary>

  <div markdown="1">

Each leg is in stance for 0.6 of the stride, and the two legs are half a cycle apart. Both feet are on the ground for $2\beta - 1 = 0.2$ of the stride, in two periods of 0.1.

  </div>
</details>

##### Question C3: Balance

Why can a CPG running without feedback not guarantee the balance of a biped?

<details class="exercise-hint">
  <summary><strong>Solution</strong></summary>

  <div markdown="1">

In single support, the support polygon is one foot, so the ZMP must remain inside a small area (§ 8.2.3.2). A CPG without feedback does not measure the state of the robot, and cannot correct a deviation. Biped CPGs therefore use sensory feedback to modulate the rhythm, which is the subject of the next section, and learning has been used to tune this feedback (Endo et al., 2005).

  </div>
</details>

</div>
</details>

<details class="exercise-accordion" markdown="1">

<summary>
  <span>Quiz 6 : Application to three robot types</span>
</summary>

<div class="exercise-accordion-content" markdown="1">

##### Question 1: Tripod gait

Which legs of a hexapod move together in the tripod gait?

<label style="display: block;">
  <input type="radio" name="cpg-rob-q1" value="a"> L1, L2 and L3
</label>
<label style="display: block;">
  <input type="radio" name="cpg-rob-q1" value="b"> L1, R2 and L3
</label>
<label style="display: block;">
  <input type="radio" name="cpg-rob-q1" value="c"> L1, R1 and L2
</label>
<label style="display: block;">
  <input type="radio" name="cpg-rob-q1" value="d"> L1 and R1 only
</label>

<br>

<button
  type="button"
  onclick="checkMCQ(
    'cpg-rob-q1',
    'b',
    'Correct! The front and back legs of one side move with the middle leg of the other side, so the three grounded legs always form a triangle.',
    'Incorrect. The three legs of a tripod must form a support triangle around the body, so they alternate between the two sides.'
  )">
  Check answer
</button>

<p id="cpg-rob-q1-feedback"></p>

---

##### Question 2: Number of oscillators

A hexapod with three joints per leg is controlled in task space. How many oscillators does its CPG need?

<label style="display: block;">
  <input type="radio" name="cpg-rob-q2" value="a"> 3
</label>
<label style="display: block;">
  <input type="radio" name="cpg-rob-q2" value="b"> 6
</label>
<label style="display: block;">
  <input type="radio" name="cpg-rob-q2" value="c"> 12
</label>
<label style="display: block;">
  <input type="radio" name="cpg-rob-q2" value="d"> 18
</label>

<br>

<button
  type="button"
  onclick="checkMCQ(
    'cpg-rob-q2',
    'b',
    'Correct! In task space there is one oscillator per leg, and inverse kinematics gives the angles of the three joints.',
    'Incorrect. In task space, each oscillator generates the trajectory of one foot. Eighteen would be the joint-space answer.'
  )">
  Check answer
</button>

<p id="cpg-rob-q2-feedback"></p>

---

##### Question 3 (True/False): Balance of a biped

A CPG without sensory feedback is enough to keep a biped balanced.

<label style="display: block;">
  <input type="radio" name="cpg-rob-q3" value="true"> True
</label>
<label style="display: block;">
  <input type="radio" name="cpg-rob-q3" value="false"> False
</label>

<br>

<button
  type="button"
  onclick="checkTrueFalse(
    'cpg-rob-q3',
    'false',
    'Correct! In single support the ZMP must remain inside one foot. Without feedback, the CPG cannot detect or correct a deviation.',
    'Incorrect. A biped spends most of its stride on one foot, where the margin for error is small. The CPG must receive sensory feedback to keep the robot balanced.'
  )">
  Check answer
</button>

<p id="cpg-rob-q3-feedback"></p>

</div>
</details>

---

## CPGs with external inputs

So far, the CPG has run on its own. On a robot, it also receives inputs from the body, from the environment and from higher levels. In the Hopf oscillator, an input $F$ of strength $\epsilon$ enters as

$$
\dot{x} = (\mu - r^2)x - \omega y + \epsilon F , \qquad
\dot{y} = (\mu - r^2)y + \omega x ,
$$

or, in polar form,

$$
\dot{r} = (\mu - r^2)r + \epsilon F\cos\theta , \qquad
\dot{\theta} = \omega - \frac{\epsilon}{r} F\sin\theta .
$$

The effect of an input depends on the phase at which it arrives: the same input speeds up the phase on one half of the cycle and slows it down on the other. The amplitude still returns to the cycle, so in the long term an input mainly changes the phase. This section considers four kinds of input: a periodic signal, sensory feedback, a learning rule, and a discrete command.

### Entrainment by a periodic input

Let the input be periodic, $F = \cos(\omega\_F t)$, and let $\psi = \theta - \omega\_F t$ be the phase difference between the oscillator and the input. For a small $\epsilon$, averaging the phase equation over one cycle gives

$$
\dot{\psi} \approx (\omega - \omega\_F) - \frac{\epsilon}{2r}\sin\psi .
$$

This equation has a fixed point if and only if

$$
|\omega - \omega\_F| \leq \frac{\epsilon}{2r} .
$$

The oscillator then **phase-locks**, or entrains: it oscillates at the frequency of the input, with a constant phase difference. Outside this range, $\psi$ drifts and the two rhythms slip past each other. A stronger input widens the range of frequencies that can be locked.

<figure style="margin: 1.5rem auto; text-align: center;">

  <img
    src="{{ '/assets/images/locomotion/cpg/entrainment.svg' | relative_url }}"
    alt="Plot of the phase difference between an oscillator and a periodic input over 30 seconds. With a frequency difference of 0.3 rad/s, the phase difference settles at a constant value below 1 rad. With 0.8 rad/s, it keeps growing in steps, reaching about 19 rad."
    style="width: 90%; max-width: 680px; height: auto;">

  <figcaption style="max-width: 850px; margin: 0.5rem auto; font-size: 0.9rem; color: #4b5563;">
    <strong>Figure 17: Entrainment of a Hopf oscillator by a periodic input, for $\mu = 1$ and $\epsilon = 1$.</strong>
    The predicted locking range is $|\omega - \omega\_F| \leq 0.5$ rad/s. With a difference of 0.3 rad/s, the phase difference converges; with 0.8 rad/s, it drifts.
  </figcaption>

</figure>

Entrainment is how a CPG synchronises with the body. In simulation, stable biped walking can emerge from the mutual entrainment of a network of neural oscillators, a musculoskeletal body and the environment. Neither the neural system nor the body produced walking alone: the gait was a property of the coupled system.

### Sensory feedback and reflexes

On a robot, $F$ comes from the sensors: foot contact, load, joint angles, or body orientation. In a CPG, reflexes modulate the rhythm, but they do not dictate it.

The alternative is a controller in which sensory events *cause* the next phase. RunBot is a small biped controlled in this way. A small network of sensor and motor neurons triggers each phase from foot contact and joint angle thresholds, and exploits the natural dynamics of the legs, which lets it walk fast with modest actuation. Its parameters were tuned online with reinforcement learning. However, because its rhythm is not generated centrally, locomotion stops completely if a sensor fails, or if the leg is held in a posture where the next event never occurs. A CPG keeps producing its rhythm in the same situation.

A CPG has also been combined with reflexes on a quadruped with three actuated joints per leg, walking on irregular terrain. Two of its reflexes show how feedback modulates the rhythm:

- **The stumbling-corrective reaction.** Contact on the top of the paw during swing, meaning the leg has struck an obstacle, triggers a response that depends on the load of the limb: retraction and lifting to clear the obstacle if it is unloaded, and extension for support if it is loaded. The same stimulus produces opposite responses depending on the phase of the cycle, which is possible only because a phase exists independently of the stimulus.
- **The vestibulospinal reflex.** Feedback on body orientation adjusts the extension of the limbs to keep the trunk near horizontal (Figure 18).

<figure style="margin: 1.5rem auto; text-align: center;">

  <img
    src="{{ '/assets/images/locomotion/reflexes.png' | relative_url }}"
    alt="Two schematic diagrams of a quadruped body on sloping ground. In the pitch-plane diagram the downward-inclined leg is extended and the upward-inclined leg is flexed; in the roll-plane diagram the same extension and flexion pattern is applied to the left and right sides on a step."
    style="width: 44%; max-width: 320px; height: auto;">

  <figcaption style="max-width: 850px; margin: 0.5rem auto; font-size: 0.9rem; color: #4b5563;">
    <strong>Figure 18: The vestibulospinal reflex, in two planes.</strong>
    Trunk orientation is measured, and the limbs are extended or flexed to bring the body back towards horizontal. In the pitch plane (top), the downhill leg extends while the uphill leg flexes; in the roll plane (bottom), the same rule is applied from side to side. The reflex does not command a posture directly: it biases the rhythm that the CPG is already producing.
  </figcaption>

</figure>

Feedback can also start the rhythm: on the AIBO, extending the legs produced enough joint-angle feedback to start walking without any tonic input. Today, such feedback is often learned. The video below shows a quadruped on uneven terrain, controlled by a CPG and a postural reflex learned in two stages:

<div style="text-align: center;">
  <iframe
    width="700"
    height="394"
    src="https://www.youtube.com/embed/Dv6X5Cge1bM"
    title="Two-Stage Learning of CPG and Postural Reflex Towards Quadruped Locomotion on Uneven Terrain"
    frameborder="0"
    allowfullscreen>
  </iframe>
</div>

*Source: "Two-Stage Learning of CPG and Postural Reflex Towards Quadruped Locomotion on Uneven Terrain," Neuro-Robotics Lab, YouTube, 2025 ([youtube.com/watch?v=Dv6X5Cge1bM](https://www.youtube.com/watch?v=Dv6X5Cge1bM)).*

### Frequency adaptation

Entrainment lasts only as long as the input. When the input stops, the oscillator returns to its own frequency $\omega$. An adaptive frequency oscillator makes the frequency itself a state variable, with the learning rule

$$
\dot{\omega} = -\epsilon F \frac{y}{\sqrt{x^2 + y^2}} = -\epsilon F \sin\theta .
$$

The frequency then converges to the frequency of the input, and **keeps it after the input disappears** (Figure 19). For an input with several frequency components, $\omega$ converges to one of them, generally the closest. The rule needs no signal processing: the learning is part of the dynamics of the oscillator. On a legged robot, it can tune the CPG to the resonant frequency of the body.

<figure style="margin: 1.5rem auto; text-align: center;">

  <img
    src="{{ '/assets/images/locomotion/cpg/frequency_adaptation.svg' | relative_url }}"
    alt="Plot of the frequency of two adaptive oscillators against time over 200 seconds. One starts at 10 rad/s and rises, the other starts at 20 rad/s and falls. Both converge to the input frequency of 15 rad/s by about 150 seconds, and stay there after the input is removed."
    style="width: 90%; max-width: 680px; height: auto;">

  <figcaption style="max-width: 850px; margin: 0.5rem auto; font-size: 0.9rem; color: #4b5563;">
    <strong>Figure 19: Frequency adaptation, for $\mu = 1$, $\epsilon = 0.9$ and $F = \cos(15t)$.</strong>
    Starting from 10 or 20 rad/s, $\omega$ converges to the input frequency. The input is removed at $t = 150$ s, and the learned frequency remains.
  </figcaption>

</figure>

The principle is not limited to the Hopf oscillator. The video below shows a mechanical version: a pendulum that learns an external forcing frequency, and stores it in the length of its rod.

<div style="text-align: center;">
  <iframe
    width="700"
    height="394"
    src="https://www.youtube.com/embed/CIPJ6JUkqFc"
    title="Pendulum Adaptive Frequency Oscillator"
    frameborder="0"
    allowfullscreen>
  </iframe>
</div>

*Source: "Pendulum Adaptive Frequency Oscillator," Edmon Perkins, YouTube, 2022 ([youtube.com/watch?v=CIPJ6JUkqFc](https://www.youtube.com/watch?v=CIPJ6JUkqFc)).*

<details class="exercise-accordion" markdown="1">

<summary>
  <span>Exercise 3 (advanced, supplement) : Convergence of the adaptive frequency oscillator</span>
</summary>

<div class="exercise-accordion-content" markdown="1">

This exercise follows the original proof of convergence, with $\epsilon < 1$, $\mu > 0$, and an oscillator that has already converged to its limit cycle.

##### Question 1: Polar form

Derive the polar form of the forced Hopf oscillator given at the start of this section, and the polar form of the learning rule.

<details class="exercise-hint">
  <summary><strong>Solution</strong></summary>

  <div markdown="1">

As in section 3, $r\dot{r} = x\dot{x} + y\dot{y}$ and $r^2\dot{\theta} = x\dot{y} - y\dot{x}$. The input adds $x\,\epsilon F$ to the first and $-y\,\epsilon F$ to the second. With $x = r\cos\theta$ and $y = r\sin\theta$, this gives $\dot{r} = (\mu - r^2)r + \epsilon F\cos\theta$ and $\dot{\theta} = \omega - (\epsilon/r)F\sin\theta$. The learning rule becomes $\dot{\omega} = -\epsilon F\sin\theta$.

  </div>
</details>

##### Question 2: First order

Write $\omega(t) = \omega\_0 + \epsilon\,\omega\_1(t) + O(\epsilon^2)$ and $\theta(t) = \omega\_0 t + O(\epsilon)$. For $F = A\cos(\omega\_F t)$ with $\omega\_F \neq \omega\_0$, show that $\omega\_1(t)$ is bounded and oscillates. What does this mean for learning?

<details class="exercise-hint">
  <summary><strong>Solution</strong></summary>

  <div markdown="1">

At first order, $\dot{\omega}\_1 = -F\sin(\omega\_0 t) = -\frac{A}{2}\left[\sin((\omega\_0 + \omega\_F)t) + \sin((\omega\_0 - \omega\_F)t)\right]$. Both terms integrate to bounded oscillations, because $\omega\_0 \neq \omega\_F$. The frequency only oscillates around $\omega\_0$: no learning appears at first order. Learning appears at second order, on a slower time scale.

  </div>
</details>

##### Question 3: Second order

At second order, it can be shown that $\omega$ contains a drift

$$
D\_\omega(t) = \left( -\frac{A\_0}{2\sqrt{\mu}\,\omega\_0} + \sum\_{n \geq 1} \frac{|A\_n|^2\,\omega\_0}{\sqrt{\mu}\left((n\omega\_F)^2 - \omega\_0^2\right)} \right)(t - t\_0) ,
$$

where $A\_n$ are the complex Fourier coefficients of $F$. For $F = A\cos(\omega\_F t)$, compute $D\_\omega$, and show that $\omega$ moves towards $\omega\_F$.

<details class="exercise-hint">
  <summary><strong>Solution</strong></summary>

  <div markdown="1">

The input has $A\_0 = 0$ and $A\_1 = A/2$, so $D\_\omega(t) = \dfrac{A^2\,\omega\_0}{4\sqrt{\mu}\,(\omega\_F^2 - \omega\_0^2)}(t - t\_0)$. The sign of $D\_\omega$ is the sign of $\omega\_F - \omega\_0$: the frequency increases if it is below the input frequency, and decreases if it is above. Since this holds for any $\omega\_0$, the frequency keeps moving towards $\omega\_F$.

  </div>
</details>

##### Question 4: Input with a non-zero mean

What happens if $F$ has a large constant component $A\_0 > 0$?

<details class="exercise-hint">
  <summary><strong>Solution</strong></summary>

  <div markdown="1">

The term $-A\_0/(2\sqrt{\mu}\,\omega\_0)$ is negative, so it pushes $\omega$ downwards. If it dominates the other terms, $\omega$ can converge to 0, and the limit cycle disappears. In practice, the mean of the input is removed before it reaches the oscillator.

  </div>
</details>

</div>
</details>

<details class="exercise-accordion" markdown="1">

<summary>
  <span>Programming Exercise 2 : Entrainment and frequency adaptation</span>
</summary>

<div class="exercise-accordion-content" markdown="1">

This exercise drives a Hopf oscillator with a periodic input. It adds the input $\epsilon F(t)$ to the equation for $\dot{x}$, and makes $\omega$ a state with the learning rule $\dot{\omega} = -\epsilon F y/\sqrt{x^2 + y^2}$. The free oscillator and its integrator are provided.

##### Download the exercise files

Download the package, extract it, and keep every file in the extracted folder. Setup instructions and the questions are in the `README.md` inside.

<a
  href="{{ '/assets/downloads/locomotion/Exercise_Entrainment.zip' | relative_url }}"
  download
  style="
    display: inline-block;
    padding: 10px 16px;
    background-color: #0075db;
    color: white;
    text-decoration: none;
    border-radius: 5px;
    font-weight: bold;
  ">
  Download Exercise 2
</a>

You need Python 3.9 or newer, with `numpy` and `matplotlib`. Run `python run_entrainment.py entrainment --solution` first.

##### What's in the package

```text
Exercise_Entrainment/
├── run_entrainment.py   the application: three experiments, numbers and figures
├── cpg/
│   ├── oscillator.py    the free Hopf oscillator and Runge-Kutta 4 (provided)
│   ├── analysis.py      amplitude, phase and phase difference (provided)
│   └── inputs.py        TODO 1, 2: the forced and adaptive oscillators
├── solutions/           reference solutions
└── requirements.txt
```

| TODO | Function | Concept |
|---|---|---|
| 1 | `forced_rhs` | Entrainment by a periodic input |
| 2 | `adaptive_rhs` | Frequency adaptation |

##### Experiments

Each experiment prints the numbers to check and saves a figure in `results/`.

1. **Entrainment** (`python run_entrainment.py entrainment`). With $F = \cos(2\pi t)$, $\epsilon = 1$ and $\mu = 1$, the phase difference $\psi$ stays constant for $\omega = 2\pi + 0.3$ rad/s and drifts for $\omega = 2\pi + 0.8$ rad/s, as in Figure 17.
2. **Locking range** (`lockingrange`). The largest difference that still locks is about 0.5 rad/s, and 0.55 rad/s drifts. Repeat with `--eps 0.5` and `--eps 2`.
3. **Adaptation and memory** (`adaptation`). From $\omega(0) = 10$ rad/s, with $F = \cos(15t)$ and $\epsilon = 0.9$, $\omega$ reaches about 15 rad/s by $t = 150$ s, and keeps this value once $F = 0$, as in Figure 19. It also converges from $\omega(0) = 20$ rad/s. With $\epsilon = 0.5$, it is still far from 15 rad/s at 150 s.

</div>
</details>

### Combining rhythmic and discrete movements

Locomotion is not only rhythmic. A robot that walks may also need to reach, step over an obstacle, or place a foot precisely. These are discrete movements: they go to a goal and stop. Both kinds of movement can be modelled as motor primitives, which are dynamical systems that can be combined. A common way to combine them is to use the discrete movement as a moving offset for the rhythmic one:

$$
q(t) = g(t) + x(t) ,
$$

where $x$ is the output of an oscillator and $g$ is a goal, which follows its own convergent dynamics. The rhythm continues around a moving centre, and stopping the oscillator, with $\mu < 0$, leaves only the discrete movement.

The video below shows why this matters: a quadruped that walks, and also uses a front leg as a manipulator. Its controller is learned, and it is not a CPG, but it shows the kind of discrete leg movement that a locomotion controller must accommodate.

<div style="text-align: center;">
  <iframe
    width="700"
    height="394"
    src="https://www.youtube.com/embed/d3YCmkEC7V0"
    title="Legs as Manipulator: Pushing Quadrupedal Agility Beyond Locomotion"
    frameborder="0"
    allowfullscreen>
  </iframe>
</div>

*Source: "Legs as Manipulator: Pushing Quadrupedal Agility Beyond Locomotion," Deepak Pathak, Carnegie Mellon University, based on Cheng et al., IEEE International Conference on Robotics and Automation, 2023 ([youtube.com/watch?v=d3YCmkEC7V0](https://www.youtube.com/watch?v=d3YCmkEC7V0)).*

<details class="exercise-accordion" markdown="1">

<summary>
  <span>Quiz 7 : CPGs with external inputs</span>
</summary>

<div class="exercise-accordion-content" markdown="1">

##### Question 1: Locking range

A Hopf oscillator with $\mu = 1$ receives a periodic input with $\epsilon = 1$. Which difference between its frequency and that of the input still leads to phase locking?

<label style="display: block;">
  <input type="radio" name="cpg-in-q1" value="a"> 0.3 rad/s
</label>
<label style="display: block;">
  <input type="radio" name="cpg-in-q1" value="b"> 0.8 rad/s
</label>
<label style="display: block;">
  <input type="radio" name="cpg-in-q1" value="c"> 1.5 rad/s
</label>
<label style="display: block;">
  <input type="radio" name="cpg-in-q1" value="d"> Any difference, if the input lasts long enough
</label>

<br>

<button
  type="button"
  onclick="checkMCQ(
    'cpg-in-q1',
    'a',
    'Correct! The locking range is the input strength divided by twice the amplitude, here 0.5 rad/s, so only 0.3 rad/s locks.',
    'Incorrect. The averaged phase equation has a fixed point only if the frequency difference is at most the input strength divided by twice the amplitude, here 0.5 rad/s.'
  )">
  Check answer
</button>

<p id="cpg-in-q1-feedback"></p>

---

##### Question 2: A blocked leg

A robot's swing leg catches on an obstacle, so the foot-contact sensor that normally triggers the next phase never fires. What happens under each control scheme?

<label style="display: block;">
  <input type="radio" name="cpg-in-q2" value="a"> Both a purely sensory-driven controller and a CPG-based controller halt, since both depend on sensory events
</label>
<label style="display: block;">
  <input type="radio" name="cpg-in-q2" value="b"> A purely sensory-driven controller may halt indefinitely, whereas a CPG keeps producing its rhythm
</label>
<label style="display: block;">
  <input type="radio" name="cpg-in-q2" value="c"> A CPG halts, whereas a sensory-driven controller continues
</label>
<label style="display: block;">
  <input type="radio" name="cpg-in-q2" value="d"> Neither is affected, since foot contact is never used in legged control
</label>

<br>

<button
  type="button"
  onclick="checkMCQ(
    'cpg-in-q2',
    'b',
    'Correct! In a reflex chain the sensory event causes the next phase, so if it never arrives the chain has no next link. A CPG generates the rhythm itself, and feedback only modulates it.',
    'Incorrect. The difference is where the rhythm comes from. A reflex chain has no rhythm of its own and stalls when its triggering event does not arrive; a CPG continues.'
  )">
  Check answer
</button>

<p id="cpg-in-q2-feedback"></p>

---

##### Question 3: The stumbling-corrective reaction

Contact on the top of the paw during swing produces retraction and lifting when the limb is unloaded, but extension for support when it is loaded. What does this show?

<label style="display: block;">
  <input type="radio" name="cpg-in-q3" value="a"> That the response depends on the phase and load of the limb, which requires a phase that exists independently of the stimulus
</label>
<label style="display: block;">
  <input type="radio" name="cpg-in-q3" value="b"> That the reflex is unreliable and should be removed
</label>
<label style="display: block;">
  <input type="radio" name="cpg-in-q3" value="c"> That the paw sensor measures load rather than contact
</label>
<label style="display: block;">
  <input type="radio" name="cpg-in-q3" value="d"> That reflexes are equivalent to trajectory tracking
</label>

<br>

<button
  type="button"
  onclick="checkMCQ(
    'cpg-in-q3',
    'a',
    'Correct! One stimulus gives two opposite responses, selected by where the limb is in its cycle. This needs an internal phase, which the CPG provides.',
    'Incorrect. The same stimulus produces opposite responses depending on the phase and load of the limb. This is evidence for a rhythm that the reflex modulates, rather than dictates.'
  )">
  Check answer
</button>

<p id="cpg-in-q3-feedback"></p>

---

##### Question 4 (True/False): Entrainment and adaptation

After a periodic input is removed, an oscillator that was only entrained keeps the frequency of the input.

<label style="display: block;">
  <input type="radio" name="cpg-in-q4" value="true"> True
</label>
<label style="display: block;">
  <input type="radio" name="cpg-in-q4" value="false"> False
</label>

<br>

<button
  type="button"
  onclick="checkTrueFalse(
    'cpg-in-q4',
    'false',
    'Correct! Entrainment lasts only as long as the input. Keeping the frequency requires the frequency itself to be a state variable that learns, as in the adaptive oscillator.',
    'Incorrect. An entrained oscillator returns to its own frequency when the input stops. Only an adaptive oscillator keeps the learned frequency.'
  )">
  Check answer
</button>

<p id="cpg-in-q4-feedback"></p>

---

##### Question 5: Rhythmic and discrete

In the combination of this section, what does the discrete movement do to the rhythmic one?

<label style="display: block;">
  <input type="radio" name="cpg-in-q5" value="a"> It sets its frequency
</label>
<label style="display: block;">
  <input type="radio" name="cpg-in-q5" value="b"> It shifts the centre of the oscillation
</label>
<label style="display: block;">
  <input type="radio" name="cpg-in-q5" value="c"> It replaces the oscillator permanently
</label>
<label style="display: block;">
  <input type="radio" name="cpg-in-q5" value="d"> It changes the phase biases
</label>

<br>

<button
  type="button"
  onclick="checkMCQ(
    'cpg-in-q5',
    'b',
    'Correct! The goal of the discrete movement is added to the output of the oscillator, so the rhythm continues around a moving centre.',
    'Incorrect. The output is the sum of the goal and the oscillation, so the discrete movement acts as a moving offset.'
  )">
  Check answer
</button>

<p id="cpg-in-q5-feedback"></p>

</div>
</details>

---

## Conclusion

A CPG generates the rhythm of locomotion from a stable limit cycle, so a robot can walk without a planned trajectory. Its amplitude and frequency set the stride, its phase biases set the gait, and a few low-dimensional commands are enough to change speed or gait. Sensory feedback, learning and discrete commands then adapt this rhythm to the body and to the environment. The same principles apply to quadrupeds, hexapods and bipeds, but the body decides which gaits are useful, and a biped still needs feedback to keep its balance.

---

## References

- Bellegarda, G., & Ijspeert, A. (2022). CPG-RL: Learning central pattern generators for quadruped locomotion. IEEE Robotics and Automation Letters, 7, 12547–12554. [doi.org/10.1109/LRA.2022.3218167](https://doi.org/10.1109/LRA.2022.3218167)
- Bellegarda, G., Shafiee, M., & Ijspeert, A. (2025). AllGaits: Learning all quadruped gaits and transitions. In IEEE International Conference on Robotics and Automation (pp. 15929–15935). [doi.org/10.1109/ICRA55743.2025.11127285](https://doi.org/10.1109/ICRA55743.2025.11127285)
- Billard, A., & Ijspeert, A. J. (2000). Biologically inspired neural controllers for motor control in a quadruped robot. In International Joint Conference on Neural Networks (Vol. 6, pp. 637–641). [doi.org/10.1109/IJCNN.2000.859467](https://doi.org/10.1109/IJCNN.2000.859467)
- Brown, T. G. (1911). The intrinsic factors in the act of progression in the mammal. Proceedings of the Royal Society B, 84, 308–319. [doi.org/10.1098/rspb.1911.0077](https://doi.org/10.1098/rspb.1911.0077)
- Buchli, J., Iida, F., & Ijspeert, A. J. (2006). Finding resonance: Adaptive frequency oscillators for dynamic legged locomotion. In IEEE/RSJ International Conference on Intelligent Robots and Systems (pp. 3903–3909). [doi.org/10.1109/IROS.2006.281802](https://doi.org/10.1109/IROS.2006.281802)
- Cabelguen, J.-M., Bourcier-Lucas, C., & Dubuc, R. (2003). Bimodal locomotion elicited by electrical stimulation of the midbrain in the salamander *Notophthalmus viridescens*. Journal of Neuroscience, 23, 2434–2439. [doi.org/10.1523/JNEUROSCI.23-06-02434.2003](https://doi.org/10.1523/JNEUROSCI.23-06-02434.2003)
- Cheng, X., Kumar, A., & Pathak, D. (2023). Legs as manipulator: Pushing quadrupedal agility beyond locomotion. In IEEE International Conference on Robotics and Automation (pp. 5106–5112). [doi.org/10.1109/ICRA48891.2023.10161470](https://doi.org/10.1109/ICRA48891.2023.10161470)
- Cohen, A. H., & Wallén, P. (1980). The neuronal correlate of locomotion in fish. Experimental Brain Research, 41, 11–18. [doi.org/10.1007/BF00236674](https://doi.org/10.1007/BF00236674)
- Degallier, S., & Ijspeert, A. (2010). Modeling discrete and rhythmic movements through motor primitives: A review. Biological Cybernetics, 103, 319–338. [doi.org/10.1007/s00422-010-0403-9](https://doi.org/10.1007/s00422-010-0403-9)
- Degallier, S., Righetti, L., Gay, S., & Ijspeert, A. (2011). Toward simple control for complex, autonomous robotic applications: Combining discrete and rhythmic motor primitives. Autonomous Robots, 31, 155–181. [doi.org/10.1007/s10514-011-9235-2](https://doi.org/10.1007/s10514-011-9235-2)
- Dimitrijevic, M. R., Gerasimenko, Y., & Pinter, M. M. (1998). Evidence for a spinal central pattern generator in humans. Annals of the New York Academy of Sciences, 860, 360–376. [doi.org/10.1111/j.1749-6632.1998.tb09062.x](https://doi.org/10.1111/j.1749-6632.1998.tb09062.x)
- Endo, G., Morimoto, J., Matsubara, T., Nakanishi, J., & Cheng, G. (2005). Learning CPG-based biped locomotion with a policy gradient method. In IEEE-RAS International Conference on Humanoid Robots (pp. 208–213). [doi.org/10.1109/ICHR.2005.1573569](https://doi.org/10.1109/ICHR.2005.1573569)
- Fukuoka, Y., Kimura, H., & Cohen, A. H. (2003). Adaptive dynamic walking of a quadruped robot on irregular terrain based on biological concepts. The International Journal of Robotics Research, 22, 187–202. [doi.org/10.1177/0278364903022003004](https://doi.org/10.1177/0278364903022003004)
- Geng, T., Porr, B., & Wörgötter, F. (2006). Fast biped walking with a sensor-driven neuronal controller and real-time online learning. The International Journal of Robotics Research, 25, 243–259. [doi.org/10.1177/0278364906063822](https://doi.org/10.1177/0278364906063822)
- Grillner, S. (1985). Neurobiological bases of rhythmic motor acts in vertebrates. Science, 228, 143–149. [doi.org/10.1126/science.3975635](https://doi.org/10.1126/science.3975635)
- Ijspeert, A. J. (2008). Central pattern generators for locomotion control in animals and robots: A review. Neural Networks, 21, 642–653. [doi.org/10.1016/j.neunet.2008.03.014](https://doi.org/10.1016/j.neunet.2008.03.014)
- Ijspeert, A. J., Crespi, A., Ryczko, D., & Cabelguen, J.-M. (2007). From swimming to walking with a salamander robot driven by a spinal cord model. Science, 315, 1416–1420. [doi.org/10.1126/science.1138353](https://doi.org/10.1126/science.1138353)
- Marder, E., & Bucher, D. (2001). Central pattern generators and the control of rhythmic movements. Current Biology, 11, R986–R996. [doi.org/10.1016/S0960-9822(01)00581-4](https://doi.org/10.1016/S0960-9822(01)00581-4)
- Matsuoka, K. (1985). Sustained oscillations generated by mutually inhibiting neurons with adaptation. Biological Cybernetics, 52, 367–376. [doi.org/10.1007/BF00449593](https://doi.org/10.1007/BF00449593)
- Owaki, D., & Ishiguro, A. (2017). A quadruped robot exhibiting spontaneous gait transitions from walking to trotting to galloping. Scientific Reports, 7, 277. [doi.org/10.1038/s41598-017-00348-9](https://doi.org/10.1038/s41598-017-00348-9)
- Righetti, L., Buchli, J., & Ijspeert, A. J. (2006). Dynamic Hebbian learning in adaptive frequency oscillators. Physica D, 216, 269–281. [doi.org/10.1016/j.physd.2006.02.009](https://doi.org/10.1016/j.physd.2006.02.009)
- Righetti, L., & Ijspeert, A. J. (2008). Pattern generators with sensory feedback for the control of quadruped locomotion. In IEEE International Conference on Robotics and Automation (pp. 819–824). [doi.org/10.1109/ROBOT.2008.4543306](https://doi.org/10.1109/ROBOT.2008.4543306)
- Sherrington, C. S. (1910). Flexion-reflex of the limb, crossed extension-reflex, and reflex stepping and standing. The Journal of Physiology, 40, 28–121. [doi.org/10.1113/jphysiol.1910.sp001362](https://doi.org/10.1113/jphysiol.1910.sp001362)
- Strogatz, S. H. (2018). Nonlinear Dynamics and Chaos (2nd ed.). CRC Press. [doi.org/10.1201/9780429492563](https://doi.org/10.1201/9780429492563)
- Taga, G., Yamaguchi, Y., & Shimizu, H. (1991). Self-organized control of bipedal locomotion by neural oscillators in unpredictable environment. Biological Cybernetics, 65, 147–159. [doi.org/10.1007/BF00198086](https://doi.org/10.1007/BF00198086)
- Wilson, D. M. (1961). The central nervous control of flight in a locust. Journal of Experimental Biology, 38, 471–490. [doi.org/10.1242/jeb.38.2.471](https://doi.org/10.1242/jeb.38.2.471)

## Credits

**Figures created for this course.** Figures 1, 3–10, 12–14, 16, 17 and 19 were drawn for this course. Where a figure shows a simulation, it was computed from the equations given on this page.

**Adapted figures.** Figure 2 is simplified and redrawn from Figure 2 of Ijspeert et al. (2007). Figure 11 is simplified and redrawn from Figure 1 of Billard and Ijspeert (2000).

**Reproduced figures.** The photographs of Figure 15 are taken from Lecture 1 ("History of legged robots, Mechanical structure, Actuation") of the **Legged Robots** course at EPFL by **Pr. Auke Ijspeert**, where they are reproduced from their original sources: TITAN-XIII, Hirose's laboratory, Tokyo Institute of Technology (2013); the OSU hexapod, Ohio State University (McGhee, 1976); and WABIAN, © 2009 Atsuo Takanishi Laboratory, Waseda University. Figure 18 is cropped from Lecture 3 ("Overview of control approaches") of the same course.

**Videos.** The embedded videos are linked from their original sources, and each is credited beneath it.

We thank **Pr. Auke Ijspeert** (EPFL Biorobotics Laboratory) for making the Legged Robots course material available.

---

[Back to Top](#top)
