---
title: 8.5 Learning-Based Control
parent: "Chapter 8: Locomotion"
has_children: false
nav_order: 5
layout: numbered
math: mathjax
chapter: 8
section: 5
publish: true
nav_exclude: true
---

<!-- Link external JavaScript file -->
<script src="../questions.js"></script>

<a name="top"></a>
<a href="#top" id="back-to-top" title="Back to Top">🔝​</a>

# Learning-Based Control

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

The controllers of 8.3 and 8.4 are written by a designer: a model and a cost, or an oscillator and its couplings. A learning-based controller is not written but found. The designer states what good locomotion is worth, through a reward, and a reinforcement learning algorithm searches for the policy, usually a neural network, that obtains the most reward. The experience it learns from is collected in simulation. Over the last few years, this approach has produced some of the most robust and agile legged robots, quadrupeds and humanoids alike.

The guiding question is:

> **How can a legged robot learn its controller from experience, and how does a controller learned in simulation work on the real robot?**

Here is a video of a Unitree A1 quadruped, the robot of the programming exercise of 8.3, walking on varied terrain with a policy trained entirely in simulation:

<div style="text-align: center;">
  <iframe
    width="700"
    height="394"
    src="https://www.youtube.com/embed/nBy1piJrq1A"
    title="RMA: Rapid Motor Adaptation for Legged Robots (Results)"
    frameborder="0"
    allowfullscreen>
  </iframe>
</div>

*Source: "RMA: Rapid Motor Adaptation for Legged Robots (Results)," Legged Robots, YouTube, based on Kumar et al., Robotics: Science and Systems, 2021 ([youtube.com/watch?v=nBy1piJrq1A](https://www.youtube.com/watch?v=nBy1piJrq1A)).*

Learning replaces the model with data. A policy can learn to handle contacts, slips and terrains that no designer could have modelled one by one, and its run-time cost is a single evaluation of a network. In exchange, it needs far more experience than a robot can collect, which only simulation can provide. The difference between the simulator and the robot, the reality gap, becomes the central difficulty, and the policy gives none of the guarantees and little of the interpretability that a model provides. This page treats the learned policy as one more way to fill the control hierarchy of 8.3, with its own trade-off.

This page builds on earlier results rather than repeating them. The control hierarchy and the MPC cost of 8.3 give the frame in which a policy is placed and the objective it optimises. The CPG of 8.4 provides a structure that a policy can modulate, which the programming exercise builds. The reinforcement learning introduced here is limited to what locomotion needs.

By the end of this page, you will be able to:

- Formulate legged locomotion as a reinforcement learning problem, and relate it to the MPC of 8.3;
- Explain how a locomotion policy is trained in simulation, and design its reward;
- Choose what a policy should output, from joint torques to the parameters of a CPG or of a model-based controller;
- Explain the reality gap, and the techniques that transfer a policy to the real robot;
- Compare learned, model-based and bio-inspired controllers, and explain how current robots combine them.

### A note on notation

<div class="notation-box" markdown="1">

- $t$: the time step of the controller
- $\mathbf{s}\_t$: the observation, what the policy receives; $\mathbf{a}\_t$: the action, what it outputs; $r\_t$: the reward
- $\pi\_\theta(\mathbf{a} \mid \mathbf{s})$: the policy, with parameters $\theta$, the weights of the network
- $\gamma$: the discount factor; $R = \sum\_t \gamma^t r\_t$: the return; $J(\theta)$: the expected return of the policy
- $\mathbf{q}$, $\dot{\mathbf{q}}$: the joint angles and velocities; $\mathbf{q}^d$: desired joint angles, tracked by a PD controller
- $\mathbf{v}^{cmd}$: the velocity commanded to the robot

Be careful with one word. In reinforcement learning, the observation is often called the state. Here, $\mathbf{s}$ is only what the policy receives, which is usually less than the full state $\mathbf{x}$ of the robot in 8.3.

</div>

---

[Back to Top](#top)

## Locomotion as a learning problem

### The policy as a feedback law

In reinforcement learning, the controller is a **policy** $\pi\_\theta(\mathbf{a} \mid \mathbf{s})$. At each time step $t$, the policy receives an observation $\mathbf{s}\_t$ and outputs an action $\mathbf{a}\_t$. The robot, or the simulator, moves to the next observation $\mathbf{s}\_{t+1}$, and a scalar reward $r\_t$ scores the step. A sequence of steps from an initial condition until a fall or a time limit is an **episode**.

For a quadruped walking on flat ground, a common choice is:

| | Content | Typical size |
|---|---|---|
| Observation $\mathbf{s}\_t$ | Angular velocity and gravity direction of the body (IMU), joint angles and velocities (encoders), commanded velocity $\mathbf{v}^{cmd}$, previous action | about 50 numbers |
| Action $\mathbf{a}\_t$ | Desired joint angles $\mathbf{q}^d$, tracked by a PD controller | 12 numbers |
| Reward $r\_t$ | Tracking of $\mathbf{v}^{cmd}$, minus penalties on torque, tilt of the body, jerky actions | 1 number |

The policy is a function of the observation, evaluated at every step. It is therefore a **feedback law**, like the foot placement laws of 8.3 § 4.1, but its form is not chosen by a designer: it is a neural network whose weights $\theta$ are found by optimisation. The policy is usually stochastic during training, so that it explores, and its mean action is used on the robot.

The observation is less than the full state of the robot. The position of the body is not measured, and nor are the friction of the ground or the mass of a payload. The same observation can then call for different actions, and the problem is only partially observed. The usual remedy is to add a short history of observations and actions to $\mathbf{s}\_t$, from which the policy can infer what it does not measure. Section 6 returns to this.

### The objective and the MPC cost

The policy is trained to maximise its **expected return**:

$$
J(\theta) \;=\; \mathbb{E}\_{\pi\_\theta}\!\left[\, \sum\_{t=0}^{T} \gamma^t \, r\_t \right], \qquad 0 < \gamma < 1 .
$$

The expectation is over the initial conditions, the randomness of the policy and that of the environment. The **discount factor** $\gamma$ weights a reward $k$ steps ahead by $\gamma^k$. The policy therefore looks ahead over about $1/(1-\gamma)$ steps, which plays the role of the horizon of the MPC of 8.3 § 4.3. With $\gamma = 0.99$, a common choice, and a policy running at 50 Hz, this is 100 steps, or 2 s.

Maximising a reward and minimising a cost are the same problem up to a sign. The tracking and effort terms of the reward are those of the MPC cost of 8.3 § 4.3, and the difficulty of choosing their weights is the same (8.3, Quiz 3, Question 7). What differs is how and when the problem is solved:

| | MPC (8.3) | Reinforcement learning |
|---|---|---|
| Solves for | A sequence of inputs, for the current state only | A policy, for every observation met in training |
| Uses | A model of the dynamics | Samples of experience from a simulator |
| When | Online, at every control step | Offline, once, before deployment |
| Cost at run time | Solving an optimisation | Evaluating a network |
| Horizon | Explicit, $N$ steps | Implicit, about $1/(1-\gamma)$ steps |
| Contact constraints | Imposed, for example the friction cone | Not imposed: the simulator applies them, and violations are penalised in the reward or end the episode |
| Model | Simplified, to keep the problem convex | Any simulator, including the full model and its contacts |

The last two rows sum up the trade-off. MPC simplifies the model so that the optimisation can be solved online, with its constraints. Reinforcement learning keeps the full simulator, because the optimisation is done offline, but it gives no guarantee that a constraint holds: the policy avoids a slipping foot only because slipping lowered its return in training.

### Where the policy sits in the control hierarchy

A policy can replace any part of the hierarchy of 8.3 Figure 1. In the most common design, it replaces the planner, the balance controller and the whole-body controller together, and outputs desired joint angles to the joint controllers (Figure 1).

<figure style="margin: 1.5rem auto; text-align: center;">
<svg viewBox="0 0 900 330" width="100%" style="max-width: 860px; height: auto;" role="img" font-family="Arial, Helvetica, sans-serif"
     aria-label="Block diagram. At the top, three greyed dashed boxes, the gait and footstep planner, the balance controller and the whole-body controller of 8.3, are bracketed and replaced by a single policy block below them. A commanded velocity enters the policy, which runs at about 50 Hz and outputs desired joint angles to a joint PD controller running at kilohertz rates, which outputs torques to the robot. The robot's IMU, encoders and contacts feed a state estimator, which returns the observation to the policy.">
  <defs>
    <marker id="lb-ar1" markerWidth="9" markerHeight="9" refX="8" refY="3" orient="auto">
      <path d="M0,0 L0,6 L8,3 z" fill="#4b5563"/>
    </marker>
  </defs>
  <text x="140" y="24" font-size="12.5" fill="#6b7280" text-anchor="end">8.3:</text>
  <rect x="150" y="8" width="125" height="46" rx="6" fill="#f3f4f6" stroke="#9ca3af" stroke-dasharray="5,4"/>
  <text x="212" y="27" font-size="12" fill="#6b7280" text-anchor="middle">Gait and</text>
  <text x="212" y="43" font-size="12" fill="#6b7280" text-anchor="middle">footstep planner</text>
  <rect x="290" y="8" width="125" height="46" rx="6" fill="#f3f4f6" stroke="#9ca3af" stroke-dasharray="5,4"/>
  <text x="352" y="27" font-size="12" fill="#6b7280" text-anchor="middle">Balance</text>
  <text x="352" y="43" font-size="12" fill="#6b7280" text-anchor="middle">controller</text>
  <rect x="430" y="8" width="125" height="46" rx="6" fill="#f3f4f6" stroke="#9ca3af" stroke-dasharray="5,4"/>
  <text x="492" y="27" font-size="12" fill="#6b7280" text-anchor="middle">Whole-body</text>
  <text x="492" y="43" font-size="12" fill="#6b7280" text-anchor="middle">controller</text>
  <path d="M150,64 L150,72 L555,72 L555,64" stroke="#1e3a8a" fill="none"/>
  <path d="M352,72 L352,112" stroke="#1e3a8a" fill="none" marker-end="url(#lb-ar1)"/>
  <text x="362" y="96" font-size="12" fill="#1e3a8a">replaced by one network</text>
  <text x="20" y="152" font-size="13" fill="#1f2937">command</text>
  <text x="20" y="170" font-size="13" fill="#1f2937">v</text><text x="28" y="164" font-size="10" fill="#1f2937">cmd</text>
  <path d="M82,155 L146,155" stroke="#4b5563" fill="none" marker-end="url(#lb-ar1)"/>
  <rect x="150" y="122" width="405" height="66" rx="8" fill="#2563eb"/>
  <text x="352" y="150" font-size="15" fill="#ffffff" text-anchor="middle" font-weight="bold">Policy π<tspan font-size="11" dy="4">θ</tspan><tspan dy="-4"> (neural network)</tspan></text>
  <text x="352" y="172" font-size="12" fill="#dbeafe" text-anchor="middle">about 50 Hz</text>
  <path d="M555,155 L606,155" stroke="#4b5563" fill="none" marker-end="url(#lb-ar1)"/>
  <text x="580" y="146" font-size="12" fill="#1f2937" text-anchor="middle">q<tspan font-size="9" dy="-5">d</tspan></text>
  <rect x="610" y="122" width="125" height="66" rx="8" fill="#dbeafe" stroke="#93b8e8"/>
  <text x="672" y="150" font-size="13" fill="#1e3a8a" text-anchor="middle">Joint PD</text>
  <text x="672" y="172" font-size="12" fill="#1e3a8a" text-anchor="middle">kHz</text>
  <path d="M735,155 L776,155" stroke="#4b5563" fill="none" marker-end="url(#lb-ar1)"/>
  <text x="755" y="146" font-size="12" fill="#1f2937" text-anchor="middle">τ</text>
  <rect x="780" y="122" width="100" height="66" rx="8" fill="#e5e7eb" stroke="#9ca3af"/>
  <text x="830" y="160" font-size="13" fill="#1f2937" text-anchor="middle">Robot</text>
  <path d="M830,188 L830,272 L500,272" stroke="#4b5563" fill="none" marker-end="url(#lb-ar1)"/>
  <text x="665" y="264" font-size="12" fill="#1f2937" text-anchor="middle">IMU, encoders, contacts</text>
  <rect x="300" y="246" width="196" height="50" rx="8" fill="#dcfce7" stroke="#86c99a"/>
  <text x="398" y="276" font-size="13" fill="#065f46" text-anchor="middle">State estimator</text>
  <path d="M352,246 L352,192" stroke="#059669" fill="none" marker-end="url(#lb-ar1)"/>
  <text x="362" y="224" font-size="12" fill="#059669">s</text><text x="369" y="228" font-size="9" fill="#059669">t</text>
</svg>
  <figcaption style="max-width: 850px; margin: 0.5rem auto; font-size: 0.9rem; color: #4b5563;">
    <strong>Figure 1: A learned policy in the control hierarchy of 8.3.</strong>
    The policy replaces the three middle layers of 8.3 Figure 1 and outputs desired joint angles $\mathbf{q}^d$. The joint PD controllers, closed on the encoders, still run at kHz rates on the robot. No reference trajectory is planned, and none is tracked.
  </figcaption>
</figure>

This design moves the boundary between learning and hardware to the joint controllers. Two features of 8.3 survive. The joint PD loop runs much faster than the policy, so a policy at 50 Hz commands a stiff but compliant joint rather than a raw torque. The state estimator of 8.3 also remains, because the body velocity in the observation is not measured directly. Other designs keep more of the hierarchy, and let the policy choose only footholds, gait parameters or the parameters of a CPG. Section 5 compares these choices.

<details class="exercise-accordion" markdown="1">

<summary>
  <span>Quiz 1 : Locomotion as a learning problem</span>
</summary>

<div class="exercise-accordion-content" markdown="1">

##### Question 1: Observation and reward

The tilt of the body appears both in the observation and in the reward of a quadruped policy. What is the difference between the two?

<label style="display: block;">
  <input type="radio" name="lb-prob-q1" value="a"> There is none: one of the two is redundant
</label>
<label style="display: block;">
  <input type="radio" name="lb-prob-q1" value="b"> In the observation, the policy reads it to decide; in the reward, it is used to score the step
</label>
<label style="display: block;">
  <input type="radio" name="lb-prob-q1" value="c"> In the observation, it is scored; in the reward, it is the output of the policy
</label>
<label style="display: block;">
  <input type="radio" name="lb-prob-q1" value="d"> The reward is used on the real robot, and the observation only in simulation
</label>

<br>

<button
  type="button"
  onclick="checkMCQ(
    'lb-prob-q1',
    'b',
    'Correct! The same quantity plays two roles. The policy reads the tilt to act on it, and the reward penalises the tilt to tell the optimiser that it is undesirable. The reward is used only in training.',
    'Incorrect. Ask who uses each quantity: the observation is read by the policy, the reward is read by the training algorithm.'
  )">
  Check answer
</button>

<p id="lb-prob-q1-feedback"></p>

---

##### Question 2: The discount factor

A policy runs at 50 Hz with a discount factor $\gamma = 0.98$. Over about how much time does it look ahead?

<label style="display: block;">
  <input type="radio" name="lb-prob-q2" value="a"> 0.02 s
</label>
<label style="display: block;">
  <input type="radio" name="lb-prob-q2" value="b"> 0.5 s
</label>
<label style="display: block;">
  <input type="radio" name="lb-prob-q2" value="c"> 1 s
</label>
<label style="display: block;">
  <input type="radio" name="lb-prob-q2" value="d"> 50 s
</label>

<br>

<button
  type="button"
  onclick="checkMCQ(
    'lb-prob-q2',
    'c',
    'Correct! The horizon is about 1/(1 − 0.98) = 50 steps, and 50 steps at 50 Hz last 1 s. This is about two strides of a trotting quadruped.',
    'Incorrect. Compute the number of steps 1/(1 − γ), then convert it to time with the rate of the policy.'
  )">
  Check answer
</button>

<p id="lb-prob-q2-feedback"></p>

---

##### Question 3: What runs on the robot

A quadruped is controlled once by the convex MPC of 8.3, and once by a learned policy. What does each controller compute at every control step on the robot?

<label style="display: block;">
  <input type="radio" name="lb-prob-q3" value="a"> Both solve an optimisation problem
</label>
<label style="display: block;">
  <input type="radio" name="lb-prob-q3" value="b"> The MPC solves a quadratic program; the policy evaluates a network, because its optimisation was done in training
</label>
<label style="display: block;">
  <input type="radio" name="lb-prob-q3" value="c"> The MPC evaluates a network; the policy solves a quadratic program
</label>
<label style="display: block;">
  <input type="radio" name="lb-prob-q3" value="d"> The policy keeps learning on the robot at every step
</label>

<br>

<button
  type="button"
  onclick="checkMCQ(
    'lb-prob-q3',
    'b',
    'Correct! MPC optimises a sequence of inputs for the current state, at every step. Reinforcement learning optimises once, offline, a function valid for every observation, so only its evaluation remains at run time.',
    'Incorrect. Compare when each controller optimises: online at every step, or once before deployment.'
  )">
  Check answer
</button>

<p id="lb-prob-q3-feedback"></p>

---

##### Question 4: The friction cone

The MPC of 8.3 imposes the friction cone as a constraint. How is it taken into account by a policy trained in simulation?

<label style="display: block;">
  <input type="radio" name="lb-prob-q4" value="a"> The network has a special output layer that projects the forces into the cone
</label>
<label style="display: block;">
  <input type="radio" name="lb-prob-q4" value="b"> It is not, so the trained policy slips on every step
</label>
<label style="display: block;">
  <input type="radio" name="lb-prob-q4" value="c"> The simulator makes a foot slip when it pushes outside the cone, and the policy learns to avoid it because slipping lowers its return
</label>
<label style="display: block;">
  <input type="radio" name="lb-prob-q4" value="d"> The friction cone is part of the observation
</label>

<br>

<button
  type="button"
  onclick="checkMCQ(
    'lb-prob-q4',
    'c',
    'Correct! The constraint is enforced by the physics of the simulator, and learned only through its consequences. Nothing guarantees that the trained policy respects it in a state it did not meet in training.',
    'Incorrect. The policy outputs joint targets, not contact forces. Think about what happens in the simulator when a foot pushes too tangentially.'
  )">
  Check answer
</button>

<p id="lb-prob-q4-feedback"></p>

---

##### Question 5: The joint controller

In Figure 1, why is the policy followed by a joint PD controller rather than sending torques to the motors directly?

<label style="display: block;">
  <input type="radio" name="lb-prob-q5" value="a"> Because a network cannot output torques
</label>
<label style="display: block;">
  <input type="radio" name="lb-prob-q5" value="b"> Because the PD loop runs much faster than the policy, and stabilises each joint between two decisions of the policy
</label>
<label style="display: block;">
  <input type="radio" name="lb-prob-q5" value="c"> Because the PD controller plans the footsteps
</label>
<label style="display: block;">
  <input type="radio" name="lb-prob-q5" value="d"> Because the reward cannot be computed from torques
</label>

<br>

<button
  type="button"
  onclick="checkMCQ(
    'lb-prob-q5',
    'b',
    'Correct! Between two actions of the policy, 20 ms at 50 Hz, the joint PD loop runs many times on the encoders. The policy then commands a compliant joint around a target, which is easier to learn and to transfer than a raw torque.',
    'Incorrect. Compare the rates of the two blocks in Figure 1.'
  )">
  Check answer
</button>

<p id="lb-prob-q5-feedback"></p>

---

##### Question 6 (True/False): The commanded velocity

A policy trained always with $\mathbf{v}^{cmd} = 1$ m/s forward, and without $\mathbf{v}^{cmd}$ in its observation, can be steered at 0.5 m/s on the robot.

<label style="display: block;">
  <input type="radio" name="lb-prob-q6" value="true"> True
</label>
<label style="display: block;">
  <input type="radio" name="lb-prob-q6" value="false"> False
</label>

<br>

<button
  type="button"
  onclick="checkTrueFalse(
    'lb-prob-q6',
    'false',
    'Correct! The policy cannot follow a command that it does not observe. To be steerable, the command must be part of the observation, and it must be sampled over its range during training.',
    'Incorrect. The policy only knows what it observes. A command that is not in the observation cannot change the action.'
  )">
  Check answer
</button>

<p id="lb-prob-q6-feedback"></p>

</div>
</details>

---

[Back to Top](#top)

## Training a policy

### Learning from trial and error

Training alternates two phases (Figure 2). In the **collection** phase, many copies of the robot run the current policy in simulation, and every transition $(\mathbf{s}\_t, \mathbf{a}\_t, r\_t)$ is stored. In the **update** phase, the stored transitions are used to change $\theta$ so that the actions which led to a high return become more likely. The data are then discarded, and a new collection starts with the updated policy.

<figure style="margin: 1.5rem auto; text-align: center;">
<svg viewBox="0 0 880 300" width="100%" style="max-width: 840px; height: auto;" role="img" font-family="Arial, Helvetica, sans-serif"
     aria-label="Training loop. On the left, a stack of simulated robots runs the current policy and produces transitions of observation, action and reward. These go to a batch of experience, then to an update block where an actor network and a critic network are trained with PPO. The updated policy weights go back to the simulated robots. A note says that a fallen robot is reset to a random initial condition.">
  <defs>
    <marker id="lb-ar2" markerWidth="9" markerHeight="9" refX="8" refY="3" orient="auto">
      <path d="M0,0 L0,6 L8,3 z" fill="#4b5563"/>
    </marker>
  </defs>
  <rect x="48" y="58" width="200" height="120" rx="8" fill="#e5e7eb" stroke="#9ca3af"/>
  <rect x="40" y="66" width="200" height="120" rx="8" fill="#e5e7eb" stroke="#9ca3af"/>
  <rect x="32" y="74" width="200" height="120" rx="8" fill="#f3f4f6" stroke="#9ca3af"/>
  <text x="132" y="104" font-size="14" fill="#1f2937" text-anchor="middle" font-weight="bold">Simulation</text>
  <text x="132" y="126" font-size="12" fill="#1f2937" text-anchor="middle">thousands of robots</text>
  <text x="132" y="144" font-size="12" fill="#1f2937" text-anchor="middle">run the current policy π</text>
  <text x="132" y="172" font-size="11" fill="#6b7280" text-anchor="middle">fall → reset to a random state</text>
  <path d="M250,126 L326,126" stroke="#4b5563" fill="none" marker-end="url(#lb-ar2)"/>
  <text x="288" y="116" font-size="12" fill="#1f2937" text-anchor="middle">(s, a, r)</text>
  <rect x="330" y="96" width="170" height="60" rx="8" fill="#fef3c7" stroke="#e5b94c"/>
  <text x="415" y="122" font-size="13" fill="#7c4a03" text-anchor="middle">Batch of experience</text>
  <text x="415" y="141" font-size="11" fill="#7c4a03" text-anchor="middle">discarded after the update</text>
  <path d="M500,126 L576,126" stroke="#4b5563" fill="none" marker-end="url(#lb-ar2)"/>
  <rect x="580" y="60" width="270" height="132" rx="8" fill="#dbeafe" stroke="#93b8e8"/>
  <text x="715" y="84" font-size="14" fill="#1e3a8a" text-anchor="middle" font-weight="bold">Update (PPO)</text>
  <rect x="598" y="98" width="112" height="76" rx="6" fill="#2563eb"/>
  <text x="654" y="124" font-size="13" fill="#ffffff" text-anchor="middle">Actor</text>
  <text x="654" y="144" font-size="12" fill="#dbeafe" text-anchor="middle">policy π</text>
  <text x="654" y="160" font-size="11" fill="#dbeafe" text-anchor="middle">used on the robot</text>
  <rect x="722" y="98" width="112" height="76" rx="6" fill="#ffffff" stroke="#2563eb"/>
  <text x="778" y="124" font-size="13" fill="#1e3a8a" text-anchor="middle">Critic</text>
  <text x="778" y="144" font-size="12" fill="#1e3a8a" text-anchor="middle">value V</text>
  <text x="778" y="160" font-size="11" fill="#1e3a8a" text-anchor="middle">training only</text>
  <path d="M715,192 L715,262 L132,262 L132,198" stroke="#2563eb" stroke-width="1.6" fill="none" marker-end="url(#lb-ar2)"/>
  <text x="424" y="254" font-size="12" fill="#1e3a8a" text-anchor="middle">new weights θ</text>
</svg>
  <figcaption style="max-width: 850px; margin: 0.5rem auto; font-size: 0.9rem; color: #4b5563;">
    <strong>Figure 2: The training loop.</strong>
    The simulated robots collect experience with the current policy, the experience updates two networks, and the updated policy collects new experience. Only the actor is deployed on the robot.
  </figcaption>
</figure>

During training, the policy is **stochastic**. The network outputs the mean of a Gaussian distribution over actions, and an action is sampled around it with a standard deviation $\sigma$, also learned. This noise is the **exploration**: without it, the policy would never try an action it does not already prefer, and could not discover a better gait. As training converges, $\sigma$ decreases, and on the robot only the mean action is used.

An episode ends when the robot falls, detected for example by the body touching the ground, or after a time limit. The robot is then reset to a random initial condition. Early in training, almost every episode ends with a fall within a second. A real robot could not survive this phase, which is one reason why training is done in simulation.

### Which actions to reinforce

The update follows the **policy gradient**, the gradient of the objective $J(\theta)$ of section 2:

$$
\nabla\_\theta J(\theta) \;=\; \mathbb{E}\left[\, \nabla\_\theta \log \pi\_\theta(\mathbf{a}\_t \mid \mathbf{s}\_t)\; \hat{A}\_t \right],
\qquad
\hat{A}\_t \;=\; \sum\_{k \ge 0} \gamma^k r\_{t+k} \;-\; V\_\phi(\mathbf{s}\_t) .
$$

The **advantage** $\hat{A}\_t$ measures how much better the action $\mathbf{a}\_t$ did than the policy does on average from $\mathbf{s}\_t$. The gradient makes the actions with a positive advantage more likely, and those with a negative advantage less likely. No model of the robot appears in the formula: the dynamics enter only through the samples.

The average $V\_\phi(\mathbf{s})$ is predicted by a second network, the **critic**, trained to regress the return observed from each $\mathbf{s}$. The policy is then called the **actor**. Without the critic, the return itself would weight each action. But the return varies from one episode to the next for reasons that have nothing to do with the action, such as the random actions taken later, and the gradient estimated from a batch would be too noisy to learn from. Subtracting $V\_\phi$ removes this common part. The critic is used only in training, which section 6 will exploit.

### Proximal policy optimisation

The gradient is valid only near the policy that collected the data. A step that is too large changes the policy so much that the data no longer describe it, and the performance can collapse after one update. **Proximal policy optimisation** (PPO) limits the change. With the probability ratio $\rho\_t(\theta) = \pi\_\theta(\mathbf{a}\_t \mid \mathbf{s}\_t) / \pi\_{\theta\_{old}}(\mathbf{a}\_t \mid \mathbf{s}\_t)$ between the new and the old policy, it maximises

$$
L(\theta) \;=\; \mathbb{E}\left[\, \min\!\left( \rho\_t \hat{A}\_t ,\; \operatorname{clip}(\rho\_t,\, 1-\epsilon,\, 1+\epsilon)\, \hat{A}\_t \right) \right],
$$

with $\epsilon$ typically 0.2. Once the probability of an action has changed by more than $\epsilon$ in the direction that its advantage favours, the objective stops increasing, and the update has no reason to go further. The same batch can then be used for several gradient steps without risk.

PPO remains **on-policy**: its data must come from the current policy, or from one very close to it, and are discarded after each update. It is the algorithm of most locomotion work, because it is simple, tolerant to its hyperparameters, and well suited to parallel simulation. **Off-policy** algorithms, such as soft actor-critic, store and reuse old data. They need fewer samples, which matters when the samples come from a real robot, but they are less stable and harder to parallelise.

### Massively parallel simulation

Since an on-policy algorithm needs fresh data at every update, the training time is set by the number of transitions that can be collected per second. A real robot running a policy at 50 Hz collects 50 transitions per second, and it must be reset by hand after each fall. A simulator running on a graphics processor steps thousands of robots at once, much faster than real time.

Here is a video of ANYmal trained this way, with thousands of simulated robots on a single graphics processor:

<div style="text-align: center;">
  <iframe
    width="700"
    height="394"
    src="https://www.youtube.com/embed/8sO7VS3q8d0"
    title="Learning to Walk in Minutes Using Massively Parallel Deep RL"
    frameborder="0"
    allowfullscreen>
  </iframe>
</div>

*Source: "Learning to Walk in Minutes Using Massively Parallel Deep RL," project video, Robotic Systems Lab, ETH Zurich, and NVIDIA, based on Rudin et al., Conference on Robot Learning, 2021 ([youtube.com/watch?v=8sO7VS3q8d0](https://www.youtube.com/watch?v=8sO7VS3q8d0)).*

A policy for flat terrain is trained in under four minutes, and a policy for uneven terrain in about twenty minutes. Parallel simulation turned the training of a locomotion policy from days into minutes, and made it possible to iterate on the reward and the training set-up as quickly as on the gains of a model-based controller.

### Curricula

If the task is too hard from the start, for example high steps from the first episode, almost every episode ends with a fall at once. All the actions then obtain about the same return, the advantages are close to zero, and the policy receives no signal. A **curriculum** starts with an easy version of the task and makes it harder as the policy improves. A common rule moves each simulated robot to harder terrain when it walks far enough, and back to easier terrain when it fails. The same idea applies to the commanded velocities, whose range is widened during training. The curriculum makes the policy face, at every stage, the tasks that it can almost solve, which are the ones that it learns from.

<details class="exercise-accordion" markdown="1">

<summary>
  <span>Quiz 2 : Training a policy</span>
</summary>

<div class="exercise-accordion-content" markdown="1">

##### Question 1: The advantage

From the observation $\mathbf{s}\_t$, the critic predicts $V\_\phi(\mathbf{s}\_t) = 12$. After the action $\mathbf{a}\_t$, the discounted return obtained is 14. What does the policy gradient do with this action?

<label style="display: block;">
  <input type="radio" name="lb-train-q1" value="a"> Makes it more likely, because its advantage is +2
</label>
<label style="display: block;">
  <input type="radio" name="lb-train-q1" value="b"> Makes it less likely, because its advantage is −2
</label>
<label style="display: block;">
  <input type="radio" name="lb-train-q1" value="c"> Makes it more likely, in proportion to its return of 14
</label>
<label style="display: block;">
  <input type="radio" name="lb-train-q1" value="d"> Nothing, because the return is positive
</label>

<br>

<button
  type="button"
  onclick="checkMCQ(
    'lb-train-q1',
    'a',
    'Correct! The advantage is 14 − 12 = +2: the action did better than the policy does on average from this observation, so its probability increases. A return of 10 from the same observation would have made it less likely, although the return is positive.',
    'Incorrect. The gradient is weighted by the advantage, the return minus the value predicted by the critic, not by the return itself.'
  )">
  Check answer
</button>

<p id="lb-train-q1-feedback"></p>

---

##### Question 2: The critic

Why is a critic trained alongside the policy?

<label style="display: block;">
  <input type="radio" name="lb-train-q2" value="a"> It replaces the simulator during training
</label>
<label style="display: block;">
  <input type="radio" name="lb-train-q2" value="b"> It computes the reward
</label>
<label style="display: block;">
  <input type="radio" name="lb-train-q2" value="c"> It predicts the average return from each observation, which removes most of the noise from the gradient
</label>
<label style="display: block;">
  <input type="radio" name="lb-train-q2" value="d"> It runs on the robot to correct the actions of the policy
</label>

<br>

<button
  type="button"
  onclick="checkMCQ(
    'lb-train-q2',
    'c',
    'Correct! The return varies for reasons unrelated to the action. Subtracting the prediction of the critic keeps only how much better or worse the action did, and the gradient estimated from a batch becomes usable. The critic is not deployed.',
    'Incorrect. The reward is designed, and the simulator is not replaced. Look at where the critic appears in the advantage.'
  )">
  Check answer
</button>

<p id="lb-train-q2-feedback"></p>

---

##### Question 3: The clip

In a PPO update with $\epsilon = 0.2$, an action with a positive advantage has already become 1.5 times more likely than under the old policy. What does the objective $L(\theta)$ do for this action?

<label style="display: block;">
  <input type="radio" name="lb-train-q3" value="a"> It keeps increasing its probability, in proportion to the advantage
</label>
<label style="display: block;">
  <input type="radio" name="lb-train-q3" value="b"> It gives no further gain, so the update stops pushing its probability up
</label>
<label style="display: block;">
  <input type="radio" name="lb-train-q3" value="c"> It reverses the sign of the advantage
</label>
<label style="display: block;">
  <input type="radio" name="lb-train-q3" value="d"> It resets the policy to the old one
</label>

<br>

<button
  type="button"
  onclick="checkMCQ(
    'lb-train-q3',
    'b',
    'Correct! The ratio 1.5 is above 1 + ε = 1.2, so the minimum selects the clipped term 1.2 Â, which no longer depends on θ. The gradient for this action is zero, and the policy cannot drift far from the one that collected the data.',
    'Incorrect. Compare the ratio 1.5 with 1 + ε, and look at which of the two terms the minimum selects.'
  )">
  Check answer
</button>

<p id="lb-train-q3-feedback"></p>

---

##### Question 4: Experience per update

4096 simulated robots each run 24 steps of a policy at 50 Hz before every update. How much robot experience does one update use?

<label style="display: block;">
  <input type="radio" name="lb-train-q4" value="a"> 0.5 s
</label>
<label style="display: block;">
  <input type="radio" name="lb-train-q4" value="b"> About 80 s
</label>
<label style="display: block;">
  <input type="radio" name="lb-train-q4" value="c"> About 33 min
</label>
<label style="display: block;">
  <input type="radio" name="lb-train-q4" value="d"> About 27 h
</label>

<br>

<button
  type="button"
  onclick="checkMCQ(
    'lb-train-q4',
    'c',
    'Correct! 4096 × 24 = 98 304 transitions of 0.02 s each, or about 1966 s, 33 min. A single real robot would need over half an hour of walking, with resets after every fall, for one update, and training takes hundreds to thousands of updates.',
    'Incorrect. Count the transitions, 4096 × 24, and multiply by the duration of one step at 50 Hz.'
  )">
  Check answer
</button>

<p id="lb-train-q4-feedback"></p>

---

##### Question 5: Why a curriculum

A policy is trained from the start on stairs with 20 cm steps, and does not improve. Which explanation is the most likely?

<label style="display: block;">
  <input type="radio" name="lb-train-q5" value="a"> The network is too small to represent stair climbing
</label>
<label style="display: block;">
  <input type="radio" name="lb-train-q5" value="b"> Almost every episode ends with an immediate fall, so all actions obtain about the same return and the advantages carry no signal
</label>
<label style="display: block;">
  <input type="radio" name="lb-train-q5" value="c"> The simulator cannot simulate stairs
</label>
<label style="display: block;">
  <input type="radio" name="lb-train-q5" value="d"> The discount factor is too small
</label>

<br>

<button
  type="button"
  onclick="checkMCQ(
    'lb-train-q5',
    'b',
    'Correct! Learning needs differences in return between actions. A curriculum starting on flat ground and raising the steps as the policy succeeds keeps the task at the edge of what the policy can do.',
    'Incorrect. Think about what the advantages look like when every episode fails in the same way.'
  )">
  Check answer
</button>

<p id="lb-train-q5-feedback"></p>

---

##### Question 6 (True/False): Reusing old data

PPO can be trained on transitions collected by the policy of 100 updates earlier.

<label style="display: block;">
  <input type="radio" name="lb-train-q6" value="true"> True
</label>
<label style="display: block;">
  <input type="radio" name="lb-train-q6" value="false"> False
</label>

<br>

<button
  type="button"
  onclick="checkTrueFalse(
    'lb-train-q6',
    'false',
    'Correct! PPO is on-policy. Its gradient is valid only near the policy that collected the data, and the clip assumes a ratio close to 1. Old data are discarded, which is why fast parallel simulation matters so much.',
    'Incorrect. The gradient and the clip both assume that the data come from a policy close to the current one.'
  )">
  Check answer
</button>

<p id="lb-train-q6-feedback"></p>

</div>
</details>

---

[Back to Top](#top)

## Designing the reward

The training of section 3 finds the policy that maximises the return, and nothing else. The reward is therefore the specification of the controller: every behaviour that it does not reward or penalise is left to chance, and every flaw in it is exploited. Designing it is the main engineering task of learning-based control, as choosing the costs and constraints was for the MPC of 8.3.

### The terms of a locomotion reward

A locomotion reward is a weighted sum of terms, $r\_t = \sum\_i w\_i\, r\_i(\mathbf{s}\_t, \mathbf{a}\_t)$, computed by the simulator, which knows the full state. The terms fall into three groups:

| Group | Term | Typical form |
|---|---|---|
| **Task:** what the robot must do | Tracking of the commanded horizontal velocity $\mathbf{v}^{cmd}$ | $\exp\left(-\lVert \mathbf{v} - \mathbf{v}^{cmd} \rVert^2 / \sigma\_v\right)$ |
| | Tracking of the commanded yaw rate $\omega^{cmd}$ | $\exp\left(-(\omega - \omega^{cmd})^2 / \sigma\_\omega\right)$ |
| **Regularisation:** how it must not do it | Vertical velocity $v\_z$, roll and pitch rates $\boldsymbol{\omega}\_{rp}$ of the body | $-v\_z^2$, $\;-\lVert \boldsymbol{\omega}\_{rp} \rVert^2$ |
| | Joint torques, mechanical power | $-\lVert \boldsymbol{\tau} \rVert^2$, $\;-\lvert \boldsymbol{\tau}^\top \dot{\mathbf{q}} \rvert$ |
| | Change of action $\Delta\mathbf{a}$ between two steps | $-\lVert \Delta\mathbf{a} \rVert^2$ |
| | Contacts other than the feet, such as knees and body | $-$ number of such contacts |
| **Style:** what the gait should look like | Time in the air of each foot, rewarded at touchdown | $+\sum\_{i} (t\_{air,i} - t\_0)$ |

The task terms are bounded, between 0 and 1, so that a large tracking error does not dominate the sum. They are also **dense**: the reward increases continuously as the velocity approaches the command, which tells the policy at every step in which direction to improve. A sparse reward, given only when the robot reaches a goal, would almost never be received in early training, and the policy would have nothing to learn from.

The regularisation terms are not needed to walk in simulation, but they are needed to walk on the robot. Without them, the policy is free to use large torques and actions that oscillate at every step, which the simulator accepts and the motors do not. The style terms shape the gait. Without a reward on the time in the air, a policy often learns to shuffle its feet along the ground, a gait that works well in simulation and poorly on real ground.

The reward is computed only in training, from the state of the simulator. It can therefore use quantities that the policy does not observe, such as the true velocity of the body or the contacts of the knees.

This table is one common choice, not a standard, and published rewards differ widely (see [References](#references)). A reward for walking on rough terrain uses nine terms, including collisions and the time in the air. A policy that outputs the parameters of a CPG needs no term on the time in the air, because the oscillators already impose the rhythm of the legs. A reward for high-speed running penalises the height and the lateral drift of the body, and adds an explicit penalty at a fall. A reward based on energy keeps only three terms: speed tracking, mechanical power and a bonus for each step survived. Each set of terms is tuned to its robot, its action space and its task.

### The same activity as tuning a cost

Each term of the reward has a counterpart in the cost of the MPC of 8.3, and the weights $w\_i$ decide, as there, which trade-off is made. The reward can also express what a convex cost cannot. The time in the air, the number of collisions or the end of an episode are not smooth functions of the decision variables, and an MPC solver could not handle them. Reinforcement learning needs no gradient of the reward, only its value on the samples, so any computable quantity can be a term.

The freedom works both ways. A small set of terms can produce a rich behaviour: with a reward made mainly of velocity tracking and an energy penalty, quadrupeds trained in simulation walk at low speed, trot at intermediate speed and switch to a bounding gait at high speed, without any gait being specified. Horses change gait with speed in the same order, and the energy they spend at each speed is close to the minimum over their gaits. The optimisation reaches a similar choice without being told:

<div style="text-align: center;">
  <iframe
    width="700"
    height="394"
    src="https://www.youtube.com/embed/OQN5W2IAb9k"
    title="Minimizing Energy Consumption Leads to the Emergence of Gaits in Legged Robots"
    frameborder="0"
    allowfullscreen>
  </iframe>
</div>

*Source: "Minimizing Energy Consumption Leads to the Emergence of Gaits in Legged Robots," project video, Carnegie Mellon University and UC Berkeley, based on Fu et al., Conference on Robot Learning, 2021 ([youtube.com/watch?v=OQN5W2IAb9k](https://www.youtube.com/watch?v=OQN5W2IAb9k)).*

### Reward hacking

The optimiser maximises the reward as written, not as intended. A behaviour that obtains a high return without solving the task is called **reward hacking**, and it is the usual failure of a new reward. Three forms are frequent in locomotion:

- **An incomplete task.** A reward for forward velocity alone can be maximised by throwing the body forward and falling, or by dragging the body on the knees.
- **An advantage to dying.** When the episode ends at a fall, the robot stops receiving rewards. If the rewards are mostly negative, ending the episode early increases the return, and the policy learns to fall on purpose. A constant reward for each step survived, or rewards kept positive, removes the incentive.
- **Exploiting the simulator.** The policy can find behaviours that only the simulator allows, such as feet that vibrate at high frequency to slide forward, or contacts that penetrate the ground. These behaviours give a high return in training and fail on the robot. They are the first symptom of the reality gap of section 6.

A reward is therefore designed iteratively: train, watch the behaviour, identify what was exploited, and add or reweight a term. Exercise 1 follows this process on paper.

<details class="exercise-accordion" markdown="1">

<summary>
  <span>Exercise 1 (pen &amp; paper) : Designing the reward of a quadruped</span>
</summary>

<div class="exercise-accordion-content" markdown="1">

A quadruped must walk forward at a commanded speed $v^{cmd} = 1$ m/s on flat ground. Its policy runs at 50 Hz with $\gamma = 0.99$. Episodes last at most 1000 steps, and end earlier if the body touches the ground. A first reward is

$$
r\_t = \exp\!\left(-\frac{(v\_x - v^{cmd})^2}{0.25}\right) \;-\; c\, \lVert \boldsymbol{\tau} \rVert^2 ,
$$

where $v\_x$ is the forward velocity of the body in m/s and $\boldsymbol{\tau}$ the vector of the joint torques in N·m.

#### Part A: The weight of the torque penalty

Consider two steady behaviours. In behaviour S, the robot stands still: $v\_x = 0$ and $\lVert \boldsymbol{\tau} \rVert^2 = 100$. In behaviour W, it walks: $v\_x = 0.9$ m/s and $\lVert \boldsymbol{\tau} \rVert^2 = 400$.

##### Question A1: Which behaviour is preferred?

Compute the reward per step of S and of W for $c = 10^{-4}$ and for $c = 5 \times 10^{-3}$. Which behaviour does the training favour in each case?

<details class="exercise-hint">
  <summary><strong>Solution</strong></summary>

  <div markdown="1">

The tracking terms are $e^{-4} \approx 0.018$ for S and $e^{-0.04} \approx 0.961$ for W.

| | S | W | Preferred |
|---|---|---|---|
| $c = 10^{-4}$ | $0.018 - 0.010 = 0.008$ | $0.961 - 0.040 = 0.921$ | W |
| $c = 5 \times 10^{-3}$ | $0.018 - 0.500 = -0.482$ | $0.961 - 2.000 = -1.039$ | S |

With the large weight, standing still pays better than walking, and the policy learns not to move. Only the weight has changed, as in Question 7 of Quiz 3 of 8.3.

  </div>
</details>

##### Question A2: The threshold

Above which value of $c$ does standing still pay better than walking?

<details class="exercise-hint">
  <summary><strong>Solution</strong></summary>

  <div markdown="1">

The two rewards are equal when $0.961 - 400\,c = 0.018 - 100\,c$, that is $c = 0.943 / 300 \approx 3.1 \times 10^{-3}$. Above this value, the policy stands still. The threshold depends on the torques of the two behaviours, so a weight tuned for one robot does not carry over to a heavier one, whose torques are larger.

  </div>
</details>

#### Part B: An advantage to dying

Keep $c = 5 \times 10^{-3}$. A third behaviour F throws the robot to the ground: it obtains $-0.5$ per step during 10 steps, after which the episode ends.

##### Question B1: Falling on purpose

Compare the discounted returns of S, kept for the whole episode, and of F. Use $\sum\_{t=0}^{n-1} \gamma^t = (1-\gamma^n)/(1-\gamma)$. What does the policy learn?

<details class="exercise-hint">
  <summary><strong>Solution</strong></summary>

  <div markdown="1">

For S, over 1000 steps, $\sum \gamma^t = (1 - 0.99^{1000})/0.01 \approx 100$, so $R\_S \approx -0.482 \times 100 = -48.2$. For F, $\sum\_{t<10} \gamma^t = (1 - 0.99^{10})/0.01 \approx 9.56$, so $R\_F \approx -0.5 \times 9.56 = -4.8$.

Falling gives the higher return: every step survived costs reward, and the fall ends the costs. The policy learns to fall on purpose as soon as the episode starts.

  </div>
</details>

##### Question B2: A survival bonus

A constant bonus $b$ is added to the reward at every step before the episode ends. Find the smallest $b$ for which standing still pays better than falling.

<details class="exercise-hint">
  <summary><strong>Solution</strong></summary>

  <div markdown="1">

The bonus is received at every step of both behaviours. $R\_S > R\_F$ if

$$
100\,(b - 0.482) > 9.56\,(b - 0.5)
\quad\Longleftrightarrow\quad
90.44\, b > 43.42
\quad\Longleftrightarrow\quad
b > 0.48 .
$$

The bonus must make the reward per step of surviving positive. A larger bonus does not make the robot walk: it only removes the advantage to dying. Walking requires the weight $c$ of Part A to be lowered as well.

  </div>
</details>

#### Part C: Diagnosing the behaviour

With $c = 10^{-4}$ and $b = 0.5$, the policy is trained again, and its behaviour is watched in simulation.

##### Question C1: Three behaviours

For each of the following behaviours, explain what the reward allows, and propose a term from the table of section 4.1 that corrects it.

1. The robot reaches 1 m/s, but its body rolls and pitches strongly at every step.
2. The robot reaches 1 m/s by sliding its feet along the ground with small steps at high frequency.
3. The robot moves forward on its knees, with its body low.

<details class="exercise-hint">
  <summary><strong>Solution</strong></summary>

  <div markdown="1">

1. Nothing in the reward concerns the orientation of the body, and the rolling does not lower the tracking term. A penalty on the roll and pitch rates, $-\lVert \boldsymbol{\omega}\_{rp} \rVert^2$, or on the tilt of the body, corrects it.
2. Sliding feet need small torques and no flight time. A reward on the time in the air of each foot makes the robot lift its feet, and a penalty on the change of action between steps, $-\lVert \mathbf{a}\_t - \mathbf{a}\_{t-1} \rVert^2$, removes the high-frequency oscillation, which the simulator accepts and the motors would not.
3. The episode ends only when the body touches the ground, and the knees do not. A penalty on the contacts of the knees, or an end of the episode when they touch, corrects it.

Each correction follows from what the reward does not say, not from a model of the robot.

  </div>
</details>

#### Part D: Reward and cost

##### Question D1: What the MPC cost cannot express

Among the terms of the final reward, which could also appear in the cost of the convex MPC of 8.3, and which could not? Explain why.

<details class="exercise-hint">
  <summary><strong>Solution</strong></summary>

  <div markdown="1">

The tracking of the velocity, the motion of the body and the effort can appear in the MPC cost, as quadratic functions of the state of the single rigid body and of the contact forces. The torque penalty becomes a penalty on the forces, since the MPC does not see the joints.

The time in the air, the contacts of the knees, the survival bonus and the change of action at the joints cannot. The first three depend on contact events, which are discontinuous and are fixed in advance by the gait schedule of the convex MPC. The last concerns joint targets, which are not variables of the single-rigid-body model. Reinforcement learning only evaluates the reward on samples and needs no gradient of it, so it accepts any computable term. The price is that it gives no guarantee on the result, only the behaviour observed in training.

  </div>
</details>

</div>
</details>

---

[Back to Top](#top)

## Choosing what the policy outputs

The action is the boundary between what the designer provides and what learning must find. Everything between the policy and the motors is structure given in advance; everything the policy outputs must be learned. The choice changes the difficulty of training, the reward that is needed and the transfer to the robot.

### From joint torques to controller parameters

The possible actions form a spectrum (Figure 3). At one end, the policy outputs the joint torques, and nothing stands between it and the motors. At the other end, it outputs a few parameters of a complete controller, such as the gait of an MPC.

<figure style="margin: 1.5rem auto; text-align: center;">
<svg viewBox="0 0 900 250" width="100%" style="max-width: 860px; height: auto;" role="img" font-family="Arial, Helvetica, sans-serif"
     aria-label="Spectrum of action spaces in five boxes, from left to right: joint torques, with nothing between policy and motors; joint targets, followed by a joint PD loop; foot positions, followed by inverse kinematics or impedance control; CPG parameters, followed by oscillators, inverse kinematics and PD control; gait parameters, followed by an MPC and joint control. An arrow above points right, labelled more structure given by the designer. An arrow below points left, labelled more freedom left to learning.">
  <defs>
    <marker id="lb-ar3" markerWidth="9" markerHeight="9" refX="8" refY="3" orient="auto">
      <path d="M0,0 L0,6 L8,3 z" fill="#1e3a8a"/>
    </marker>
  </defs>
  <path d="M20,28 L872,28" stroke="#1e3a8a" stroke-width="1.6" fill="none" marker-end="url(#lb-ar3)"/>
  <text x="450" y="20" font-size="13" fill="#1e3a8a" text-anchor="middle">more structure given by the designer</text>
  <rect x="14" y="50" width="164" height="140" rx="8" fill="#eff6ff" stroke="#93b8e8"/>
  <rect x="190" y="50" width="164" height="140" rx="8" fill="#dbeafe" stroke="#93b8e8"/>
  <rect x="366" y="50" width="164" height="140" rx="8" fill="#bfdbfe" stroke="#93b8e8"/>
  <rect x="542" y="50" width="164" height="140" rx="8" fill="#93c5fd" stroke="#6b9fd6"/>
  <rect x="718" y="50" width="164" height="140" rx="8" fill="#60a5fa" stroke="#3b82f6"/>
  <g font-size="14" font-weight="bold" fill="#1e3a8a" text-anchor="middle">
    <text x="96" y="78">Joint torques</text>
    <text x="272" y="78">Joint targets</text>
    <text x="448" y="78">Foot positions</text>
    <text x="624" y="78">CPG parameters</text>
    <text x="800" y="78">Gait parameters</text>
  </g>
  <g font-size="11" fill="#4b5563" text-anchor="middle">
    <text x="96" y="104">between policy and motors:</text>
    <text x="272" y="104">between policy and motors:</text>
    <text x="448" y="104">between policy and motors:</text>
    <text x="624" y="104">between policy and motors:</text>
    <text x="800" y="104">between policy and motors:</text>
  </g>
  <g font-size="12.5" fill="#1f2937" text-anchor="middle">
    <text x="96" y="124">nothing</text>
    <text x="272" y="124">joint PD</text>
    <text x="448" y="124">inverse kinematics</text>
    <text x="448" y="140">or impedance control</text>
    <text x="624" y="124">oscillators, foot</text>
    <text x="624" y="140">trajectories, joint PD</text>
    <text x="800" y="124">MPC of 8.3,</text>
    <text x="800" y="140">joint control</text>
  </g>
  <g font-size="11.5" fill="#1e3a8a" text-anchor="middle">
    <text x="96" y="176">12 torques</text>
    <text x="272" y="176">12 angles</text>
    <text x="448" y="176">4 foot positions</text>
    <text x="624" y="176">3 per leg</text>
    <text x="800" y="176">a few per gait</text>
  </g>
  <path d="M880,222 L28,222" stroke="#059669" stroke-width="1.6" fill="none" marker-end="url(#lb-ar3)"/>
  <text x="450" y="242" font-size="13" fill="#059669" text-anchor="middle">more freedom left to learning</text>
</svg>
  <figcaption style="max-width: 850px; margin: 0.5rem auto; font-size: 0.9rem; color: #4b5563;">
    <strong>Figure 3: The spectrum of action spaces for a quadruped.</strong>
    Each box gives what the policy outputs, what stands between the policy and the motors, and the size of the action. From left to right, the designer provides more of the controller and the policy learns less of it.
  </figcaption>
</figure>

Moving to the right reduces what must be learned: fewer outputs, faster training, fewer reward terms and an easier transfer, because the structure is identical in simulation and on the robot. In exchange, the policy can only produce the motions that the structure allows. Moving to the left removes this limit, but every property of the gait, including its rhythm and its balance, must then be found by the optimisation and specified by the reward.

### Joint targets and residuals

**Joint torques** are the most general action, but the policy must then run at the rate of the torque loop, and it must learn the stiffness of every joint. The transfer is also the hardest, because the torque that a motor actually produces differs from the command in ways that the simulator rarely models. This action is uncommon.

**Joint targets** are the usual compromise. The policy outputs an offset around a nominal stance, $\mathbf{q}^d = \mathbf{q}\_0 + k\,\mathbf{a}$, with a scale $k$ that keeps the targets near the stance. A random policy at the start of training then stands roughly in place rather than flailing, which is a good starting point for exploration. The PD loop, closed at a much higher rate, makes each joint a spring around its target, and its gains are part of the design: they set how compliant the robot is, in simulation and on the robot.

A policy that outputs joint targets has no notion of rhythm, and must discover the periodic motion of the legs from the reward alone. Many designs (see [References](#references)) give the rhythm in advance with a **trajectory generator**, a fixed periodic motion of the feet whose parameters, such as frequency and step height, are set by the policy, which also adds a residual correction to its output. This is the idea that the next design pushes further.

### A CPG as the action space

The CPGs of 8.4 produce rhythm by construction, which makes them a natural action space. In the CPG-RL design (see [References](#references)), each leg $i$ has an oscillator with an amplitude $r\_i$, a phase $\theta\_i$ and a direction of stepping $\phi\_i$:

$$
\ddot{r}\_i = a\left(\frac{a}{4}(\mu\_i - r\_i) - \dot{r}\_i\right),
\qquad
\dot{\theta}\_i = \omega\_i ,
\qquad
\dot{\phi}\_i = \psi\_i .
$$

The amplitude converges to $\mu\_i$, the phase advances at the frequency $\omega\_i$, and the direction turns at the rate $\psi\_i$. The policy outputs $\mu\_i$, $\omega\_i$ and $\psi\_i$ for each leg at 100 Hz. The oscillator states are mapped to a foot trajectory, the step length growing with $r\_i$ and the swing and stance following $\theta\_i$, then to joint angles by inverse kinematics, tracked by PD control at 1 kHz.

Unlike the networks of 8.4, the oscillators are **not coupled**. In 8.4, the couplings fixed the phase differences, and therefore the gait. Here, the policy coordinates the legs itself, through the frequencies it sets, and can change the gait at any time. The CPG provides the rhythm and the shape of each step; the policy provides the coordination and the adaptation. Three consequences follow:

- The reward needs no term on the time in the air: every foot is lifted by its oscillator (section 4).
- The states of the oscillators are known exactly, unlike the measurements of the sensors, and are given to the policy as observations. The paper reports coordinated walking with an observation reduced to the states of the oscillators and the foot contacts.
- The paper also reports a transfer to the robot without randomising the simulator, the technique of section 6, which the other designs of this page use.

<div style="text-align: center;">
  <iframe
    width="700"
    height="394"
    src="https://www.youtube.com/embed/xqXHLzLsEV4"
    title="CPG-RL: Learning Central Pattern Generators for Quadruped Locomotion"
    frameborder="0"
    allowfullscreen>
  </iframe>
</div>

*Source: "CPG-RL: Learning Central Pattern Generators for Quadruped Locomotion," project video, BioRobotics Laboratory, EPFL, based on Bellegarda and Ijspeert, IEEE Robotics and Automation Letters, 2022 ([youtube.com/watch?v=xqXHLzLsEV4](https://www.youtube.com/watch?v=xqXHLzLsEV4)).*

The programming exercise of this page builds this design.

### A model-based controller as the action space

At the right end of the spectrum, the policy outputs the parameters of a model-based controller. In one such design (see [References](#references)), a gait policy running at 20 Hz chooses the stepping frequency, the fraction of the cycle spent in swing, and the phase offset of each leg. These define the gait schedule of the convex MPC of 8.3, which runs at 500 Hz and computes the contact forces. The reward is mainly the energy spent, and the robot walks at low speed, trots at intermediate speed and switches to a flying trot at high speed.

The division of work follows what each method does well. The gait schedule is the part that the convex MPC must receive fixed in advance (8.3 § 4.3), and that no model chooses well. The forces are the part that the model computes well, with the friction cone imposed as a constraint. The guarantees of the MPC therefore return at the lower level, and the policy has only a few numbers to learn. In exchange, the robot is limited to what the MPC can produce, and inherits its model errors.

<details class="exercise-accordion" markdown="1">

<summary>
  <span>Quiz 3 : Choosing what the policy outputs</span>
</summary>

<div class="exercise-accordion-content" markdown="1">

##### Question 1: Torques as actions

Why does a policy that outputs joint torques usually need to run much faster than a policy that outputs joint targets?

<label style="display: block;">
  <input type="radio" name="lb-act-q1" value="a"> Because a network that outputs torques is larger
</label>
<label style="display: block;">
  <input type="radio" name="lb-act-q1" value="b"> Because nothing stabilises the joints between two of its actions, so the policy itself must close the fast loop
</label>
<label style="display: block;">
  <input type="radio" name="lb-act-q1" value="c"> Because torques cannot be simulated at low rates
</label>
<label style="display: block;">
  <input type="radio" name="lb-act-q1" value="d"> Because the reward must be computed at every torque update
</label>

<br>

<button
  type="button"
  onclick="checkMCQ(
    'lb-act-q1',
    'b',
    'Correct! With joint targets, the PD loop keeps each joint stable between two decisions of the policy. With torques, there is no such loop, and a torque held for 20 ms on a light leg can move it far from where it should be.',
    'Incorrect. Compare what happens to a joint between two actions of the policy in each case.'
  )">
  Check answer
</button>

<p id="lb-act-q1-feedback"></p>

---

##### Question 2: The offset around a stance

A policy outputs $\mathbf{q}^d = \mathbf{q}\_0 + k\,\mathbf{a}$, where $\mathbf{q}\_0$ is a standing posture and $k$ is small. What does this give at the start of training, when the actions are close to random noise around zero?

<label style="display: block;">
  <input type="radio" name="lb-act-q2" value="a"> The robot stands roughly in its nominal posture, from which exploration can start
</label>
<label style="display: block;">
  <input type="radio" name="lb-act-q2" value="b"> The robot already walks
</label>
<label style="display: block;">
  <input type="radio" name="lb-act-q2" value="c"> The joints are limp, because the PD loop is disabled
</label>
<label style="display: block;">
  <input type="radio" name="lb-act-q2" value="d"> The joints are driven to their limits
</label>

<br>

<button
  type="button"
  onclick="checkMCQ(
    'lb-act-q2',
    'a',
    'Correct! With small actions, the targets stay near the standing posture, and the PD loop holds it. Exploration starts from a robot that stands, not from one that collapses.',
    'Incorrect. Set the action to a small noise around zero and look at the resulting targets.'
  )">
  Check answer
</button>

<p id="lb-act-q2-feedback"></p>

---

##### Question 3: Who coordinates the legs?

In the CPG-RL design, the oscillators of the four legs are not coupled. What sets the phase differences between the legs, and therefore the gait?

<label style="display: block;">
  <input type="radio" name="lb-act-q3" value="a"> The phase biases of the couplings, as in 8.4
</label>
<label style="display: block;">
  <input type="radio" name="lb-act-q3" value="b"> The PD controllers of the joints
</label>
<label style="display: block;">
  <input type="radio" name="lb-act-q3" value="c"> The policy, through the frequency it sets for each leg at every step
</label>
<label style="display: block;">
  <input type="radio" name="lb-act-q3" value="d"> Nothing: the legs move in phase
</label>

<br>

<button
  type="button"
  onclick="checkMCQ(
    'lb-act-q3',
    'c',
    'Correct! A leg whose frequency is raised for a moment advances its phase relative to the others. The policy therefore plays the role of the couplings of 8.4, but it can change the gait at any time, for example after a push.',
    'Incorrect. Without couplings, the only input to each phase is the frequency chosen by the policy.'
  )">
  Check answer
</button>

<p id="lb-act-q3-feedback"></p>

---

##### Question 4: A smaller reward

Why does a CPG-RL policy not need the reward on the time in the air used by policies that output joint targets?

<label style="display: block;">
  <input type="radio" name="lb-act-q4" value="a"> Because its feet never leave the ground
</label>
<label style="display: block;">
  <input type="radio" name="lb-act-q4" value="b"> Because the oscillators lift every foot at every cycle, so the rhythm is not left to the optimisation
</label>
<label style="display: block;">
  <input type="radio" name="lb-act-q4" value="c"> Because it is trained without a reward
</label>
<label style="display: block;">
  <input type="radio" name="lb-act-q4" value="d"> Because it is trained only on flat ground
</label>

<br>

<button
  type="button"
  onclick="checkMCQ(
    'lb-act-q4',
    'b',
    'Correct! A term in the reward is needed only for what the structure does not already guarantee. The CPG guarantees the stepping, so the reward does not have to create it.',
    'Incorrect. Ask which part of the motion the CPG produces by construction.'
  )">
  Check answer
</button>

<p id="lb-act-q4-feedback"></p>

---

##### Question 5: The policy above an MPC

A gait policy sets the gait schedule of the convex MPC of 8.3. Which statement is correct?

<label style="display: block;">
  <input type="radio" name="lb-act-q5" value="a"> The policy must learn to respect the friction cone through the reward
</label>
<label style="display: block;">
  <input type="radio" name="lb-act-q5" value="b"> The MPC is no longer needed once the policy is trained
</label>
<label style="display: block;">
  <input type="radio" name="lb-act-q5" value="c"> The policy outputs the contact forces
</label>
<label style="display: block;">
  <input type="radio" name="lb-act-q5" value="d"> The friction cone is imposed by the MPC, and the policy chooses only what the MPC needs fixed in advance
</label>

<br>

<button
  type="button"
  onclick="checkMCQ(
    'lb-act-q5',
    'd',
    'Correct! The convex MPC needs the gait schedule as an input, and computes the forces under its constraints. The policy learns the part that no model chooses well, and the MPC keeps the part it does well.',
    'Incorrect. Recall which inputs the convex MPC of 8.3 needs fixed in advance, and what it computes itself.'
  )">
  Check answer
</button>

<p id="lb-act-q5-feedback"></p>

---

##### Question 6 (True/False): The cost of structure

A policy that outputs the gait parameters of an MPC can produce every motion that a policy outputting joint targets can produce.

<label style="display: block;">
  <input type="radio" name="lb-act-q6" value="true"> True
</label>
<label style="display: block;">
  <input type="radio" name="lb-act-q6" value="false"> False
</label>

<br>

<button
  type="button"
  onclick="checkTrueFalse(
    'lb-act-q6',
    'false',
    'Correct! The policy acts only through the MPC, so it is limited to the motions that the MPC and its model can produce. Structure makes learning easier and safer, and in exchange it restricts the behaviours that can be found.',
    'Incorrect. Everything the robot does must pass through the MPC, which can only produce what its model allows.'
  )">
  Check answer
</button>

<p id="lb-act-q6-feedback"></p>

</div>
</details>

---

## From simulation to the real robot

### The reality gap

A policy trained in simulation is optimal for the simulator, including its errors. The difference between the simulated robot and the real one is the **reality gap**, and it has identifiable sources:

| Source | What the simulator usually gets wrong |
|---|---|
| Actuators | Delays, friction and elasticity of the gearbox, torque limits that depend on the velocity, the internal controller of the motor |
| Contacts | Friction, compliance of the ground and of the feet, impacts |
| Body | Masses, inertias and position of the centre of mass, payloads |
| Sensing | Noise, bias and latency of the IMU and the encoders, errors of the state estimator |
| Terrain | Everything that the training terrains did not contain |

The typical symptom of the gap is a policy that walks well in simulation and makes the real robot vibrate or stumble. It learned a strategy, often with fast oscillating actions, that the simulated actuators could follow and the real ones cannot, as described in section 4.3. The action space of section 5 also matters: the more structure between the policy and the motors, the less the policy depends on the parts of the simulator that are wrong.

Three families of techniques reduce the gap. The first makes the policy robust to the errors, the second removes the largest error, and the third lets the policy identify the errors while it runs.

### Domain randomisation

Instead of making one simulator exact, **domain randomisation** trains the policy on many simulators. At each episode, the uncertain parameters are drawn from ranges that are believed to contain the real values: the friction of the ground, the masses of the links, a payload, the strength and the delay of the motors, the noise of the sensors, and random pushes on the body. A policy that succeeds over the whole distribution is likely to succeed on the real robot, which is one more sample from it.

The ranges are a design choice, as the reward was. In the works of section 4, the friction of the ground is drawn from intervals such as 0.5 to 1, the mass of each body part is perturbed by up to 20 %, and noise is added to each measurement, for example ±0.01 rad on the joint angles. Ranges that are too narrow miss the real robot. Ranges that are too wide force the policy to handle worlds that do not exist, and it becomes **conservative**: robust, but slower and less efficient everywhere. Randomisation also offers no guarantee outside its ranges.

### Modelling the actuator

When one source dominates the gap, it is better to model it than to randomise over it. On ANYmal, the dominant source was the series-elastic actuators, whose behaviour is hard to derive from first principles. The solution was to measure it (see [References](#references)). An **actuator network** is trained by supervised learning on data recorded on the real robot: from a short history of position errors and joint velocities, it predicts the torque that the actuator produces. The network then replaces the ideal actuator in the simulator, and the policy is trained in this hybrid simulator (Figure 4).

<figure style="margin: 1.5rem auto; text-align: center;">

  <img
    src="{{ '/assets/images/locomotion/anymal_pipeline.png' | relative_url }}"
    alt="Circular four-stage diagram. Stage one, stochastic rigid body modelling from the real robot. Stage two, training an actuator network on real measured data. Stage three, reinforcement learning in simulation producing a policy network. Stage four, deploying the policy on the real system."
    style="width: 100%; max-width: 860px; height: auto;">

  <figcaption style="max-width: 850px; margin: 0.5rem auto; font-size: 0.9rem; color: #4b5563;">
    <strong>Figure 4: Training with a learned actuator model.</strong>
    (1) The rigid-body parameters of the robot are identified for the simulator. (2) An actuator network is trained by supervised learning on data measured on the real actuators. (3) The policy is trained by reinforcement learning in the simulator that combines both. (4) The policy is deployed on the robot without further training.
  </figcaption>

</figure>

With this pipeline, the policy followed velocity commands more precisely and with less energy than the previous controllers of the robot, ran faster than the robot had before, and learned to stand up after a fall.

### Inferring what the policy cannot observe

Randomisation leaves the policy uncertain about the world it is in: the same observation can come from slippery or rough ground, with or without a payload. A policy that could identify the world would act better than one that must be robust to all of them. Section 2 noted that a history of observations and actions contains this information. The difficulty is to learn to extract it, because the reward gives only an indirect signal.

The simulator knows the true parameters. This **privileged information** cannot be given to the policy, which must run on the robot, but it can be used in training. The critic of section 3 is used only in training, so it can receive the privileged information, which improves its estimate of the value and therefore the gradient. Two designs go further and use it to train the policy itself (Figure 5):

- **Teacher and student** (see [References](#references)). A teacher policy is first trained by reinforcement learning with the privileged information in its observation, which makes the problem much easier. A student policy, which receives only a long history of proprioceptive measurements, is then trained by supervised learning to reproduce the actions of the teacher. The student learns to infer from its history what the teacher was told.
- **Rapid motor adaptation** (see [References](#references)). An encoder compresses the privileged parameters of the environment, such as friction, payload and motor strength, into a short vector $\mathbf{z}\_t$, the **extrinsics**, which the base policy receives with its observation. An adaptation module is then trained by supervised learning to estimate $\mathbf{z}\_t$ from the last 0.5 s of states and actions. On the robot, the adaptation module runs at 10 Hz and the base policy at 100 Hz. When the robot steps on slippery ground or receives a payload, the estimate changes within a fraction of a second, and the policy adapts without any further training. This is the controller of the video of the overview.

<figure style="margin: 1.5rem auto; text-align: center;">
<svg viewBox="0 0 900 300" width="100%" style="max-width: 860px; height: auto;" role="img" font-family="Arial, Helvetica, sans-serif"
     aria-label="Two phases. In phase 1, in simulation, the privileged parameters of the environment go to an encoder that produces the extrinsics z, which the base policy receives together with the observation; the base policy is trained by reinforcement learning. In phase 2, an adaptation module receives the history of states and actions and is trained by supervised learning to output an estimate of z that matches the output of the encoder. On the robot, only the adaptation module and the base policy run.">
  <defs>
    <marker id="lb-ar5" markerWidth="9" markerHeight="9" refX="8" refY="3" orient="auto">
      <path d="M0,0 L0,6 L8,3 z" fill="#4b5563"/>
    </marker>
  </defs>
  <text x="880" y="24" font-size="13.5" fill="#1f2937" font-weight="bold" text-anchor="end">Phase 1, in simulation: reinforcement learning</text>
  <rect x="20" y="40" width="190" height="56" rx="8" fill="#fef3c7" stroke="#e5b94c"/>
  <text x="115" y="63" font-size="12.5" fill="#7c4a03" text-anchor="middle">Privileged parameters</text>
  <text x="115" y="81" font-size="11" fill="#7c4a03" text-anchor="middle">friction, payload, motors</text>
  <path d="M210,68 L256,68" stroke="#4b5563" fill="none" marker-end="url(#lb-ar5)"/>
  <rect x="260" y="40" width="130" height="56" rx="8" fill="#ffffff" stroke="#2563eb"/>
  <text x="325" y="73" font-size="13" fill="#1e3a8a" text-anchor="middle">Encoder</text>
  <path d="M390,68 L496,68" stroke="#4b5563" fill="none" marker-end="url(#lb-ar5)"/>
  <text x="443" y="60" font-size="13" fill="#1f2937" text-anchor="middle" font-style="italic">z</text>
  <rect x="500" y="40" width="170" height="56" rx="8" fill="#2563eb"/>
  <text x="585" y="66" font-size="13" fill="#ffffff" text-anchor="middle" font-weight="bold">Base policy</text>
  <text x="585" y="84" font-size="11" fill="#dbeafe" text-anchor="middle">100 Hz</text>
  <path d="M760,68 L674,68" stroke="#4b5563" fill="none" marker-end="url(#lb-ar5)"/>
  <text x="768" y="72" font-size="12" fill="#1f2937">observation s</text>
  <path d="M585,96 L585,124" stroke="#4b5563" fill="none" marker-end="url(#lb-ar5)"/>
  <text x="595" y="116" font-size="12" fill="#1f2937">action a</text>
  <line x1="20" y1="148" x2="880" y2="148" stroke="#d0d7de" stroke-dasharray="4,4"/>
  <text x="880" y="176" font-size="13.5" fill="#1f2937" font-weight="bold" text-anchor="end">Phase 2, in simulation: supervised learning; then on the robot</text>
  <rect x="20" y="196" width="190" height="56" rx="8" fill="#dcfce7" stroke="#86c99a"/>
  <text x="115" y="219" font-size="12.5" fill="#065f46" text-anchor="middle">History of states</text>
  <text x="115" y="237" font-size="11" fill="#065f46" text-anchor="middle">and actions, last 0.5 s</text>
  <path d="M210,224 L256,224" stroke="#4b5563" fill="none" marker-end="url(#lb-ar5)"/>
  <rect x="260" y="196" width="130" height="56" rx="8" fill="#ffffff" stroke="#059669"/>
  <text x="325" y="219" font-size="13" fill="#065f46" text-anchor="middle">Adaptation</text>
  <text x="325" y="237" font-size="11" fill="#065f46" text-anchor="middle">module, 10 Hz</text>
  <path d="M390,224 L496,224" stroke="#4b5563" fill="none" marker-end="url(#lb-ar5)"/>
  <text x="443" y="216" font-size="13" fill="#1f2937" text-anchor="middle" font-style="italic">ẑ</text>
  <rect x="500" y="196" width="170" height="56" rx="8" fill="#2563eb"/>
  <text x="585" y="222" font-size="13" fill="#ffffff" text-anchor="middle" font-weight="bold">Base policy</text>
  <text x="585" y="240" font-size="11" fill="#dbeafe" text-anchor="middle">fixed after phase 1</text>
  <path d="M325,96 C325,140 380,170 325,192" stroke="#b45309" stroke-dasharray="5,4" fill="none" marker-end="url(#lb-ar5)"/>
  <text x="350" y="134" font-size="11.5" fill="#b45309">target for ẑ</text>
  <text x="700" y="222" font-size="12" fill="#1f2937">only these two blocks</text>
  <text x="700" y="240" font-size="12" fill="#1f2937">run on the robot</text>
</svg>
  <figcaption style="max-width: 850px; margin: 0.5rem auto; font-size: 0.9rem; color: #4b5563;">
    <strong>Figure 5: Training with privileged information, in the rapid motor adaptation design.</strong>
    The base policy is trained with the true parameters of the simulated world, compressed into the extrinsics $\mathbf{z}$. The adaptation module then learns to estimate $\mathbf{z}$ from the recent history, which is available on the robot. The teacher–student design follows the same principle, with the whole policy as the student.
  </figcaption>
</figure>

In both designs, the policy deployed on the robot identifies its environment implicitly, from the effect of its own actions. This is an estimator in the sense of 8.3, but learned rather than derived from a model.

### What transfer does not guarantee

These techniques make a transfer likely, not certain. The evidence that a policy works on the robot is experimental: it walked on the terrains and under the disturbances on which it was tested. A situation outside the training distribution, such as a friction below the randomised range or an obstacle shape never generated, can produce any behaviour, and nothing in the policy indicates that it is outside its domain. This is the main limit of learned controllers, and one reason why section 5 combined them with model-based layers.

<details class="exercise-accordion" markdown="1">

<summary>
  <span>Quiz 4 : From simulation to the real robot</span>
</summary>

<div class="exercise-accordion-content" markdown="1">

##### Question 1: A vibrating robot

A policy walks smoothly in simulation, but on the robot the legs vibrate at high frequency and the robot stumbles. What is the most likely cause?

<label style="display: block;">
  <input type="radio" name="lb-s2r-q1" value="a"> The network is too small
</label>
<label style="display: block;">
  <input type="radio" name="lb-s2r-q1" value="b"> The discount factor is too high
</label>
<label style="display: block;">
  <input type="radio" name="lb-s2r-q1" value="c"> The policy learned fast oscillating actions that the ideal simulated actuators could follow and the real ones cannot
</label>
<label style="display: block;">
  <input type="radio" name="lb-s2r-q1" value="d"> The robot is heavier than in simulation
</label>

<br>

<button
  type="button"
  onclick="checkMCQ(
    'lb-s2r-q1',
    'c',
    'Correct! The simulator rewarded a strategy that exploits its idealised actuators. A penalty on the change of action, randomised motor delays and strength, or a learned actuator model all remove the exploit.',
    'Incorrect. A high-frequency symptom points to the part of the simulator that handles fast signals: the actuators.'
  )">
  Check answer
</button>

<p id="lb-s2r-q1-feedback"></p>

---

##### Question 2: Outside the range

The friction of the ground was randomised between 0.5 and 1 during training. The robot is deployed on ice, with a friction of about 0.1. What can be said?

<label style="display: block;">
  <input type="radio" name="lb-s2r-q2" value="a"> The policy will walk, because it is robust to friction
</label>
<label style="display: block;">
  <input type="radio" name="lb-s2r-q2" value="b"> Nothing is guaranteed: the condition is outside the training distribution
</label>
<label style="display: block;">
  <input type="radio" name="lb-s2r-q2" value="c"> The policy will detect that it is outside its domain and stop
</label>
<label style="display: block;">
  <input type="radio" name="lb-s2r-q2" value="d"> The policy will slow down automatically
</label>

<br>

<button
  type="button"
  onclick="checkMCQ(
    'lb-s2r-q2',
    'b',
    'Correct! Randomisation gives robustness only within its ranges. Outside them, the policy may work or fail, and it has no way to signal that it is outside its domain.',
    'Incorrect. The policy has never experienced this friction, and nothing in it detects that it is in an unknown situation.'
  )">
  Check answer
</button>

<p id="lb-s2r-q2-feedback"></p>

---

##### Question 3: Too much randomisation

Why not randomise every parameter over a very wide range?

<label style="display: block;">
  <input type="radio" name="lb-s2r-q3" value="a"> Because the simulator cannot change its parameters
</label>
<label style="display: block;">
  <input type="radio" name="lb-s2r-q3" value="b"> Because the policy must then succeed in worlds that do not exist, and becomes conservative everywhere
</label>
<label style="display: block;">
  <input type="radio" name="lb-s2r-q3" value="c"> Because it removes the need for a reward
</label>
<label style="display: block;">
  <input type="radio" name="lb-s2r-q3" value="d"> Because it makes the policy overfit to one simulator
</label>

<br>

<button
  type="button"
  onclick="checkMCQ(
    'lb-s2r-q3',
    'b',
    'Correct! A single policy cannot be optimal for very different worlds. Wider ranges buy robustness with performance, which is why designs that infer the world, such as rapid motor adaptation, were developed.',
    'Incorrect. Think about what the policy must do to succeed in all the sampled worlds at once.'
  )">
  Check answer
</button>

<p id="lb-s2r-q3-feedback"></p>

---

##### Question 4: The actuator network

Why was the actuator of ANYmal modelled with a network trained on real data, rather than handled by randomisation alone?

<label style="display: block;">
  <input type="radio" name="lb-s2r-q4" value="a"> Because it was the dominant source of the reality gap, and its behaviour could be measured directly on the robot
</label>
<label style="display: block;">
  <input type="radio" name="lb-s2r-q4" value="b"> Because a network runs faster than an analytical model
</label>
<label style="display: block;">
  <input type="radio" name="lb-s2r-q4" value="c"> Because the policy is deployed on the actuator
</label>
<label style="display: block;">
  <input type="radio" name="lb-s2r-q4" value="d"> Because randomisation cannot be applied to actuators
</label>

<br>

<button
  type="button"
  onclick="checkMCQ(
    'lb-s2r-q4',
    'a',
    'Correct! Randomising around a wrong model leaves the policy uncertain about the most important part of the robot. Measuring it removes the largest error, and randomisation can then handle the smaller ones.',
    'Incorrect. Ask which source of error was largest, and whether it could be measured.'
  )">
  Check answer
</button>

<p id="lb-s2r-q4-feedback"></p>

---

##### Question 5: Privileged information

Which network may receive the true friction of the simulated ground as an input?

<label style="display: block;">
  <input type="radio" name="lb-s2r-q5" value="a"> The policy deployed on the robot
</label>
<label style="display: block;">
  <input type="radio" name="lb-s2r-q5" value="b"> The adaptation module of rapid motor adaptation
</label>
<label style="display: block;">
  <input type="radio" name="lb-s2r-q5" value="c"> The student policy
</label>
<label style="display: block;">
  <input type="radio" name="lb-s2r-q5" value="d"> The critic, or a teacher policy, which are used only in training
</label>

<br>

<button
  type="button"
  onclick="checkMCQ(
    'lb-s2r-q5',
    'd',
    'Correct! Privileged information is available only in simulation, so only the networks that are not deployed can receive it. The networks that run on the robot must infer it from the history.',
    'Incorrect. Ask which networks run on the robot, where the true friction is unknown.'
  )">
  Check answer
</button>

<p id="lb-s2r-q5-feedback"></p>

---

##### Question 6 (True/False): Adaptation

A policy trained with rapid motor adaptation updates its weights on the robot when it steps onto slippery ground.

<label style="display: block;">
  <input type="radio" name="lb-s2r-q6" value="true"> True
</label>
<label style="display: block;">
  <input type="radio" name="lb-s2r-q6" value="false"> False
</label>

<br>

<button
  type="button"
  onclick="checkTrueFalse(
    'lb-s2r-q6',
    'false',
    'Correct! No weight changes on the robot. The adaptation module changes its estimate of the extrinsics from the recent history, and the fixed base policy responds to this new input.',
    'Incorrect. Both networks are fixed after training. Look at what changes when the ground changes.'
  )">
  Check answer
</button>

<p id="lb-s2r-q6-feedback"></p>

</div>
</details>

---

## Perception and terrain

The policies of the previous sections observe only the robot itself: joint angles and velocities, the IMU and the foot contacts. This section adds the terrain ahead, measured by cameras or lidar, the exteroception of 8.3 Figure 1.

### Blind locomotion and its limit

A policy that uses proprioception only is called **blind**. It is not unaware of the terrain: from the history of its observations, it infers slopes, soft ground and slippery patches, as the adaptation of section 6 infers friction. Blind policies trained on varied terrains walk on rubble, mud, snow and vegetation, where cameras are unreliable.

Their limit is that they learn about the terrain only through contact. A step is detected when a foot hits its edge, and the policy can only react: lift the leg higher and try again. This works for low steps at moderate speed. It fails for a step higher than the swing height, a gap, or stepping stones, where the foot must be placed correctly before any contact (Figure 6). The robot must then slow down to feel its way, which is the price of blindness.

<figure style="margin: 1.5rem auto; text-align: center;">
<svg viewBox="0 0 900 250" width="100%" style="max-width: 860px; height: auto;" role="img" font-family="Arial, Helvetica, sans-serif"
     aria-label="Two side views of a quadruped approaching a step. On the left, the blind robot's front foot hits the riser of the step, marked as an unexpected contact. On the right, the perceptive robot receives height samples of the terrain ahead, drawn as dots on the ground and the step, and lifts its front foot above the step before reaching it.">
  <g stroke="#4b5563" stroke-width="2" fill="none">
    <path d="M20,190 L250,190 L250,140 L420,140"/>
    <path d="M470,190 L700,190 L700,140 L880,140"/>
  </g>
  <g fill="#e5e7eb" stroke="none">
    <path d="M20,190 L250,190 L250,140 L420,140 L420,215 L20,215 Z"/>
    <path d="M470,190 L700,190 L700,140 L880,140 L880,215 L470,215 Z"/>
  </g>
  <rect x="100" y="104" width="130" height="24" rx="6" fill="#2563eb"/>
  <g stroke="#1f2937" stroke-width="3" fill="none" stroke-linecap="round">
    <path d="M120,128 L110,160 L118,190"/>
    <path d="M150,128 L142,160 L150,190"/>
    <path d="M190,128 L205,158 L230,176"/>
    <path d="M215,128 L235,160 L249,176"/>
  </g>
  <circle cx="249" cy="176" r="9" fill="none" stroke="#dc2626" stroke-width="2.5"/>
  <text x="262" y="200" font-size="12" fill="#dc2626">unexpected contact</text>
  <text x="225" y="40" font-size="14" fill="#1f2937" text-anchor="middle" font-weight="bold">Blind: the step is felt at contact</text>
  <text x="225" y="60" font-size="12" fill="#4b5563" text-anchor="middle">the policy can only react after the impact</text>
  <rect x="550" y="104" width="130" height="24" rx="6" fill="#2563eb"/>
  <g stroke="#1f2937" stroke-width="3" fill="none" stroke-linecap="round">
    <path d="M570,128 L560,160 L568,190"/>
    <path d="M600,128 L592,160 L600,190"/>
    <path d="M640,128 L662,140 L690,128"/>
    <path d="M665,128 L680,160 L688,190"/>
  </g>
  <g fill="#059669">
    <circle cx="610" cy="186" r="3.5"/><circle cx="630" cy="186" r="3.5"/><circle cx="650" cy="186" r="3.5"/><circle cx="670" cy="186" r="3.5"/><circle cx="690" cy="186" r="3.5"/>
    <circle cx="710" cy="136" r="3.5"/><circle cx="730" cy="136" r="3.5"/><circle cx="750" cy="136" r="3.5"/><circle cx="770" cy="136" r="3.5"/><circle cx="790" cy="136" r="3.5"/><circle cx="810" cy="136" r="3.5"/>
  </g>
  <text x="760" y="118" font-size="12" fill="#059669" text-anchor="middle">height samples</text>
  <text x="675" y="40" font-size="14" fill="#1f2937" text-anchor="middle" font-weight="bold">Perceptive: the step is seen ahead</text>
  <text x="675" y="60" font-size="12" fill="#4b5563" text-anchor="middle">the foot is lifted before it reaches the step</text>
</svg>
  <figcaption style="max-width: 850px; margin: 0.5rem auto; font-size: 0.9rem; color: #4b5563;">
    <strong>Figure 6: Blind and perceptive policies at a step.</strong>
    The blind policy learns about the step when its front foot hits it. The perceptive policy receives the heights of the terrain ahead, and can adapt its swing in advance.
  </figcaption>
</figure>

### The terrain in the observation

The usual representation of the terrain for a policy is a set of **height samples**: the height of the terrain at points of a grid around the robot, expressed in its body frame. In the rough-terrain training of section 3, for example, the policy receives 108 such samples in addition to its proprioception. In simulation, the heights are read exactly from the terrain. On the robot, they are read from an **elevation map**, built by fusing the depth measurements of cameras or lidar over time with the estimate of the pose of the robot: the terrain map of 8.3 Figure 1.

This changes how footholds are chosen. The planner of 8.3 § 8 selects footholds explicitly, by scoring the terrain under candidate positions. A perceptive policy selects no foothold explicitly: it outputs joint targets as before, and the placement of the feet emerges from the reward, for example a penalty on feet that slip or hit the edges of steps, and from training on terrains where a bad foothold leads to a fall.

### When the map is wrong

The elevation map is not the terrain. Its errors are systematic, not small noise:

- tall grass, snow and water appear as solid obstacles, or as surfaces the robot can stand on when it cannot;
- reflective and transparent surfaces, dust and fog produce missing or false points;
- the terrain under and behind the robot is occluded, and drift of the pose estimate shifts the map relative to the robot.

A policy trained with exact heights trusts the map completely, and falls when it is wrong. The solution combines the techniques of section 6 (see [References](#references)). A teacher is first trained with exact heights and privileged information. A student then receives the height samples corrupted by a model of these errors, shifted, perturbed or missing, together with its proprioception, and learns to reproduce the actions of the teacher. Its encoder is recurrent and includes a learned gate that controls how much of the exteroception to pass through. When the feet go through grass that the map showed as a wall, the student learns to rely on what its legs feel rather than on what the map shows. The resulting policy walks at the speed of a perceptive policy where the map is right, and degrades to a blind policy where it is wrong.

### From depth images

A policy can also receive the images of a depth camera directly, without an elevation map. This removes the map and its errors from the loop, and allows small, low-cost robots whose only exteroceptive sensor is a camera. Two difficulties appear:

- **The camera does not see under the robot.** When the hind legs reach a step, the step has long left the field of view. The policy needs a **memory** of what it has seen, usually a recurrent network.
- **Training with images is expensive.** Rendering depth images for thousands of simulated robots is far slower than reading heights, and learning from images by reinforcement learning is slow. The usual remedy is again a teacher and a student: the teacher is trained with height samples, and the student, which sees depth images, learns to imitate it.

With this approach (see [References](#references)), small quadrupeds climb stairs and curbs, cross gaps and step on stepping stones with a single front camera. The video shows a policy that climbs obstacles, jumps over gaps and crawls under barriers, with one network trained in simulation and a single depth camera:

<div style="text-align: center;">
  <iframe
    width="700"
    height="394"
    src="https://www.youtube.com/embed/M7lDCSF0KP0"
    title="Robot Parkour Learning"
    frameborder="0"
    allowfullscreen>
  </iframe>
</div>

*Source: "Robot Parkour Learning," project video, based on Zhuang et al., Conference on Robot Learning, 2023 ([youtube.com/watch?v=M7lDCSF0KP0](https://www.youtube.com/watch?v=M7lDCSF0KP0)).*

<details class="exercise-accordion" markdown="1">

<summary>
  <span>Quiz 5 : Perception and terrain</span>
</summary>

<div class="exercise-accordion-content" markdown="1">

##### Question 1: The limit of blindness

A blind policy walks well on rubble and mud, but fails on stairs whose steps are higher than its usual swing. Why?

<label style="display: block;">
  <input type="radio" name="lb-per-q1" value="a"> Because blind policies cannot be trained on stairs
</label>
<label style="display: block;">
  <input type="radio" name="lb-per-q1" value="b"> Because its joints are too weak
</label>
<label style="display: block;">
  <input type="radio" name="lb-per-q1" value="c"> Because it learns about a step only when a foot hits it, and must then react, while a high step requires the foot to be lifted before the contact
</label>
<label style="display: block;">
  <input type="radio" name="lb-per-q1" value="d"> Because its observation contains no foot contacts
</label>

<br>

<button
  type="button"
  onclick="checkMCQ(
    'lb-per-q1',
    'c',
    'Correct! Rubble and mud can be handled by reacting to each contact. A high step must be anticipated, and only exteroception gives the information before the contact.',
    'Incorrect. Ask when the blind policy first receives information about the step.'
  )">
  Check answer
</button>

<p id="lb-per-q1-feedback"></p>

---

##### Question 2: Where the heights come from

Where do the height samples of a perceptive policy come from, in training and on the robot?

<label style="display: block;">
  <input type="radio" name="lb-per-q2" value="a"> In training, from the exact terrain of the simulator; on the robot, from an elevation map built from depth sensors and the pose estimate
</label>
<label style="display: block;">
  <input type="radio" name="lb-per-q2" value="b"> In both cases, from the foot contacts
</label>
<label style="display: block;">
  <input type="radio" name="lb-per-q2" value="c"> In training, from an elevation map; on the robot, from the simulator
</label>
<label style="display: block;">
  <input type="radio" name="lb-per-q2" value="d"> In both cases, from a map given before the mission
</label>

<br>

<button
  type="button"
  onclick="checkMCQ(
    'lb-per-q2',
    'a',
    'Correct! The difference between the two sources is a reality gap of its own, which section 7.3 addresses with a model of the errors of the map.',
    'Incorrect. The simulator knows the terrain exactly; the robot must measure it.'
  )">
  Check answer
</button>

<p id="lb-per-q2-feedback"></p>

---

##### Question 3: Tall grass

The elevation map shows tall grass as a 40 cm wall. A policy trained with exact heights refuses to walk through it. What makes a student policy walk through?

<label style="display: block;">
  <input type="radio" name="lb-per-q3" value="a"> A larger network
</label>
<label style="display: block;">
  <input type="radio" name="lb-per-q3" value="b"> Training with corrupted height samples, so that it learns to rely on its proprioception when the map and the contacts disagree
</label>
<label style="display: block;">
  <input type="radio" name="lb-per-q3" value="c"> Removing the height samples from the observation
</label>
<label style="display: block;">
  <input type="radio" name="lb-per-q3" value="d"> A reward for walking through obstacles
</label>

<br>

<button
  type="button"
  onclick="checkMCQ(
    'lb-per-q3',
    'b',
    'Correct! A policy that has seen wrong maps in training learns when to trust them. When the legs pass through the wall without resistance, it continues, while it still uses the map where the map is right.',
    'Incorrect. Removing the map makes the policy blind everywhere. The policy must learn when the map is wrong.'
  )">
  Check answer
</button>

<p id="lb-per-q3-feedback"></p>

---

##### Question 4: Memory

A quadruped with a single front depth camera climbs a stair. Why does its policy need a memory?

<label style="display: block;">
  <input type="radio" name="lb-per-q4" value="a"> To remember the reward
</label>
<label style="display: block;">
  <input type="radio" name="lb-per-q4" value="b"> Because the camera is too slow
</label>
<label style="display: block;">
  <input type="radio" name="lb-per-q4" value="c"> To store the map of the whole building
</label>
<label style="display: block;">
  <input type="radio" name="lb-per-q4" value="d"> Because the step is no longer visible when the hind legs reach it
</label>

<br>

<button
  type="button"
  onclick="checkMCQ(
    'lb-per-q4',
    'd',
    'Correct! The camera looks ahead. The hind feet must be placed on terrain that the camera saw seconds earlier, so the policy must keep it in memory.',
    'Incorrect. Think about what the camera sees when the hind legs reach the step.'
  )">
  Check answer
</button>

<p id="lb-per-q4-feedback"></p>

---

##### Question 5: Footholds

How does a perceptive policy choose where to place its feet, compared with the planner of 8.3 § 8?

<label style="display: block;">
  <input type="radio" name="lb-per-q5" value="a"> It scores candidate footholds, like the planner
</label>
<label style="display: block;">
  <input type="radio" name="lb-per-q5" value="b"> It does not choose them explicitly: the placement emerges from the joint targets it outputs, shaped by the reward and the training terrains
</label>
<label style="display: block;">
  <input type="radio" name="lb-per-q5" value="c"> It places the feet where the map is highest
</label>
<label style="display: block;">
  <input type="radio" name="lb-per-q5" value="d"> It follows footholds given by a human operator
</label>

<br>

<button
  type="button"
  onclick="checkMCQ(
    'lb-per-q5',
    'b',
    'Correct! No foothold appears in the policy. Good footholds are the ones that led to a high return in training, which also means that nothing guarantees a good foothold on a terrain unlike the training terrains.',
    'Incorrect. Recall what a policy that outputs joint targets actually outputs.'
  )">
  Check answer
</button>

<p id="lb-per-q5-feedback"></p>

---

##### Question 6 (True/False): The map alone

A robust perceptive policy can do without proprioception, because the map already describes the terrain.

<label style="display: block;">
  <input type="radio" name="lb-per-q6" value="true"> True
</label>
<label style="display: block;">
  <input type="radio" name="lb-per-q6" value="false"> False
</label>

<br>

<button
  type="button"
  onclick="checkTrueFalse(
    'lb-per-q6',
    'false',
    'Correct! The map is often wrong, and it says nothing about the state of the robot. Proprioception remains the reliable source, and the map adds anticipation where it is right.',
    'Incorrect. Recall the failures of the elevation map listed in this section.'
  )">
  Check answer
</button>

<p id="lb-per-q6-feedback"></p>

</div>
</details>

---

## Programming exercise

The exercise trains a locomotion policy for a simulated Unitree A1 quadruped in PyBullet, with PPO. The policy outputs the frequencies and amplitudes of the oscillators of a CPG, the design of section 5.3, with the trot couplings of 8.4 by default. You write the reward, the two action spaces and the domain randomisation, then use the trained policies to test the claims of sections 2 to 7.

<details class="exercise-accordion" markdown="1">

<summary>
  <span>Programming Exercise 1 : Learning to walk with a CPG</span>
</summary>

<div class="exercise-accordion-content" markdown="1">

##### Download the exercise files

Download the package, extract it, and keep every file in the extracted folder. Setup instructions and the experiments are in the `README.md` inside.

<a
  href="{{ '/assets/downloads/locomotion/Exercise_CPG_RL.zip' | relative_url }}"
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

You need Python 3.9 to 3.12, with `numpy`, `matplotlib`, `pybullet`, `gymnasium` and `stable-baselines3`, which installs PyTorch. Run `python train.py --solution --steps 2000 --envs 1 --name check` first: it should finish within a few minutes. A training run of 300 000 steps takes about 10 to 20 minutes on a recent laptop with 6 parallel simulations.

##### What's in the package

```text
Exercise_CPG_RL/
├── env/
│   ├── quadruped_gym_env.py   TODO 1 to 4: the learning problem
│   ├── hopf_network.py        the CPG of 8.4 (given)
│   └── quadruped.py, ...      robot interface and motor model (given)
├── a1_description/            URDF and meshes of the A1
├── solutions/solution.py      reference solutions
├── train.py                   training with PPO, saves the policy and its learning curve
├── evaluate.py                runs a policy in new conditions: friction, payload, noise, terrain
├── compare.py                 compares the learning curves of several runs
└── requirements.txt
```

| TODO | Method | Concept |
|---|---|---|
| 1 | `_reward_lr_course` | The reward (section 4) |
| 2 | `_cpg_action_to_parameters` | A CPG as the action space (section 5.3) |
| 3 | `_pd_action_to_joint_targets` | Joint targets around a stance (section 5.2) |
| 4 | `_randomise_dynamics` | Domain randomisation (section 6.2) |

Every TODO raises an error until it is written, so nothing fails silently, and every script accepts `--solution` to run with the reference solutions.

##### Experiments

`train.py` trains a policy with the CPG or joint targets as actions, with or without the couplings of the oscillators and with or without randomisation, and saves its learning curve. `evaluate.py` runs a trained policy with the 3D view, in the conditions of training or with another friction, a payload, sensor noise or a terrain, and saves a figure of the speed, the contacts and the CPG frequencies. The `README.md` asks six questions with these tools:

1. Which entry of the observation could not be measured on the real robot (section 2)?
2. How do the return and the duration of the episodes evolve, and which term of the reward competes with the speed (section 4)?
3. What happens when the reward per step becomes negative (section 4.3)?
4. Which action space learns fastest, which gait does each policy settle on, and what does removing the couplings cost (section 5)?
5. What does domain randomisation buy on slippery ground, with a payload or with noise, and what does it cost (section 6)?
6. Where does a blind policy fail on slopes, boxes and stairs (section 7)?

</div>
</details>

---

## Conclusion

A legged robot learns its controller by maximising a reward in simulation. The policy is a feedback law, found offline by an algorithm such as PPO from millions of simulated steps rather than solved online from a model. The reward states the task and the regularisation that make the motion transferable, and the action space decides how much of the controller is given in advance, from joint torques to the parameters of a CPG or of an MPC. A policy trained in simulation works on the real robot when the reality gap is closed: by randomising what the simulator gets wrong, by modelling its largest error, and by training the policy to infer what it cannot observe from the history of its own measurements. Perception extends the same approach to terrain that must be anticipated.

The three control pages of this chapter answer the same question with different knowledge. Model-based control writes a model and a cost, solves them online under explicit constraints, and can prove stability, but it is bounded by its model. A CPG writes a rhythm, which is cheap and robust, but it only produces what its oscillators can produce. A learned policy writes a reward and handles contacts and terrains that no one modelled, but it offers no guarantee outside the conditions it was trained in. Current robots therefore combine them, as the programming exercise does with a policy above a CPG: each layer of the control hierarchy goes to the approach that handles it best.

---

## References

- Agarwal, A., Kumar, A., Malik, J., & Pathak, D. (2023). Legged locomotion in challenging terrains using egocentric vision. In Proceedings of the 6th Conference on Robot Learning, PMLR 205 (pp. 403–415). [proceedings.mlr.press/v205/agarwal23a.html](https://proceedings.mlr.press/v205/agarwal23a.html)
- Bellegarda, G., Chen, Y., Liu, Z., & Nguyen, Q. (2022). Robust high-speed running for quadruped robots via deep reinforcement learning. In IEEE/RSJ International Conference on Intelligent Robots and Systems (pp. 10364–10370). [doi.org/10.1109/IROS47612.2022.9982132](https://doi.org/10.1109/IROS47612.2022.9982132)
- Bellegarda, G., & Ijspeert, A. (2022). CPG-RL: Learning central pattern generators for quadruped locomotion. IEEE Robotics and Automation Letters, 7(4), 12547–12554. [doi.org/10.1109/LRA.2022.3218167](https://doi.org/10.1109/LRA.2022.3218167)
- Fu, Z., Kumar, A., Malik, J., & Pathak, D. (2022). Minimizing energy consumption leads to the emergence of gaits in legged robots. In Proceedings of the 5th Conference on Robot Learning, PMLR 164 (pp. 928–937). [proceedings.mlr.press/v164/fu22a.html](https://proceedings.mlr.press/v164/fu22a.html)
- Haarnoja, T., Zhou, A., Abbeel, P., & Levine, S. (2018). Soft actor-critic: Off-policy maximum entropy deep reinforcement learning with a stochastic actor. In Proceedings of the 35th International Conference on Machine Learning, PMLR 80 (pp. 1861–1870). [proceedings.mlr.press/v80/haarnoja18b.html](https://proceedings.mlr.press/v80/haarnoja18b.html)
- Hwangbo, J., Lee, J., Dosovitskiy, A., Bellicoso, D., Tsounis, V., Koltun, V., & Hutter, M. (2019). Learning agile and dynamic motor skills for legged robots. Science Robotics, 4(26), eaau5872. [doi.org/10.1126/scirobotics.aau5872](https://doi.org/10.1126/scirobotics.aau5872)
- Iscen, A., Caluwaerts, K., Tan, J., Zhang, T., Coumans, E., Sindhwani, V., & Vanhoucke, V. (2018). Policies modulating trajectory generators. In Proceedings of the 2nd Conference on Robot Learning, PMLR 87 (pp. 916–926). [proceedings.mlr.press/v87/iscen18a.html](https://proceedings.mlr.press/v87/iscen18a.html)
- Kumar, A., Fu, Z., Pathak, D., & Malik, J. (2021). RMA: Rapid motor adaptation for legged robots. In Robotics: Science and Systems XVII. [doi.org/10.15607/RSS.2021.XVII.011](https://doi.org/10.15607/RSS.2021.XVII.011)
- Lee, J., Hwangbo, J., Wellhausen, L., Koltun, V., & Hutter, M. (2020). Learning quadrupedal locomotion over challenging terrain. Science Robotics, 5(47), eabc5986. [doi.org/10.1126/scirobotics.abc5986](https://doi.org/10.1126/scirobotics.abc5986)
- Miki, T., Lee, J., Hwangbo, J., Wellhausen, L., Koltun, V., & Hutter, M. (2022). Learning robust perceptive locomotion for quadrupedal robots in the wild. Science Robotics, 7(62), eabk2822. [doi.org/10.1126/scirobotics.abk2822](https://doi.org/10.1126/scirobotics.abk2822)
- Rudin, N., Hoeller, D., Reist, P., & Hutter, M. (2022). Learning to walk in minutes using massively parallel deep reinforcement learning. In Proceedings of the 5th Conference on Robot Learning, PMLR 164 (pp. 91–100). [proceedings.mlr.press/v164/rudin22a.html](https://proceedings.mlr.press/v164/rudin22a.html)
- Schulman, J., Wolski, F., Dhariwal, P., Radford, A., & Klimov, O. (2017). Proximal policy optimization algorithms. arXiv:1707.06347. [arxiv.org/abs/1707.06347](https://arxiv.org/abs/1707.06347)
- Yang, Y., Zhang, T., Coumans, E., Tan, J., & Boots, B. (2022). Fast and efficient locomotion via learned gait transitions. In Proceedings of the 5th Conference on Robot Learning, PMLR 164 (pp. 773–783). [proceedings.mlr.press/v164/yang22d.html](https://proceedings.mlr.press/v164/yang22d.html)
- Zhuang, Z., Fu, Z., Wang, J., Atkeson, C. G., Schwertfeger, S., Finn, C., & Zhao, H. (2023). Robot parkour learning. In Proceedings of the 7th Conference on Robot Learning, PMLR 229 (pp. 73–92). [proceedings.mlr.press/v229/zhuang23a.html](https://proceedings.mlr.press/v229/zhuang23a.html)

---

## Credits

**Figures created for this course.** Figures 1, 2, 3, 5 and 6 were drawn for this course. Figure 5 follows the architecture described by Kumar et al. (2021).

**Reproduced figures.** Figure 4 is cropped from Lecture 3 ("Overview of control approaches") of the **Legged Robots** course at EPFL by **Pr. Auke Ijspeert**, where it is reproduced from Hwangbo et al. (2019).

**Videos.** The embedded videos are linked from their original sources, and each is credited beneath it.

**Programming exercise.** The simulation environment, the robot interface and the CPG (`quadruped_gym_env.py`, `quadruped.py`, `quadruped_motor.py`, `configs_a1.py`, `hopf_network.py`) are adapted from the exercise package of the Legged Robots course at EPFL, © 2022 Guillaume Bellegarda, EPFL, under the BSD 3-Clause licence. The CPG-RL formulation is from Bellegarda and Ijspeert (2022). The A1 model is that of Unitree Robotics. Reinforcement learning uses stable-baselines3. The exercises, the training and evaluation scripts and the solutions were written for this course.

We thank **Pr. Auke Ijspeert** (EPFL Biorobotics Laboratory) for making the Legged Robots course material available.

[Back to Top](#top)
