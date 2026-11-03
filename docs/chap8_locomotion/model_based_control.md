---
title: 8.3 Model-Based Control
parent: "Chapter 8: Locomotion"
has_children: false
nav_order: 3
layout: numbered
math: mathjax
chapter: 8
section: 3
publish: true
nav_exclude: true
---

<!-- Link external JavaScript file -->
<script src="../questions.js"></script>

<a name="top"></a>
<a href="#top" id="back-to-top" title="Back to Top">🔝​</a>

# Model-Based Control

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

A model-based controller uses a mathematical model of the robot and of its contacts with the ground to decide where to step and which forces to apply. The models and criteria are those of 8.2: the Linear Inverted Pendulum, the Spring-Loaded Inverted Pendulum, the Zero Moment Point and the capture point. This page builds such a controller in the order in which it works: the robot is reduced to a simple model, the model is controlled, and the result is mapped back to the joints of the real robot.

The guiding question is:

> **How can a model of the robot's dynamics be turned into a controller that keeps a legged robot balanced while it walks, runs or crosses difficult terrain?**

Here is a video of the MIT Cheetah 3, a quadruped controlled by convex model predictive control, a method of section 4:

<div style="text-align: center;">
  <iframe
    width="700"
    height="394"
    src="https://www.youtube.com/embed/q6zxCvCxhic"
    title="Dynamic Locomotion in the MIT Cheetah 3 Through Convex Model Predictive Control"
    frameborder="0"
    allowfullscreen>
  </iframe>
</div>

*Source: "Dynamic Locomotion in the MIT Cheetah 3 Through Convex Model Predictive Control," Biomimetic Robotics Laboratory, Massachusetts Institute of Technology, based on Di Carlo et al., IEEE/RSJ International Conference on Intelligent Robots and Systems, 2018 ([youtube.com/watch?v=q6zxCvCxhic](https://www.youtube.com/watch?v=q6zxCvCxhic)).*

A model is valuable because it predicts. With it, a controller can anticipate the next steps, respect the limits of friction and actuation, and in some cases prove that a gait is stable. Its price is that the model is never exact, and that predicting takes computation. Building such a controller therefore raises several questions. How simple can the model be? How is a planned motion turned into joint torques? Where should the robot step to recover from a push?

This page builds on earlier results rather than repeating them. The kinematics and Jacobians of 8.1 (Module 2) turn desired forces and foot positions into joint commands. The models and stability criteria of 8.2 provide what the controllers predict and what they must satisfy. The general formulation of model predictive control is given in 6.3, Model Predictive Control; this page applies it to legged robots.

By the end of this page, you will be able to:

- Explain why a legged robot can be controlled through a reduced model, and choose the model for a given task;
- Control the centre of mass of a reduced model by foot placement, ZMP preview control and model predictive control;
- Map the forces required by the reduced model to joint torques, with virtual model control and whole-body control;
- Explain how hybrid zero dynamics uses the full model to reduce the stability of a gait to a return map;
- Select a model-based method for a biped, a quadruped or a hexapod, on flat or rough terrain.

### A note on notation

<div class="notation-box" markdown="1">

- $m$: the mass of the robot; $g$: the gravitational acceleration
- $\mathbf{c}$: the position of the centre of mass; $x$: its horizontal coordinate; $z\_0$: its constant height in the LIP
- $\mathbf{L}$: the angular momentum of the robot about its centre of mass; $\mathbf{I}$: the rotational inertia of the body
- $\omega = \sqrt{g/z\_0}$: the characteristic frequency of the LIP, as in 8.2
- $x\_{ZMP}$: the position of the Zero Moment Point; $\xi$: the capture point, or Divergent Component of Motion
- $\mathbf{q}$: the joint angles; $\boldsymbol{\tau}$: the joint torques
- $\mathbf{J}$: a Jacobian; $\mathbf{f}$: a contact force; $\mu$: a friction coefficient

Be careful with one symbol. Here, $\omega$ is the frequency of the LIP, as in 8.2, and not the frequency of an oscillator as in 8.4.

</div>

---

## Control architecture of a legged robot

### What makes legged control different

A legged robot has a **floating base**: its body is not attached to the ground, and no motor acts on it directly. Module 2 of 8.1 wrote the dynamics of one leg fixed at the hip, $\boldsymbol{\tau} = \mathbf{B}(\mathbf{q})\ddot{\mathbf{q}} + \mathbf{C}(\mathbf{q},\dot{\mathbf{q}}) + \mathbf{g}(\mathbf{q})$. For a whole robot, two things change. The configuration $\mathbf{q}$ also contains the six coordinates of the base, which no motor drives. And the feet receive contact forces $\mathbf{f}$ from the ground, applied through the contact Jacobian $\mathbf{J}\_c$. The equations of motion become

$$
\mathbf{B}(\mathbf{q})\,\ddot{\mathbf{q}} + \mathbf{C}(\mathbf{q}, \dot{\mathbf{q}}) + \mathbf{g}(\mathbf{q}) = \mathbf{S}^T\boldsymbol{\tau} + \mathbf{J}\_c^T\,\mathbf{f} ,
$$

where $\mathbf{S}$ selects the actuated joints. For one foot, $\mathbf{f}$ is the opposite of the force $\mathbf{F}$ of Module 2: $\mathbf{F}$ is the force that the leg applies on the ground, and $\mathbf{f}$ the force that the ground applies on the leg. Three properties follow, and every controller on this page must handle them:

- **The base is underactuated.** The rows of the base contain no torque, so the body can only be moved through the contact forces. For the centre of mass $\mathbf{c}$, this gives $m\ddot{\mathbf{c}} = \sum\_i \mathbf{f}\_i + m\mathbf{g}$.
- **Contact forces are constrained.** A foot can push on the ground but not pull, $f\_z \geq 0$, the unilateral contact of § 8.2.3.2. It also slips if the tangential force leaves the friction cone, $\lVert \mathbf{f}\_t \rVert \leq \mu f\_z$, a constraint that 8.2 did not need.
- **Contacts change.** Each step adds or removes a contact, so the dynamics switch between phases, as in the hybrid SLIP of 8.2.

A manipulator fixed to a table has none of these constraints. They are the reason why legged robots need their own controllers.

### The control hierarchy

Almost every legged robot organises its controller as a hierarchy, from an abstract command down to the motor currents, with sensor information flowing back up (Figure 1).

<figure style="margin: 1.5rem auto; text-align: center;">

  <img
    src="{{ '/assets/images/locomotion/model_based/legged_control_architecture.svg' | relative_url }}"
    alt="Block diagram. A command goes to a gait and footstep planner, then to a balance controller using a reduced model, then to a whole-body controller, then to joint control and the robot. The robot's IMU, encoders and foot contacts feed a state estimator, which feeds the planner, the balance controller and the whole-body controller. A terrain map from cameras and lidar feeds the planner. Typical rates rise from 10 to 100 Hz for planning to about 10 kHz for joint control."
    style="width: 95%; max-width: 780px; height: auto;">

  <figcaption style="max-width: 850px; margin: 0.5rem auto; font-size: 0.9rem; color: #4b5563;">
    <strong>Figure 1: Control architecture of a legged robot.</strong>
    Commands flow from left to right, and the label under each block gives its output. Information flows back from the sensors. The rates are typical orders of magnitude, and they increase towards the hardware.
  </figcaption>

</figure>

- **Gait and footstep planner.** Decides when each foot lifts and lands, and where. This is the first block that knows the robot has legs.
- **Balance controller.** Uses a reduced model, such as the LIP or a single rigid body, to compute the motion of the centre of mass and the contact forces. This is where the models of 8.2 do their work.
- **Whole-body controller.** Turns the desired forces and motions into joint torques, using the full model and the Jacobians of 8.1.
- **Joint control.** Produces the torque or position of each motor, with the joint and Cartesian controllers of Module 2 of 8.1 (§ 7.2 to 7.4).
- **State estimation.** No sensor measures the position and velocity of the centre of mass. They are estimated by fusing the IMU, the joint encoders and the foot contacts, a method called **legged odometry**: a foot in contact with the ground does not move, so the leg kinematics give the motion of the body.
- **Terrain map.** Cameras and lidar build a map of the terrain, which the planner uses to choose footholds. These sensors are richer but slower than the IMU and the encoders, and they can fail, for example in the dark.

Two kinds of control work together in this hierarchy. **Planning** is feedforward: it uses a model to decide in advance what should happen, but it cannot see what actually happens. **Feedback** reacts to the difference between the plan and the measured state, but it cannot anticipate. A controller needs both, and the methods of this page differ mainly in how they share the work.

The rates follow from the same trade-off. A layer that reasons about more must run slower, and a layer close to the hardware must run faster. These rates are illustrative, and some robots merge layers, but a layer that is too slow for a disturbance cannot reject it: a footstep plan computed at 5 Hz cannot react to a push that topples the robot in 200 ms.

### Models and their trade-off

Each method of this page is an answer to one question: how much of the robot should the model keep?

| Model | What it keeps | Used in |
|---|---|---|
| Kinematic model | Geometry only, no forces | Virtual model control (section 5) |
| LIP and SLIP | A point mass on a massless leg | Foot placement and ZMP walking (section 4) |
| Single rigid body | The mass and inertia of the body, with massless legs | Model predictive control (section 4) |
| Full rigid-body model | All links, inertias and contacts | Whole-body control (section 5), hybrid zero dynamics (section 6) |

The rest of the page follows this table. Section 3 adapts the reduced models of 8.2 to control, section 4 controls them, section 5 maps their output to joint torques, and section 6 uses the full model instead. Section 7 then shows which combination suits a biped, a quadruped and a hexapod, and section 8 adds the terrain.

Keeping more gives accuracy, at the cost of computation and modelling effort. Keeping less gives speed and insight, at the cost of fidelity. Many robots therefore use two models at once: a simple one for planning, and the full one for whole-body control. The error made by simplifying does not disappear. It appears as a disturbance that feedback must absorb, and **model mismatch** is the characteristic failure of the whole family.

Some methods use a model only to design the controller, and not while it runs. Raibert's controller, in section 4, was designed with SLIP-like reasoning, but it evaluates no dynamic model at run time. Such methods are better described as model-inspired than model-driven.

<details class="exercise-accordion" markdown="1">

<summary>
  <span>Quiz 1 : Control architecture of a legged robot</span>
</summary>

<div class="exercise-accordion-content" markdown="1">

##### Question 1: The floating base

How can a legged robot move its body?

<label style="display: block;">
  <input type="radio" name="mb-arch-q1" value="a"> Directly, with the motors of its base
</label>
<label style="display: block;">
  <input type="radio" name="mb-arch-q1" value="b"> Only through the forces that its feet apply on the ground
</label>
<label style="display: block;">
  <input type="radio" name="mb-arch-q1" value="c"> Only through gravity
</label>
<label style="display: block;">
  <input type="radio" name="mb-arch-q1" value="d"> Through its joint encoders
</label>

<br>

<button
  type="button"
  onclick="checkMCQ(
    'mb-arch-q1',
    'b',
    'Correct! The base is not actuated, so the rows of the equations of motion for the base contain no torque. Only the contact forces can accelerate the body.',
    'Incorrect. The body is not attached to the ground and has no motor of its own. Look at which terms appear in the equations of the base.'
  )">
  Check answer
</button>

<p id="mb-arch-q1-feedback"></p>

---

##### Question 2: Contact forces

A foot is in contact with the ground, with a friction coefficient of 0.5 and a normal force of 100 N. Which tangential force makes it slip?

<label style="display: block;">
  <input type="radio" name="mb-arch-q2" value="a"> 30 N
</label>
<label style="display: block;">
  <input type="radio" name="mb-arch-q2" value="b"> 45 N
</label>
<label style="display: block;">
  <input type="radio" name="mb-arch-q2" value="c"> 60 N
</label>
<label style="display: block;">
  <input type="radio" name="mb-arch-q2" value="d"> None, a foot in contact cannot slip
</label>

<br>

<button
  type="button"
  onclick="checkMCQ(
    'mb-arch-q2',
    'c',
    'Correct! The friction cone allows a tangential force of at most 0.5 × 100 = 50 N. Above this value, the foot slips.',
    'Incorrect. The tangential force must stay below the friction coefficient times the normal force, here 50 N.'
  )">
  Check answer
</button>

<p id="mb-arch-q2-feedback"></p>

---

##### Question 3: Choosing a foothold

Which block decides that the next foot should land on a flat rock rather than in the gap beside it?

<label style="display: block;">
  <input type="radio" name="mb-arch-q3" value="a"> The gait and footstep planner
</label>
<label style="display: block;">
  <input type="radio" name="mb-arch-q3" value="b"> The whole-body controller
</label>
<label style="display: block;">
  <input type="radio" name="mb-arch-q3" value="c"> Joint control
</label>
<label style="display: block;">
  <input type="radio" name="mb-arch-q3" value="d"> State estimation
</label>

<br>

<button
  type="button"
  onclick="checkMCQ(
    'mb-arch-q3',
    'a',
    'Correct! Foothold selection is a planning decision. It produces a reference that the lower layers then realise.',
    'Incorrect. The lower layers realise a plan. Choosing where to step is the plan itself.'
  )">
  Check answer
</button>

<p id="mb-arch-q3-feedback"></p>

---

##### Question 4: Reacting to a push

A robot is pushed sideways and must react within about 100 ms. Which layer can do it?

<label style="display: block;">
  <input type="radio" name="mb-arch-q4" value="a"> The footstep planner, because the plan must change
</label>
<label style="display: block;">
  <input type="radio" name="mb-arch-q4" value="b"> The fast feedback layers, because they can correct many times within that window
</label>
<label style="display: block;">
  <input type="radio" name="mb-arch-q4" value="c"> The terrain map, because the robot has moved
</label>
<label style="display: block;">
  <input type="radio" name="mb-arch-q4" value="d"> The command, because the goal must be updated
</label>

<br>

<button
  type="button"
  onclick="checkMCQ(
    'mb-arch-q4',
    'b',
    'Correct! At around 1 kHz, the feedback layers get about a hundred corrections within 100 ms. A slow planning layer would barely get one.',
    'Incorrect. A layer that runs too slowly for a disturbance cannot reject it. Compare the rates of the layers with the 100 ms window.'
  )">
  Check answer
</button>

<p id="mb-arch-q4-feedback"></p>

---

##### Question 5: Estimating the centre of mass

Which block fuses the IMU and the joint encoders into an estimate of the velocity of the centre of mass?

<label style="display: block;">
  <input type="radio" name="mb-arch-q6" value="a"> The gait and footstep planner
</label>
<label style="display: block;">
  <input type="radio" name="mb-arch-q6" value="b"> The balance controller
</label>
<label style="display: block;">
  <input type="radio" name="mb-arch-q6" value="c"> State estimation
</label>
<label style="display: block;">
  <input type="radio" name="mb-arch-q6" value="d"> Joint control
</label>

<br>

<button
  type="button"
  onclick="checkMCQ(
    'mb-arch-q6',
    'c',
    'Correct! No sensor measures this velocity. State estimation reconstructs it, for example by legged odometry, and passes it to the layers that need it.',
    'Incorrect. No single sensor reports this quantity. It must be reconstructed by fusing several measurements.'
  )">
  Check answer
</button>

<p id="mb-arch-q6-feedback"></p>

---

##### Question 6: Proprioception and exteroception

Which statement describes the difference between the two kinds of sensing?

<label style="display: block;">
  <input type="radio" name="mb-arch-q7" value="a"> Proprioception measures the robot itself and is fast and always available; exteroception measures the environment and is richer, but slower and easier to lose
</label>
<label style="display: block;">
  <input type="radio" name="mb-arch-q7" value="b"> Proprioception is used only by the planner, and exteroception only by joint control
</label>
<label style="display: block;">
  <input type="radio" name="mb-arch-q7" value="c"> Exteroception is always more reliable than proprioception
</label>
<label style="display: block;">
  <input type="radio" name="mb-arch-q7" value="d"> They are two names for the same sensors
</label>

<br>

<button
  type="button"
  onclick="checkMCQ(
    'mb-arch-q7',
    'a',
    'Correct! Encoders, the IMU and contact sensors report the robot to itself. Cameras and lidar report the world. A controller that depends on exteroception degrades when vision fails, as section 8 shows.',
    'Incorrect. Compare what each sensor measures, how fast it is, and whether it can fail, for example in the dark.'
  )">
  Check answer
</button>

<p id="mb-arch-q7-feedback"></p>

---

##### Question 7 (True/False): Feedforward alone

A model-based plan executed without feedback is enough to keep a legged robot balanced.

<label style="display: block;">
  <input type="radio" name="mb-arch-q5" value="true"> True
</label>
<label style="display: block;">
  <input type="radio" name="mb-arch-q5" value="false"> False
</label>

<br>

<button
  type="button"
  onclick="checkTrueFalse(
    'mb-arch-q5',
    'false',
    'Correct! No model is exact, and the error made by simplifying appears as a disturbance. Without feedback, nothing corrects it, and the LIP of 8.2 is unstable.',
    'Incorrect. Model mismatch acts as a disturbance. Only feedback can correct it.'
  )">
  Check answer
</button>

<p id="mb-arch-q5-feedback"></p>

</div>
</details>

---

## Reduced models for control

8.2 derived the LIP and the SLIP as models of walking and running. This section uses its results to answer two questions that control raises: why a model with a single mass is enough to control a whole robot, and what each model leaves the controller free to choose.

### Why a reduced model is enough

The six rows of the equations of motion that belong to the base can be written for the robot as a whole, in terms of its centre of mass $\mathbf{c}$ and its angular momentum $\mathbf{L}$ about the centre of mass. With $\mathbf{p}\_i$ the position of contact $i$, they read

$$
m\,\ddot{\mathbf{c}} = \sum\_i \mathbf{f}\_i + m\mathbf{g} ,
\qquad
\dot{\mathbf{L}} = \sum\_i (\mathbf{p}\_i - \mathbf{c}) \times \mathbf{f}\_i .
$$

These are the **centroidal dynamics**. They are exact for any robot, and they contain no joint torque: whatever the joints do, the centre of mass and the angular momentum change only through the contact forces and the points where they are applied. A flat foot is represented by several contact points, or by a single force at its centre of pressure.

Control therefore splits into two problems:

1. Choose the contact forces and contact positions that give the centre of mass the desired motion, with the six equations above.
2. Find the joint torques that produce these forces, with the full model (section 5).

The first problem has six equations, whatever the number of joints. It is not closed, however: $\mathbf{L}$ depends on the velocity of every link. A reduced model closes it with an assumption on $\mathbf{L}$ and on the contacts. The LIP and the SLIP assume a point mass, so $\dot{\mathbf{L}} = 0$.

### What the controller can choose

<figure style="margin: 1.5rem auto; text-align: center;">

  <img
    src="{{ '/assets/images/locomotion/model_based/reduced_models.svg' | relative_url }}"
    alt="Three panels. Left, LIP: a point mass on a telescopic leg moves along a horizontal dashed line at height z0, and the leg force points from the ZMP on the ground through the mass. Centre, SLIP: a point mass on a spring leg at mid-stance, with a dashed centre-of-mass path going from flight down into stance and back to flight. Right, single rigid body: a tilted box with its centre of mass c and an angular momentum arrow, standing on two dashed massless legs, with a contact force inside a friction cone at each foot."
    style="width: 95%; max-width: 780px; height: auto;">

  <figcaption style="max-width: 850px; margin: 0.5rem auto; font-size: 0.9rem; color: #4b5563;">
    <strong>Figure 2: Three reduced models, seen from the controller.</strong>
    The input, in orange, is what a controller can choose: the position of the ZMP, the leg placement and thrust, or the force at each foot, which must stay in its friction cone.
  </figcaption>

</figure>

- **LIP.** With $\dot{\mathbf{L}} = 0$, the contact force points from the ZMP through the centre of mass, so the result of § 8.2.2.2 holds with the ZMP in place of the foot, $\ddot{x} = \omega^2 (x - x\_{ZMP})$. The input is the ZMP, limited to the support polygon (§ 8.2.3.2). Since the centre of mass diverges from it (§ 8.2.2.2), the controller must keep moving the ZMP within the foot, and place the next foot before the ZMP reaches the edge. Sections 4.1 and 4.2 do this.
- **SLIP.** During stance, the spring sets the force, so the controller cannot choose it. Its inputs are the angle of attack at touchdown, which § 8.2.2.3 showed must stay in a narrow band, and the energy injected during stance. Raibert's controller (section 4.1) chooses exactly these two.
- **Single rigid body.** A point mass cannot rotate, so neither model above represents the orientation of the body, for example its pitching during a bound. The single rigid body keeps it by assuming massless legs, so that $\mathbf{L} = \mathbf{I}\boldsymbol{\omega}$, with $\boldsymbol{\omega}$ the angular velocity of the body:

  $$
  m\,\ddot{\mathbf{c}} = \sum\_i \mathbf{f}\_i + m\mathbf{g} ,
  \qquad
  \frac{d}{dt}\left( \mathbf{I}\boldsymbol{\omega} \right) = \sum\_i (\mathbf{p}\_i - \mathbf{c}) \times \mathbf{f}\_i .
  $$

  The inputs are the forces at the feet, so the unilateral and friction constraints of section 2 apply to them directly. For small roll and pitch, and with the foot positions fixed in advance, these equations are linear in the forces, which section 4.3 uses to obtain a convex optimisation. The model suits robots whose legs are light compared with the body, as on most quadrupeds.

### What the reduced models leave out

8.2 discussed the limits of the LIP and the SLIP as descriptions of a gait. For control, three omissions matter, because each becomes a model mismatch that feedback must absorb:

- **The mass of the legs.** A swinging leg moves the centre of mass and changes $\mathbf{L}$. This is small on a quadruped with light legs, and large on a humanoid.
- **The angular momentum (LIP and SLIP).** These models cannot represent a robot that swings its arms or bends its trunk to recover balance.
- **The limits of the legs.** None of the three models knows the reach of a leg or the torque of a motor, so a planned step or force can be impossible to execute.

### Template and anchor

8.2 called the LIP and the SLIP **template** models. In control, the template is the model whose motion is planned and controlled, and the full robot, the **anchor**, is made to reproduce it: its centre of mass follows that of the template, and its contact forces are those of the template. Section 4 controls the template. Section 5 anchors the robot to it, which succeeds only if the motion of the template is feasible for the robot.

<details class="exercise-accordion" markdown="1">

<summary>
  <span>Quiz 2 : Reduced models</span>
</summary>

<div class="exercise-accordion-content" markdown="1">

##### Question 1: The centroidal dynamics

Which quantity does not appear in the centroidal dynamics?

<label style="display: block;">
  <input type="radio" name="mb-red-q1" value="a"> The contact forces
</label>
<label style="display: block;">
  <input type="radio" name="mb-red-q1" value="b"> The positions of the contacts
</label>
<label style="display: block;">
  <input type="radio" name="mb-red-q1" value="c"> The joint torques
</label>
<label style="display: block;">
  <input type="radio" name="mb-red-q1" value="d"> The mass of the robot
</label>

<br>

<button
  type="button"
  onclick="checkMCQ(
    'mb-red-q1',
    'c',
    'Correct! The joint torques are internal forces of the robot. They change the centre of mass and the angular momentum only through the contact forces they produce.',
    'Incorrect. Look at the right-hand sides of the two equations. Only external forces and their points of application appear.'
  )">
  Check answer
</button>

<p id="mb-red-q1-feedback"></p>

---

##### Question 2: Choosing a model

A quadruped bounds: its front and hind legs alternate, and its body pitches at every stride. Which reduced model can represent this motion?

<label style="display: block;">
  <input type="radio" name="mb-red-q3" value="a"> The LIP
</label>
<label style="display: block;">
  <input type="radio" name="mb-red-q3" value="b"> The SLIP
</label>
<label style="display: block;">
  <input type="radio" name="mb-red-q3" value="c"> The single rigid body
</label>

<br>

<button
  type="button"
  onclick="checkMCQ(
    'mb-red-q3',
    'c',
    'Correct! Pitching is a rotation of the body. Only the single rigid body has an orientation and an inertia.',
    'Incorrect. The LIP and the SLIP reduce the robot to a point mass, which cannot rotate.'
  )">
  Check answer
</button>

<p id="mb-red-q3-feedback"></p>

---

##### Question 3: Model mismatch

A humanoid with heavy legs tracks a LIP plan accurately with its centre of mass, but its balance degrades when it takes long, fast steps. What is the most likely cause?

<label style="display: block;">
  <input type="radio" name="mb-red-q4" value="a"> The LIP ignores the mass of the swinging leg
</label>
<label style="display: block;">
  <input type="radio" name="mb-red-q4" value="b"> The LIP ignores gravity
</label>
<label style="display: block;">
  <input type="radio" name="mb-red-q4" value="c"> The LIP ignores the position of the ZMP
</label>
<label style="display: block;">
  <input type="radio" name="mb-red-q4" value="d"> The LIP assumes that the robot runs
</label>

<br>

<button
  type="button"
  onclick="checkMCQ(
    'mb-red-q4',
    'a',
    'Correct! A heavy leg swung quickly moves the centre of mass and changes the angular momentum, and the LIP sees neither. The larger and faster the swing, the larger the mismatch.',
    'Incorrect. Gravity and the ZMP are the core of the LIP. Ask what the model leaves out that grows with long, fast steps.'
  )">
  Check answer
</button>

<p id="mb-red-q4-feedback"></p>

---

##### Question 4 (True/False): The SLIP

In the SLIP, the controller can choose the leg force at every instant of stance.

<label style="display: block;">
  <input type="radio" name="mb-red-q5" value="true"> True
</label>
<label style="display: block;">
  <input type="radio" name="mb-red-q5" value="false"> False
</label>

<br>

<button
  type="button"
  onclick="checkTrueFalse(
    'mb-red-q5',
    'false',
    'Correct! During stance, the spring sets the force. The controller acts through the angle of attack at touchdown and through the energy injected in stance.',
    'Incorrect. In the SLIP, the force during stance is that of the spring. Ask what the controller can still choose.'
  )">
  Check answer
</button>

<p id="mb-red-q5-feedback"></p>

---

##### Question 5 (True/False): Template and anchor

A motion planned on the template is always feasible for the anchor.

<label style="display: block;">
  <input type="radio" name="mb-red-q6" value="true"> True
</label>
<label style="display: block;">
  <input type="radio" name="mb-red-q6" value="false"> False
</label>

<br>

<button
  type="button"
  onclick="checkTrueFalse(
    'mb-red-q6',
    'false',
    'Correct! The template ignores the reach of the legs and the torque of the motors, so it can plan a step or a force that the robot cannot produce.',
    'Incorrect. Look at what the reduced models leave out. Some of it limits what the robot can do.'
  )">
  Check answer
</button>

<p id="mb-red-q6-feedback"></p>

</div>
</details>

---

## Controlling the reduced model

Section 3 left the controller one input per model: the foot placement and thrust of the SLIP, the ZMP and foot placement of the LIP, and the foot forces of the single rigid body. The methods of this section use these inputs in three ways, which differ in how far ahead they look:

- **Feedback on foot placement** reacts to the measured state, once per step, without a plan.
- **Preview control** tracks a planned ZMP reference, using its future.
- **Model predictive control** optimises the inputs over a horizon, under explicit constraints, and re-plans continuously.

### Feedback on foot placement

The LIP diverges from its support point, and the SLIP is self-stable only for a narrow band of angles of attack (§ 8.2.2.3). Within a stance, little can be done about either. Between two stances, however, the controller chooses where the next foot lands, and this single decision changes the whole next stance. Two foot placement laws use it: one for running, derived from the SLIP, and one for walking, derived from the LIP.

#### Raibert's controller for running

Module 2 of 8.1 (§ 7.5) made one leg hop in place, with a vertical force pulse during stance. Raibert's controller adds forward motion and balance, with three nearly independent loops, each with one input and one output:

- **Hopping height.** The leg is a spring, and an actuator in series with it extends the leg during stance to inject energy. The amount of thrust regulates the height of the next hop.
- **Forward speed.** The speed is regulated by where the foot lands at touchdown, chosen during flight.
- **Body attitude.** During stance, a hip torque keeps the body level, for example with $\tau = -k\_p(\varphi - \varphi\_d) - k\_v\dot{\varphi}$, where $\varphi$ is the pitch angle of the body. This works only in stance: with the foot on the ground, the hip torque acts on the body, whereas in flight it would only swing the leg.

Each loop can be tuned separately, which made the method implementable on the computers of the 1980s.

The speed loop rests on one idea. During stance, the body moves forward by about $\dot{x}\,T\_s$, where $\dot{x}$ is the forward speed and $T\_s$ the duration of stance. If the foot lands at

$$
x\_{f,0} = \frac{\dot{x}\,T\_s}{2}
$$

ahead of the hip, the stance is symmetric: the leg decelerates the body during the first half, and accelerates it by the same amount during the second half. This position is the **neutral point**, and landing there keeps the speed constant. Landing ahead of it brakes the body, and landing behind it accelerates the body. Raibert's foot placement law adds a correction proportional to the speed error:

$$
x\_f = \frac{\dot{x}\,T\_s}{2} + k\_{\dot{x}}\,(\dot{x} - \dot{x}\_d) ,
$$

where $\dot{x}\_d$ is the desired speed and $k\_{\dot{x}}$ a gain. The stance duration is usually taken from the previous step.

<figure style="margin: 1.5rem auto; text-align: center;">

  <img
    src="{{ '/assets/images/locomotion/model_based/raibert_hopper_simulation.svg' | relative_url }}"
    alt="Two plots against the hop number, from 1 to 24. Top: the apex speed rises from 0.73 to about 0.94 m/s while the commanded speed is 1 m/s, then falls to about 0.47 m/s when the command drops to 0.5 m/s at hop 13. Bottom: the apex height settles at the commanded 1.15 m, with a small bump at hop 13."
    style="width: 90%; max-width: 680px; height: auto;">

  <figcaption style="max-width: 850px; margin: 0.5rem auto; font-size: 0.9rem; color: #4b5563;">
    <strong>Figure 3: Simulated hopper with Raibert's speed and height loops.</strong>
    A point mass of 1 kg on a spring leg of rest length 1 m and stiffness 300 N/m, with $k\_{\dot{x}} = 0.1$ s. The commanded speed drops from 1 to 0.5 m/s at hop 13. The speed converges within a few hops, with a small steady-state error, because the correction is proportional. The height loop keeps the apex at 1.15 m.
  </figcaption>

</figure>

The foot placement law sets the angle of attack of the SLIP at every touchdown, from the measured speed. It thereby replaces the narrow band of passive self-stability with active stabilisation. No dynamic model is evaluated inside the loops, however: the three laws are hand-designed and tuned. The method is therefore model-inspired rather than model-driven. It is robust to model errors and cheap to compute, but it comes with no proof of stability.

The same controller extends to several legs:

> When two or more legs act in unison, they can be represented by a single **virtual leg**, which produces the same net force and moment on the body.

In a trot, each diagonal pair acts as one virtual leg, and the quadruped becomes a virtual biped. In a bound, the front and hind pairs act as two virtual legs. One control architecture therefore serves one-, two- and four-legged machines (Figure 4).

<figure style="margin: 1.5rem auto; text-align: center;">

  <img
    src="{{ '/assets/images/locomotion/virtual_leg_1_2_4.png' | relative_url }}"
    alt="Line drawings showing quadruped support patterns for trot, pace and bound alongside their equivalent reduced representations, in which each coordinated pair of legs is drawn as a single virtual leg producing the same net force and moment."
    style="width: 62%; max-width: 470px; height: auto;">

  <figcaption style="max-width: 850px; margin: 0.5rem auto; font-size: 0.9rem; color: #4b5563;">
    <strong>Figure 4: One virtual leg standing in for a pair of real ones.</strong>
    A quadruped that trots moves its diagonal pairs together, so each pair reduces to one virtual leg, and the robot becomes a biped for control purposes. Pacing and bounding reduce in the same way.
  </figcaption>

</figure>

The video below shows the machines of the MIT Leg Laboratory. Look for the three loops separately: the steady bouncing that persists while the robot manoeuvres, the body that stays level while the leg swings, and the leg that reaches further forward when the machine slows down. The two- and four-legged machines behave like the one-legged hopper, which is the virtual-leg idea made visible.

<div style="text-align: center;">
  <iframe
    width="700"
    height="394"
    src="https://www.youtube.com/embed/XFXj81mvInc"
    title="Robots from MIT's Leg Lab"
    frameborder="0"
    allowfullscreen>
  </iframe>
</div>

*Source: "Robots from MIT's Leg Lab," Plastic Pals, YouTube, compiling footage of the MIT Leg Laboratory ([youtube.com/watch?v=XFXj81mvInc](https://www.youtube.com/watch?v=XFXj81mvInc)).*

#### The capture point for walking

§ 8.2.3.3 showed that stepping to the capture point $\xi = x + \dot{x}/\omega$ brings the LIP to rest. To keep walking, the foot must land short of it, by an offset $b$. During the step, the capture point moves away from the stance foot at $x\_f$, as $\xi(t) - x\_f = \left(\xi(0) - x\_f\right) e^{\omega t}$. If the foot lands at $x\_f = \xi - b$, then after a step of duration $T\_s$ the capture point is at $x\_f + b\,e^{\omega T\_s}$, and the next foot lands at $x\_f + b\,e^{\omega T\_s} - b$. The step length is therefore constant, $d = b\left(e^{\omega T\_s} - 1\right)$, and the robot walks steadily. For a desired step length $d$, the foot placement law is

$$
x\_f = \xi - \frac{d}{e^{\omega T\_s} - 1} .
$$

With $d = 0$, the law reduces to stepping on the capture point and stopping. Because $\xi$ is computed from the measured state, a push that changes the velocity moves the next foothold by the right amount, with no gain to tune.

#### Two laws, one idea

Measured from the centre of mass, or from the hip in the hopper, the two laws read

$$
x\_f - x = \frac{T\_s}{2}\,\dot{x} + k\_{\dot{x}}(\dot{x} - \dot{x}\_d)
\qquad \text{and} \qquad
x\_f - x = \frac{1}{\omega}\,\dot{x} - b .
$$

Both place the foot ahead of the centre of mass by a distance proportional to the speed, with a second term that sets the speed. The coefficient of Raibert's law was found by reasoning on the SLIP and tuned on the robot. The coefficient $1/\omega$ of the capture point follows from the LIP. Neither law looks further than the next step, and neither knows the reach of the leg or where the terrain allows a foothold.

### Preview control of the ZMP

#### The ZMP as a reference

In 8.2, the ZMP was a stability criterion, computed to diagnose whether a motion tips the robot. In walking pattern generation it becomes a reference: the planner chooses the footholds, the ZMP reference is placed inside the foot in contact at each instant, and the controller computes the motion of the centre of mass that produces it. Rewriting the LIP equation, the ZMP produced by a motion of the centre of mass is

$$
x\_{ZMP} = x - \frac{\ddot{x}}{\omega^2} ,
$$

a relation often called the **cart-table model**. Producing a given $x\_{ZMP}(t)$ is harder than it looks, because the LIP is unstable: integrating $\ddot{x} = \omega^2(x - x\_{ZMP})$ forward from the current state diverges. The only bounded solution is

$$
x(t) = \frac{\omega}{2} \int\_{-\infty}^{+\infty} e^{-\omega |t - s|}\, x\_{ZMP}(s)\, ds ,
$$

a weighted average of the ZMP reference over the past **and the future**, with weights that decay over a time $1/\omega$, about 0.3 s for $z\_0 = 0.8$ m. The centre of mass must start moving before the ZMP does, and the controller must therefore know the reference in advance.

#### Preview control

Preview control turns this observation into a controller. The cart-table model is discretised with the jerk $u = \dddot{x}$ as input, and the controller minimises

$$
J = \sum\_k \left[ Q \left( x\_{ZMP,k} - x\_{ZMP,k}^{ref} \right)^2 + R\, u\_k^2 \right] ,
$$

which trades ZMP tracking against smooth motion. Its solution has the form

$$
u\_k = -\mathbf{K}\,\mathbf{x}\_k + \sum\_{j=1}^{N\_p} f\_j\, x\_{ZMP,k+j}^{ref} ,
$$

a state feedback, with $\mathbf{x}\_k = (x\_k, \dot{x}\_k, \ddot{x}\_k)$, plus a weighted sum of the next $N\_p$ values of the reference: the **preview**. The original formulation adds an integral of the ZMP error to remove steady-state offsets. The same controller runs independently in the forward and lateral directions (Figure 5).

<figure style="margin: 1.5rem auto; text-align: center;">

  <img
    src="{{ '/assets/images/locomotion/model_based/zmp_preview_control.svg' | relative_url }}"
    alt="Two plots against time from 0 to 7 seconds. Top, forward direction: the ZMP reference is a staircase rising by 0.3 m at 2.4, 3.2, 4.0 and 4.8 s, the ZMP follows it closely, and the centre of mass rises smoothly, starting before the first step and crossing each stair near its middle. Bottom, lateral direction: the ZMP reference alternates between plus and minus 0.1 m from 1.6 to 5.6 s, the ZMP follows it, and the centre of mass sways between about plus and minus 0.06 m, starting to move about a second before the first step."
    style="width: 90%; max-width: 680px; height: auto;">

  <figcaption style="max-width: 850px; margin: 0.5rem auto; font-size: 0.9rem; color: #4b5563;">
    <strong>Figure 5: Simulated ZMP preview control of a biped.</strong>
    Steps of 0.3 m every 0.8 s, with the feet 0.2 m apart, a LIP height $z\_0 = 0.8$ m, $Q = 1$, $R = 10^{-6}$ and a time step of 5 ms. The centre of mass starts moving about a second before the first step, and sways less than the feet, staying inside the support at all times.
  </figcaption>

</figure>

#### Online stabilisation

The pattern is computed in advance, and the joints track it with stiff position control. The pattern assumes a perfect model and an undisturbed robot, so a stabiliser closes the loop. Foot force sensors measure the actual centre of pressure (§ 8.2.3.2), and the stabiliser moves it back towards the planned ZMP, with the ankles, which shift the pressure within the foot, or with the hips, which change the angular momentum. The ankle strategy is bounded by the size of the foot, which is one reason why these humanoids have large, flat feet.

#### Crouched walking

The constant height of the LIP forces the crouched gait of § 8.2.2.2 (Figure 6). A second reason is kinematic: a fully extended knee is a singularity of the leg, where the Jacobian of Module 2 loses rank and small corrections of the foot require large joint velocities. The bent knees carry the weight continuously, which is one cause of the high cost of transport of these robots, about 2 for ASIMO against about 0.2 for human walking (§ 8.2.4.1).

<figure style="margin: 1.5rem auto; text-align: center;">

  <img
    src="{{ '/assets/images/locomotion/asimo_crouched_gait.png' | relative_url }}"
    alt="Photograph of Honda's early ASIMO humanoid robot mid-stride, showing permanently bent knees and a trunk held at an almost constant height, with a caption noting the crouched gait and the almost horizontal centre-of-mass path."
    style="width: 62%; max-width: 520px; height: auto;">

  <figcaption style="max-width: 850px; margin: 0.5rem auto; font-size: 0.9rem; color: #4b5563;">
    <strong>Figure 6: The crouched gait of a ZMP-controlled humanoid.</strong>
    Honda's ASIMO, walking. The knees never straighten, and the centre of mass travels almost horizontally, as the constant height of the LIP requires.
  </figcaption>

</figure>

ZMP preview control gave the first generation of humanoids a reliable walk. Its guarantee is explicit, since the ZMP stays inside the support by construction, and the same command always produces the same motion. Its limits follow from the same choices: it needs an accurate model and flat feet, it is fragile against disturbances that the stabiliser cannot absorb within the foot, it walks crouched, and the criterion is vacuous for point feet (§ 8.2.3.2), so it does not apply to most quadrupeds.

### Model predictive control

#### From preview to optimisation

Preview control is a receding-horizon optimal controller without constraints: the ZMP stays inside the support only because the reference was placed there. **Model predictive control** (MPC) optimises the inputs over a horizon under explicit constraints, applies only the first input, and solves the problem again from the newly measured state (Figure 7). The general formulation and its properties are given in 6.3, Model Predictive Control. This section describes what changes for a legged robot.

<figure style="margin: 1.5rem auto; text-align: center;">
<svg viewBox="0 0 840 290" width="100%" style="max-width: 820px; height: auto;" role="img" font-family="Arial, Helvetica, sans-serif"
     aria-label="Rolling-horizon diagram. Three stacked timelines show successive control steps. In each, a plan is computed over a horizon of N steps into the future, but only the first action of that plan is executed before the horizon slides forward and the problem is re-solved from the new measured state.">
  <defs>
    <marker id="mb-ar-rh" markerWidth="9" markerHeight="9" refX="8" refY="3" orient="auto">
      <path d="M0,0 L0,6 L8,3 z" fill="#4b5563"/>
    </marker>
  </defs>
  <line x1="60" y1="268" x2="800" y2="268" stroke="#4b5563" stroke-width="1.5" marker-end="url(#mb-ar-rh)"/>
  <text x="790" y="258" font-size="12" fill="#4b5563" text-anchor="end">time</text>
  <text x="52" y="52" font-size="12.5" fill="#1f2937" text-anchor="end">solve 1</text>
  <rect x="60" y="34" width="40" height="28" rx="4" fill="#2563eb"/>
  <rect x="100" y="34" width="280" height="28" rx="4" fill="#dbeafe" stroke="#93b8e8"/>
  <text x="240" y="53" font-size="12" fill="#1e3a8a" text-anchor="middle">predicted, then discarded</text>
  <text x="80" y="82" font-size="11" fill="#1e3a8a" text-anchor="middle">executed</text>
  <text x="52" y="132" font-size="12.5" fill="#1f2937" text-anchor="end">solve 2</text>
  <rect x="100" y="114" width="40" height="28" rx="4" fill="#2563eb"/>
  <rect x="140" y="114" width="280" height="28" rx="4" fill="#dbeafe" stroke="#93b8e8"/>
  <text x="280" y="133" font-size="12" fill="#1e3a8a" text-anchor="middle">predicted, then discarded</text>
  <text x="52" y="212" font-size="12.5" fill="#1f2937" text-anchor="end">solve 3</text>
  <rect x="140" y="194" width="40" height="28" rx="4" fill="#2563eb"/>
  <rect x="180" y="194" width="280" height="28" rx="4" fill="#dbeafe" stroke="#93b8e8"/>
  <text x="320" y="213" font-size="12" fill="#1e3a8a" text-anchor="middle">predicted, then discarded</text>
  <path d="M60,26 L60,16 L380,16 L380,26" stroke="#1e3a8a" fill="none"/>
  <text x="220" y="12" font-size="12" fill="#1e3a8a" text-anchor="middle">horizon of N steps</text>
  <path d="M100,66 L100,110" stroke="#059669" fill="none" marker-end="url(#mb-ar-rh)"/>
  <path d="M140,146 L140,190" stroke="#059669" fill="none" marker-end="url(#mb-ar-rh)"/>
  <text x="490" y="120" font-size="12" fill="#059669">the state is measured again before each solve:</text>
  <text x="490" y="138" font-size="12" fill="#059669">this is where the feedback enters</text>
</svg>
  <figcaption style="max-width: 850px; margin: 0.5rem auto; font-size: 0.9rem; color: #4b5563;">
    <strong>Figure 7: The receding horizon of model predictive control.</strong>
    At each control instant, the optimiser plans $N$ steps ahead, in light blue, but only the first input, in dark blue, is applied. The horizon then slides forward, and the problem is solved again from the measured state.
  </figcaption>
</figure>

#### MPC on the single rigid body

For a quadruped, the standard choice is the single rigid body of section 3:

- **State:** the position and velocity of the centre of mass, the orientation of the body and its angular velocity.
- **Inputs:** the force at each foot in contact.
- **Costs**, which express preferences traded against each other: tracking the commanded velocity and the posture of the body, and keeping the forces small and smooth.
- **Constraints**, which must hold without trade-off: unilateral contact and the friction cone of section 2, approximated by a pyramid of linear inequalities; zero force on a leg in swing, according to the gait schedule; and bounds on the normal force, as a proxy for the torque limits.

Constraints are imposed on every contact force at every step of the horizon. The ZMP criterion, by comparison, was a single condition standing for "do not tip".

The problem is made **convex**, so that a solver finds its unique minimum reliably and fast enough to run online, by three approximations. Roll and pitch are assumed small, so the rotational dynamics become linear. The gait schedule is fixed in advance, so it is known which feet are in contact. The footholds over the horizon are also fixed in advance, for example by a foot placement law of section 4.1, so the moment arms $\mathbf{p}\_i - \mathbf{c}$ are known. The dynamics are then linear in the forces, and the problem is a quadratic program. The Cheetah 3 of the overview video runs this controller: trotting, bounding, galloping and blind stair climbing come from the same optimisation with different gait schedules and cost weights, and a push is rejected because the next solve starts from the disturbed state.

The forces computed by the MPC are not yet joint torques. Section 5 maps them to the joints.

MPC produces a large family of motions from one formulation, handles the constraints of contact explicitly, and anticipates. In exchange, it depends on the accuracy of its model, its cost weights must be tuned, often empirically, it is computationally heavy, and nominal MPC does not by itself guarantee closed-loop stability (6.3).

### Comparison

| | Raibert | Capture point | ZMP preview | MPC |
|---|---|---|---|---|
| Model | SLIP, in the design only | LIP | LIP (cart-table) | Single rigid body |
| Input | Foot placement, thrust | Foot placement | Jerk of the centre of mass | Foot forces |
| Looks ahead | One step | One step | Along a fixed reference | Over an optimised horizon |
| Constraints | None | None | Implicit in the reference | Explicit: contact, friction, schedule |
| Layer of Figure 1 | Balance | Balance, footsteps | Planner and balance | Balance |

From left to right, the controllers anticipate more and handle more constraints, and they need more computation and a more accurate model.

<details class="exercise-accordion" markdown="1">

<summary>
  <span>Exercise 1 (pen &amp; paper) : Designing a walking controller for a biped</span>
</summary>

<div class="exercise-accordion-content" markdown="1">

A biped has legs of length $L = 0.9$ m and walks with its centre of mass at a constant height $z\_0 = 0.8$ m. It takes one step every $T\_s = 0.5$ s, and switches feet instantaneously. Use $g = 9.81$ m/s². Positions are measured forward, from the current stance foot.

#### Part A: The model

##### Question A1: Choosing the model

Which reduced model of section 3 suits this robot, and why?

<details class="exercise-hint">
  <summary><strong>Solution</strong></summary>

  <div markdown="1">

The LIP. The robot walks, always has a foot on the ground, and keeps its centre of mass at a constant height, which are the assumptions of the LIP. The SLIP needs a compliant leg and models running, with flight phases. The LIP also gives the capture point in closed form, which the foot placement law of Part B uses.

  </div>
</details>

##### Question A2: Time scale

Compute $\omega$ and the time constant $1/\omega$. What does $1/\omega$ represent?

<details class="exercise-hint">
  <summary><strong>Solution</strong></summary>

  <div markdown="1">

$\omega = \sqrt{9.81/0.8} \approx 3.50$ rad/s, so $1/\omega \approx 0.29$ s. It is the time over which the distance between the centre of mass and the ZMP grows by a factor $e$, and the time over which the bounded solution of section 4.2 averages the ZMP reference. A controller that reacts much more slowly than this cannot balance the robot.

  </div>
</details>

#### Part B: The foot placement law

##### Question B1: Designing the law

The robot must walk at an average speed of 0.6 m/s. Choose the step length $d$, compute the offset $b$, and write the foot placement law.

<details class="exercise-hint">
  <summary><strong>Solution</strong></summary>

  <div markdown="1">

One step of length $d$ every 0.5 s gives $d = 0.6 \times 0.5 = 0.3$ m. With $e^{\omega T\_s} = e^{1.75} \approx 5.76$,

$$
b = \frac{d}{e^{\omega T\_s} - 1} = \frac{0.3}{4.76} \approx 0.063 \text{ m} ,
\qquad
x\_f = \xi - 0.063 \text{ m} .
$$

A simulation of the LIP with this law settles at steps of exactly 0.3 m every 0.5 s.

  </div>
</details>

##### Question B2: Steady walking

In steady walking, the centre of mass is 0.15 m ahead of the stance foot when the next foot lands, and moves at 0.75 m/s. Compute the capture point and the next foothold. How far ahead of the centre of mass does the foot land?

<details class="exercise-hint">
  <summary><strong>Solution</strong></summary>

  <div markdown="1">

$\xi = 0.15 + 0.75/3.50 \approx 0.364$ m, so $x\_f \approx 0.364 - 0.063 = 0.30$ m: a step of 0.3 m, as designed. The foot lands $0.30 - 0.15 = 0.15$ m ahead of the centre of mass, which is now midway between the two feet.

  </div>
</details>

#### Part C: Recovering from a push

##### Question C1: The reach of the leg

At the height $z\_0$, how far ahead of the centre of mass can a straight leg reach the ground?

<details class="exercise-hint">
  <summary><strong>Solution</strong></summary>

  <div markdown="1">

$\sqrt{L^2 - z\_0^2} = \sqrt{0.81 - 0.64} \approx 0.41$ m. In practice the reach is shorter, because a fully extended knee is a singularity (section 4.2).

  </div>
</details>

##### Question C2: A moderate push

At the same instant as in B2, a push raises the velocity of the centre of mass to 1.4 m/s. Where does the law place the foot? Can the leg reach it?

<details class="exercise-hint">
  <summary><strong>Solution</strong></summary>

  <div markdown="1">

$\xi = 0.15 + 1.4/3.50 = 0.55$ m, so $x\_f = 0.55 - 0.063 \approx 0.49$ m, that is $0.34$ m ahead of the centre of mass. This is within the reach of 0.41 m, so one step recovers the robot. The law needed no change: the measured velocity moved the foothold.

  </div>
</details>

##### Question C3: A strong push

The push now raises the velocity to 1.8 m/s. Can the robot recover in one step, by walking on or by stopping? If the foot lands at the limit of its reach, what happens to the capture point during the next step?

<details class="exercise-hint">
  <summary><strong>Solution</strong></summary>

  <div markdown="1">

$\xi = 0.15 + 1.8/3.50 \approx 0.66$ m. Walking on needs a foot $0.45$ m ahead of the centre of mass, and stopping needs $0.51$ m. Both exceed the reach of 0.41 m: the capture region lies outside the workspace of the leg, the third case of § 8.2.3.3.

At the limit of reach, the foot lands at $0.15 + 0.41 = 0.56$ m, so $\xi - x\_f \approx 0.10$ m instead of $b = 0.063$ m. During the next step this distance grows by $e^{\omega T\_s} \approx 5.76$, to about 0.59 m, so the following step would need to be even longer. The error grows at every step, and the robot falls unless it changes something else. Stepping sooner limits the growth, since $e^{\omega T\_s}$ decreases with $T\_s$. Bending the trunk or swinging the arms uses the angular momentum, which the LIP ignores.

  </div>
</details>

#### Part D: From a law to an optimisation

##### Question D1: Formulating an MPC

Formulate a model predictive controller for the same robot, which chooses the next footholds itself. Give the model, the decision variables, the costs and the constraints.

<details class="exercise-hint">
  <summary><strong>Solution</strong></summary>

  <div markdown="1">

A possible formulation:

- **Model:** the LIP in both horizontal directions, discretised, for example with the jerk as input as in section 4.2.
- **Decision variables:** the motion of the centre of mass over the horizon, and the positions of the next two or three footholds.
- **Costs:** tracking the commanded velocity, keeping the motion smooth, and keeping the footholds near a nominal step.
- **Constraints:** the ZMP inside the foot in contact at every instant, and each foothold within the reach of the leg, here 0.41 m from the centre of mass.

</div>
</details>

##### Question D2: What the law could not do

Which constraint of your formulation was missing from the foot placement law in Part C, and how does the MPC use it after the strong push?

<details class="exercise-hint">
  <summary><strong>Solution</strong></summary>

  <div markdown="1">

The reach of the leg. The foot placement law computes one foothold and cannot know that it is unreachable. The MPC treats several footholds as variables under the reach constraint, so it finds a sequence of feasible steps that dissipates the push over several steps, if such a sequence exists. If the step timing is also a variable, it can step sooner. If no feasible sequence exists, the solver reports it, which tells the robot that it will fall.

  </div>
</details>

</div>
</details>

<details class="exercise-accordion" markdown="1">

<summary>
  <span>Quiz 3 : Controlling the reduced model</span>
</summary>

<div class="exercise-accordion-content" markdown="1">

##### Question 1: Diagnosing Raibert's controller

A one-legged hopper has the correct hopping height and a level, steady body, but it runs faster than commanded. Which loop should be modified?

<label style="display: block;">
  <input type="radio" name="mb-ctl-q1" value="a"> The hopping-height loop, by injecting less energy during stance
</label>
<label style="display: block;">
  <input type="radio" name="mb-ctl-q1" value="b"> The attitude loop, by increasing the gain of the hip torque
</label>
<label style="display: block;">
  <input type="radio" name="mb-ctl-q1" value="c"> The speed loop, by changing where the foot lands
</label>
<label style="display: block;">
  <input type="radio" name="mb-ctl-q1" value="d"> All three, since they are strongly coupled
</label>

<br>

<button
  type="button"
  onclick="checkMCQ(
    'mb-ctl-q1',
    'c',
    'Correct! Speed is regulated by foot placement. Height and attitude are already correct, so their loops should be left alone: this is the decoupling that makes the method practical.',
    'Incorrect. Height is set by the energy injected in stance, attitude by the hip torque in stance, and speed by where the foot lands. Only the speed is wrong here.'
  )">
  Check answer
</button>

<p id="mb-ctl-q1-feedback"></p>

---

##### Question 2: Slowing down

To slow the robot down, where should the foot land relative to the neutral point?

<label style="display: block;">
  <input type="radio" name="mb-ctl-q2" value="a"> Ahead of the neutral point
</label>
<label style="display: block;">
  <input type="radio" name="mb-ctl-q2" value="b"> Exactly at the neutral point
</label>
<label style="display: block;">
  <input type="radio" name="mb-ctl-q2" value="c"> Behind the neutral point
</label>

<br>

<button
  type="button"
  onclick="checkMCQ(
    'mb-ctl-q2',
    'a',
    'Correct! A foot ahead of the neutral point makes the leg push backward against the motion for longer than it pushes forward, which brakes the body.',
    'Incorrect. Think about the direction of the leg force: a foot planted ahead of the body produces a braking force, and a foot planted behind produces a propulsive one.'
  )">
  Check answer
</button>

<p id="mb-ctl-q2-feedback"></p>

---

##### Question 3: Raibert's foot placement

A hopper runs at 2 m/s with a stance duration of 0.2 s, and the desired speed is 1.5 m/s. With $k\_{\dot{x}} = 0.05$ s, how far ahead of the hip should the foot land?

<label style="display: block;">
  <input type="radio" name="mb-ctl-q3" value="a"> 0.175 m
</label>
<label style="display: block;">
  <input type="radio" name="mb-ctl-q3" value="b"> 0.2 m
</label>
<label style="display: block;">
  <input type="radio" name="mb-ctl-q3" value="c"> 0.225 m
</label>
<label style="display: block;">
  <input type="radio" name="mb-ctl-q3" value="d"> 0.4 m
</label>

<br>

<button
  type="button"
  onclick="checkMCQ(
    'mb-ctl-q3',
    'c',
    'Correct! The neutral point is 2 × 0.2 / 2 = 0.2 m, and the correction is 0.05 × (2 - 1.5) = 0.025 m. The foot lands ahead of the neutral point, which slows the robot down.',
    'Incorrect. Compute the neutral point, speed times stance duration divided by two, then add the gain times the speed error.'
  )">
  Check answer
</button>

<p id="mb-ctl-q3-feedback"></p>

---

##### Question 4: The virtual leg

For the controller, what does a trotting quadruped become?

<label style="display: block;">
  <input type="radio" name="mb-ctl-q4" value="a"> A virtual hopper
</label>
<label style="display: block;">
  <input type="radio" name="mb-ctl-q4" value="b"> A virtual biped
</label>
<label style="display: block;">
  <input type="radio" name="mb-ctl-q4" value="c"> A virtual hexapod
</label>
<label style="display: block;">
  <input type="radio" name="mb-ctl-q4" value="d"> Four independent hoppers
</label>

<br>

<button
  type="button"
  onclick="checkMCQ(
    'mb-ctl-q4',
    'b',
    'Correct! Each diagonal pair acts in unison and becomes one virtual leg, so the trot is controlled as a biped.',
    'Incorrect. In a trot, the diagonal legs move together. Count how many groups of legs act in unison.'
  )">
  Check answer
</button>

<p id="mb-ctl-q4-feedback"></p>

---

##### Question 5: Why preview?

In Figure 5, why does the centre of mass start moving before the first step?

<label style="display: block;">
  <input type="radio" name="mb-ctl-q6" value="a"> Because the stabiliser reacts to a measured disturbance
</label>
<label style="display: block;">
  <input type="radio" name="mb-ctl-q6" value="b"> Because the LIP is unstable, so the only bounded motion that produces a given ZMP depends on its future values
</label>
<label style="display: block;">
  <input type="radio" name="mb-ctl-q6" value="c"> Because the cost penalises the jerk
</label>
<label style="display: block;">
  <input type="radio" name="mb-ctl-q6" value="d"> Because the ZMP reference is noisy
</label>

<br>

<button
  type="button"
  onclick="checkMCQ(
    'mb-ctl-q6',
    'b',
    'Correct! The bounded solution averages the ZMP reference over the past and the future. To have the ZMP under the next foot at the right time, the centre of mass must already be moving.',
    'Incorrect. Recall the bounded solution of the LIP: which values of the ZMP reference does it depend on?'
  )">
  Check answer
</button>

<p id="mb-ctl-q6-feedback"></p>

---

##### Question 6: The receding horizon

Why does an MPC apply only the first input of each plan?

<label style="display: block;">
  <input type="radio" name="mb-ctl-q7" value="a"> Because the later inputs are usually infeasible
</label>
<label style="display: block;">
  <input type="radio" name="mb-ctl-q7" value="b"> Because re-solving from the measured state at every step provides the feedback
</label>
<label style="display: block;">
  <input type="radio" name="mb-ctl-q7" value="c"> Because the robot cannot store a whole plan
</label>
<label style="display: block;">
  <input type="radio" name="mb-ctl-q7" value="d"> Because the first input is always the largest
</label>

<br>

<button
  type="button"
  onclick="checkMCQ(
    'mb-ctl-q7',
    'b',
    'Correct! Each solve starts from the newly measured state, so disturbances and model errors are taken into account at the next step. This turns a sequence of open-loop optimisations into a feedback controller.',
    'Incorrect. Think about what changes between two solves: the state is measured again.'
  )">
  Check answer
</button>

<p id="mb-ctl-q7-feedback"></p>

---

##### Question 7: Tuning the cost

The forward velocity of a quadruped is predicted by $v\_{k+1} = v\_k + 0.2\,u\_k$, with $v\_0 = 0.6$ m/s and a desired velocity $v^\ast = 1.0$ m/s. Over a horizon of two steps, the cost is

$$
J = \sum\_{k=1}^{2} \left( v\_k - v^\ast \right)^2 + \rho \sum\_{k=0}^{1} u\_k^2 .
$$

Candidate A applies $u\_0 = 2$, $u\_1 = 0$. Candidate B applies $u\_0 = 1$, $u\_1 = 1$. Which candidate has the lower cost, for $\rho = 0.01$ and then for $\rho = 0.05$?

<label style="display: block;">
  <input type="radio" name="mb-ctl-q8" value="a"> A, then A
</label>
<label style="display: block;">
  <input type="radio" name="mb-ctl-q8" value="b"> A, then B
</label>
<label style="display: block;">
  <input type="radio" name="mb-ctl-q8" value="c"> B, then A
</label>
<label style="display: block;">
  <input type="radio" name="mb-ctl-q8" value="d"> B, then B
</label>

<br>

<button
  type="button"
  onclick="checkMCQ(
    'mb-ctl-q8',
    'b',
    'Correct! A reaches 1.0 m/s at once, so its cost is only the effort 4ρ: 0.04, then 0.20. B passes through 0.8 m/s, so its cost is 0.04 + 2ρ: 0.06, then 0.14. Only a weight changed, yet the preferred behaviour flipped: the weights are the design.',
    'Incorrect. Propagate the velocity for each candidate. A gives 1.0 and 1.0, B gives 0.8 and 1.0. Then add ρ times the sum of the squared inputs.'
  )">
  Check answer
</button>

<p id="mb-ctl-q8-feedback"></p>

---

##### Question 8 (True/False): Classification

Because Raibert's controller was designed with SLIP-based reasoning, it evaluates the SLIP equations of motion at every control step.

<label style="display: block;">
  <input type="radio" name="mb-ctl-q9" value="true"> True
</label>
<label style="display: block;">
  <input type="radio" name="mb-ctl-q9" value="false"> False
</label>

<br>

<button
  type="button"
  onclick="checkTrueFalse(
    'mb-ctl-q9',
    'false',
    'Correct! The SLIP shaped the design of the three laws, but no model runs in the loop. The method is model-inspired rather than model-driven.',
    'Incorrect. The SLIP informed the design of the control laws, but what runs on the robot is a set of tuned feedback laws.'
  )">
  Check answer
</button>

<p id="mb-ctl-q9-feedback"></p>

</div>
</details>

---

## From the reduced model to joint torques

Section 4 produced, at every control step, what the reduced model needs: a foothold, a ZMP, or a force at each foot. The motors, however, receive joint torques. This section anchors the robot to its template (section 3): it computes the torques that make the real robot produce what the template asks for. Three methods do this, with increasing use of the model: the Jacobian transpose of each leg, virtual model control, and whole-body control.

### The Jacobian transpose for several legs

Module 2 of 8.1 (§ 7.3) derived the torques that make one leg apply a force $\mathbf{F}$ at its foot, $\boldsymbol{\tau} = \mathbf{J}^T\mathbf{F}$. A robot standing on several feet applies the same relation leg by leg. Since $\mathbf{f}\_i = -\mathbf{F}$ is the force that the ground applies on foot $i$ (section 2), the torques of a leg in stance are

$$
\boldsymbol{\tau}\_i = -\mathbf{J}\_i^T(\mathbf{q})\,\mathbf{f}\_i ,
$$

where $\mathbf{J}\_i$ is the Jacobian of foot $i$ relative to the body. A leg in swing has no force to apply. It is moved to its next foothold by the Cartesian PD control of Module 2 (§ 7.2).

This mapping uses only the geometry of the legs: no mass and no inertia appear. It is exact when the legs are massless, which is the assumption of the single rigid body, so it completes the MPC of section 4.3. It holds under three conditions:

- **Light legs.** The torque needed to accelerate a leg is neglected. This is acceptable on most quadrupeds, and not on a humanoid swinging heavy legs.
- **Feasible forces.** The forces must lie in the friction cones, or the feet slip. The MPC guarantees this, but a hand-designed force may not.
- **No singularity.** Where $\mathbf{J}\_i$ loses rank, for example at a fully extended knee, the torques have no effect on the force along the singular direction, so that force cannot be regulated.

### Virtual model control

#### Virtual elements

Virtual model control designs the forces themselves with mechanical intuition:

> Imagine springs, dampers or other mechanical elements attached to the robot. Compute the joint torques that reproduce the forces these elements would apply, as if they were physically present.

Each **virtual element** is a rule that turns the measured state into a desired force or moment on the body. A virtual spring and damper holds the height of the body, $F\_z = k\_z(z\_d - z) - b\_z\dot{z}$. A virtual **granny walker**, an imaginary frame that supports the body, holds its orientation. A virtual **bunny**, an imaginary lure ahead of the robot, pulls it forward and sets its speed, for example $F\_x = b\_x(\dot{x}\_d - \dot{x})$ (Figure 8). The forces of all active elements are summed.

<figure style="margin: 1.5rem auto; text-align: center;">

  <img
    src="{{ '/assets/images/locomotion/virtual_elements.png' | relative_url }}"
    alt="Two stick-figure illustrations. On the left a biped is supported by an imaginary wheeled walking frame with springs, labelled virtual granny walker for balance control. On the right a biped walks towards an imaginary rabbit held ahead of it, labelled virtual bunny for velocity control."
    style="width: 100%; max-width: 820px; height: auto;">

  <figcaption style="max-width: 850px; margin: 0.5rem auto; font-size: 0.9rem; color: #4b5563;">
    <strong>Figure 8: Two virtual elements of a walking controller.</strong>
    Left: a virtual granny walker supports the body, for balance. Right: a virtual bunny pulls the robot forward, for speed. Neither exists. Each is a rule that turns the measured state into a desired force on the body.
  </figcaption>

</figure>

#### From virtual force to joint torque

The desired force $\mathbf{F}$ acts on the body, and the body receives it through the leg in stance. The torques that produce it are again given by a Jacobian transpose, $\boldsymbol{\tau} = \mathbf{J}^T(\mathbf{q})\,\mathbf{F}$, where $\mathbf{J}$ now relates the joint velocities to the velocity of the body relative to the foot on the ground (Figure 9). This is the relation of the previous subsection, seen from the body: with massless legs, the force on the body equals the contact force $\mathbf{f}$, and the velocity of the body relative to the foot is the opposite of that of the foot relative to the body.

<figure style="margin: 1.5rem auto; text-align: center;">

  <img
    src="{{ '/assets/images/locomotion/vmc_force_to_torque.png' | relative_url }}"
    alt="Diagram of a planar three-segment leg with a force vector F applied at the top of the thigh and three labelled joint torques, tau-h at the hip, tau-k at the knee and tau-a at the ankle, together with coordinate frames at each joint."
    style="width: 52%; max-width: 380px; height: auto;">

  <figcaption style="max-width: 850px; margin: 0.5rem auto; font-size: 0.9rem; color: #4b5563;">
    <strong>Figure 9: Mapping a virtual force to joint torques.</strong>
    The virtual force $\mathbf{F}$ acts on the body, at the top of the leg. The torques $\tau\_h$, $\tau\_k$ and $\tau\_a$ at the hip, knee and ankle are those that the motors must produce.
  </figcaption>

</figure>

The controller is designed in **task space**, the space of the body, where "keep the body level" has a direct meaning. The motors work in **joint space**. The Jacobian transpose is the bridge between the two. By contrast, the ZMP walking of section 4.2 tracks planned joint trajectories, in joint space.

#### Phase-dependent activation

A virtual element can act only through a leg in contact: a height spring applied through a swing leg would only swing the leg. A finite state machine therefore follows the phases of the gait, such as left stance, double support and right stance, and activates the corresponding elements and legs in each. In double support, the same force can be produced by several combinations of the two legs, and a rule chosen by the designer distributes it.

Virtual model control needs only a kinematic model, so masses and inertias, the hardest parameters to identify, never enter. Its virtual springs resist a push in proportion to the displacement, and the robot is compliant rather than stiff. On the other hand, the virtual forces must be achievable, within the motor limits and the friction cones, or the virtual mechanism silently fails. The elements and the state machine are chosen by hand, the method gives no stability guarantee, and it is hard to extend to running, where the flight phases leave nothing to push against.

### Whole-body control

The Jacobian transpose and virtual model control ignore the dynamics of the legs, solve each leg separately, and leave the distribution of forces between legs to hand-designed rules. On a humanoid, these simplifications fail: the legs and arms are heavy, there are many more joints than tasks, and several tasks compete, such as balancing, keeping the trunk upright, swinging a foot and reaching with a hand.

**Whole-body control** computes the torques from the full equations of motion of section 2, by solving an optimisation at every control step, typically at about 1 kHz. The unknowns are the joint accelerations $\ddot{\mathbf{q}}$, the contact forces $\mathbf{f}$ and the torques $\boldsymbol{\tau}$. Each task $t$ asks for a desired acceleration $\ddot{\mathbf{x}}\_t^{d}$ of some point or quantity of the robot, such as the centre of mass or the swing foot, with Jacobian $\mathbf{J}\_t$:

$$
\min\_{\ddot{\mathbf{q}},\,\mathbf{f},\,\boldsymbol{\tau}} \; \sum\_t w\_t \left\lVert \mathbf{J}\_t\ddot{\mathbf{q}} + \dot{\mathbf{J}}\_t\dot{\mathbf{q}} - \ddot{\mathbf{x}}\_t^{d} \right\rVert^2
$$

subject to

- the equations of motion, $\mathbf{B}\ddot{\mathbf{q}} + \mathbf{C} + \mathbf{g} = \mathbf{S}^T\boldsymbol{\tau} + \mathbf{J}\_c^T\mathbf{f}$;
- no motion of the feet in contact, $\mathbf{J}\_c\ddot{\mathbf{q}} + \dot{\mathbf{J}}\_c\dot{\mathbf{q}} = \mathbf{0}$;
- unilateral contact and friction cones on $\mathbf{f}$, and the torque limits.

For the current $\mathbf{q}$ and $\dot{\mathbf{q}}$, every constraint is linear in the unknowns and the cost is quadratic, so the problem is a quadratic program (Figure 10). The weights $w\_t$ set the relative importance of the tasks. Alternatively, a strict **hierarchy** solves the tasks in order of priority, each lower task being optimised only among the solutions of the higher ones.

<figure style="margin: 1.5rem auto; text-align: center;">

  <img
    src="{{ '/assets/images/locomotion/model_based/whole_body_control.svg' | relative_url }}"
    alt="Block diagram. Four tasks, stacked in decreasing priority: centre of mass and momentum, orientation of the body, swing foot, posture of the joints. They feed a quadratic program, solved every control step, whose unknowns are accelerations, contact forces and torques. It minimises the weighted errors of the tasks, subject to the equations of motion, no motion of the feet in contact, friction cones and torque limits. Its output, the torques, goes to the robot, whose measured joint angles, velocities and base state are fed back to the quadratic program."
    style="width: 95%; max-width: 780px; height: auto;">

  <figcaption style="max-width: 850px; margin: 0.5rem auto; font-size: 0.9rem; color: #4b5563;">
    <strong>Figure 10: Whole-body control.</strong>
    The tasks come from section 4 and from the gait. The quadratic program finds the torques that best realise them, with the full dynamics and the contact constraints imposed exactly.
  </figcaption>

</figure>

Whole-body control does what virtual model control does, mapping goals defined in task space to joint torques, with two differences. The full model replaces the kinematic one, so the dynamics of heavy limbs are taken into account. And an optimiser replaces the hand-designed rules, so forces are distributed between the legs and conflicts between tasks are resolved systematically. It also explains the two models of section 2. The full model is too expensive to predict over a horizon, so the MPC plans on the single rigid body. For one instant, however, the full dynamics give a quadratic program small enough to solve a thousand times per second.

The video below shows a torque-controlled humanoid balancing with a hierarchy of tasks. The accompanying paper reports robust balancing, including on one foot.

<div style="text-align: center;">
  <iframe
    width="700"
    height="394"
    src="https://www.youtube.com/embed/RlVOaW4vPU8"
    title="Balancing experiments on a torque controlled humanoid with hierarchical inverse dynamics"
    frameborder="0"
    allowfullscreen>
  </iframe>
</div>

*Source: "Balancing experiments on a torque controlled humanoid with hierarchical inverse dynamics," A. Herzog, YouTube, accompanying the paper of the same title at the IEEE/RSJ International Conference on Intelligent Robots and Systems, 2014 ([youtube.com/watch?v=RlVOaW4vPU8](https://www.youtube.com/watch?v=RlVOaW4vPU8)).*

<details class="exercise-accordion" markdown="1">

<summary>
  <span>Quiz 4 : From the reduced model to joint torques</span>
</summary>

<div class="exercise-accordion-content" markdown="1">

##### Question 1: What the mapping needs

Why does $\boldsymbol{\tau}\_i = -\mathbf{J}\_i^T\mathbf{f}\_i$ need no mass or inertia?

<label style="display: block;">
  <input type="radio" name="mb-wbc-q1" value="a"> Because the legs are assumed massless, so a leg only transmits its contact force
</label>
<label style="display: block;">
  <input type="radio" name="mb-wbc-q1" value="b"> Because the masses cancel in the Jacobian
</label>
<label style="display: block;">
  <input type="radio" name="mb-wbc-q1" value="c"> Because gravity is compensated by the MPC
</label>
<label style="display: block;">
  <input type="radio" name="mb-wbc-q1" value="d"> Because the robot moves slowly
</label>

<br>

<button
  type="button"
  onclick="checkMCQ(
    'mb-wbc-q1',
    'a',
    'Correct! A massless leg needs no torque to accelerate itself, so its torques only balance the contact force. This is the assumption of the single rigid body, and it fails for heavy legs.',
    'Incorrect. Ask what the torques of a leg must do besides transmitting the contact force, and which assumption removes that part.'
  )">
  Check answer
</button>

<p id="mb-wbc-q1-feedback"></p>

---

##### Question 2: Computing a virtual model control torque

A planar two-link leg has the Jacobian

$$
\mathbf{J} =
\begin{bmatrix}
-0.30 & -0.10 \\
\;\;\,0.20 & \;\;\,0.15
\end{bmatrix} \ \text{m/rad},
$$

relating its joint velocities to the horizontal and vertical velocity of the hip. A virtual spring and a virtual bunny together demand the force $\mathbf{F} = (20, 50)$ N on the hip, forward and upward. What are the joint torques $(\tau\_1, \tau\_2)$?

<label style="display: block;">
  <input type="radio" name="mb-wbc-q2" value="a"> (4.00, 5.50) N·m
</label>
<label style="display: block;">
  <input type="radio" name="mb-wbc-q2" value="b"> (−11.00, 11.50) N·m
</label>
<label style="display: block;">
  <input type="radio" name="mb-wbc-q2" value="c"> (−6.00, 7.50) N·m
</label>
<label style="display: block;">
  <input type="radio" name="mb-wbc-q2" value="d"> (10.00, −2.00) N·m
</label>

<br>

<button
  type="button"
  onclick="checkMCQ(
    'mb-wbc-q2',
    'a',
    'Correct! With the transpose, τ1 = (−0.30)(20) + (0.20)(50) = 4.00 N·m and τ2 = (−0.10)(20) + (0.15)(50) = 5.50 N·m. These torques make the real leg apply the force of the virtual elements.',
    'Incorrect. Transpose the Jacobian first: the columns of J become the rows of the transpose. Then take the dot product of each row with F. Answer (−11.00, 11.50) is J F, without the transpose.'
  )">
  Check answer
</button>

<p id="mb-wbc-q2-feedback"></p>

---

##### Question 3: Phase-dependent activation

Why is a virtual height spring not applied through a leg in swing?

<label style="display: block;">
  <input type="radio" name="mb-wbc-q3" value="a"> Because the Jacobian of a swing leg is not defined
</label>
<label style="display: block;">
  <input type="radio" name="mb-wbc-q3" value="b"> Because a swing leg has nothing to push against, so the torques would only move the leg
</label>
<label style="display: block;">
  <input type="radio" name="mb-wbc-q3" value="c"> Because gravity does not act during swing
</label>
<label style="display: block;">
  <input type="radio" name="mb-wbc-q3" value="d"> Because the spring would be too stiff
</label>

<br>

<button
  type="button"
  onclick="checkMCQ(
    'mb-wbc-q3',
    'b',
    'Correct! A force reaches the body only through a leg in contact. The state machine therefore activates each element only through the legs on the ground.',
    'Incorrect. Ask through which legs a force on the body can actually be produced.'
  )">
  Check answer
</button>

<p id="mb-wbc-q3-feedback"></p>

---

##### Question 4: Costs and constraints

Which of the following is a cost of the whole-body controller, and not a constraint?

<label style="display: block;">
  <input type="radio" name="mb-wbc-q4" value="a"> The equations of motion
</label>
<label style="display: block;">
  <input type="radio" name="mb-wbc-q4" value="b"> No motion of the feet in contact
</label>
<label style="display: block;">
  <input type="radio" name="mb-wbc-q4" value="c"> The friction cones
</label>
<label style="display: block;">
  <input type="radio" name="mb-wbc-q4" value="d"> Tracking the desired acceleration of the swing foot
</label>

<br>

<button
  type="button"
  onclick="checkMCQ(
    'mb-wbc-q4',
    'd',
    'Correct! Tasks are preferences, traded against each other through the weights or the priorities. Physics and contact must hold exactly, so they are constraints.',
    'Incorrect. A constraint must hold whatever happens. Which of these can be partly sacrificed when tasks conflict?'
  )">
  Check answer
</button>

<p id="mb-wbc-q4-feedback"></p>

---

##### Question 5: Two models

Why does a humanoid use the single rigid body in its MPC, but the full model in its whole-body controller?

<label style="display: block;">
  <input type="radio" name="mb-wbc-q5" value="a"> Because the full model is only valid at low speed
</label>
<label style="display: block;">
  <input type="radio" name="mb-wbc-q5" value="b"> Because predicting the full model over a horizon is too expensive, while solving it for one instant is fast
</label>
<label style="display: block;">
  <input type="radio" name="mb-wbc-q5" value="c"> Because the single rigid body is more accurate
</label>
<label style="display: block;">
  <input type="radio" name="mb-wbc-q5" value="d"> Because the whole-body controller does not need the contact forces
</label>

<br>

<button
  type="button"
  onclick="checkMCQ(
    'mb-wbc-q5',
    'b',
    'Correct! The MPC must predict many steps ahead, which is affordable only with a reduced model. The whole-body controller solves for a single instant, a quadratic program small enough to solve at about 1 kHz with the full model.',
    'Incorrect. Compare what each layer computes: a prediction over a horizon, or a solution for the current instant.'
  )">
  Check answer
</button>

<p id="mb-wbc-q5-feedback"></p>

---

##### Question 6 (True/False): The model of virtual model control

Virtual model control needs the masses and inertias of the robot.

<label style="display: block;">
  <input type="radio" name="mb-wbc-q6" value="true"> True
</label>
<label style="display: block;">
  <input type="radio" name="mb-wbc-q6" value="false"> False
</label>

<br>

<button
  type="button"
  onclick="checkTrueFalse(
    'mb-wbc-q6',
    'false',
    'Correct! The Jacobian depends only on the geometry of the legs. This is the main advantage of the method, and also its limit when the legs are heavy.',
    'Incorrect. Look at what the Jacobian is computed from.'
  )">
  Check answer
</button>

<p id="mb-wbc-q6-feedback"></p>

</div>
</details>

---

## Using the full model: hybrid zero dynamics

Sections 3 to 5 plan on a reduced model and map the plan to the full robot. Hybrid zero dynamics (HZD) takes the opposite route: it designs the gait on the full model, and uses feedback to reduce the full model to a system small enough to analyse exactly. The reward is a proof that the gait is stable.

### Why point feet change everything

The methods of section 4.2 rest on the support polygon: a flat foot gives the robot an area over which to move its centre of pressure. A point foot reduces this area to a point, the ZMP criterion becomes vacuous (§ 8.2.3.2), and no ankle torque can act on the contact. During single support, the rotation of the whole robot about its stance foot has no actuator. The robot is **underactuated**, and the unactuated coordinate is the one that decides whether it falls. RABBIT, a planar biped with five links, four motors and point feet, was built to study exactly this situation (Figure 11).

<figure style="margin: 1.5rem auto; text-align: center;">

  <img
    src="{{ '/assets/images/locomotion/rabbit_robot.png' | relative_url }}"
    alt="Photograph of the RABBIT experimental biped robot: a planar five-link machine with two legs ending in point feet, no ankle joints, mounted on a circular guide."
    style="width: 34%; max-width: 250px; height: auto;">

  <figcaption style="max-width: 850px; margin: 0.5rem auto; font-size: 0.9rem; color: #4b5563;">
    <strong>Figure 11: RABBIT, a biped without feet.</strong>
    Five links, four motors at the hips and knees, and point contacts with the ground. The rotation of the robot about its stance foot is not actuated.
  </figcaption>

</figure>

The centroidal dynamics of section 3 state what the motors can still do. Written about the stance foot rather than the centre of mass, the angular momentum $\sigma$ of the robot changes only through gravity, since the contact force passes through the foot:

$$
\dot{\sigma} = m g \, x\_c ,
$$

where $x\_c$ is the horizontal position of the centre of mass relative to the stance foot, and $\sigma > 0$ means rotating forward. The motors cannot change $\sigma$ directly. They can only move the centre of mass, and thereby change how gravity acts on $\sigma$.

### Virtual constraints

HZD indexes the gait by a **phase variable** $\theta$, a quantity that increases monotonically during a step, typically the angle of the line from the stance foot to the hip. Every actuated joint is then prescribed as a function of $\theta$ rather than of time:

$$
\mathbf{y} = \mathbf{q}\_a - \mathbf{h}\_d(\theta) = \mathbf{0} ,
$$

where $\mathbf{q}\_a$ are the actuated joint angles and $\mathbf{h}\_d$ the desired shape of the gait. These are **virtual constraints**: relations between joints that a gear train could impose, imposed here by feedback. With one actuator per output, a feedback controller drives $\mathbf{y}$ to zero, for example by inverting the full dynamics and adding a PD term on $\mathbf{y}$, a form of feedback linearisation.

The difference from a trajectory is that the constraint contains no clock. A time-indexed controller that is pushed and falls behind its schedule fights to catch up. A phase-indexed controller continues the gait from where the robot actually is. The gait becomes a shape in the configuration space, traversed as fast as the dynamics allow.

### The zero dynamics

When $\mathbf{y} = \mathbf{0}$, every joint is a function of $\theta$, so the configuration of the whole robot is set by one number. What remains free is the **zero dynamics**, the motion along this one-dimensional shape. Its state is $(\theta, \sigma)$, and on the constraints the angular momentum is proportional to the phase velocity, $\sigma = \Lambda(\theta)\,\dot{\theta}$, with $\Lambda(\theta) > 0$ an effective inertia set by the virtual constraints.

These two equations can be integrated in closed form. With $\zeta = \tfrac{1}{2}\sigma^2$,

$$
\frac{d\zeta}{d\theta} = \sigma \frac{\dot{\sigma}}{\dot{\theta}} = \Lambda(\theta)\, m g\, x\_c(\theta) .
$$

Integrating over the step from $\theta^+$, just after the previous impact, gives $\zeta(\theta) = \zeta^+ - V(\theta)$, with

$$
V(\theta) = -\int\_{\theta^+}^{\theta} \Lambda(s)\, m g\, x\_c(s)\, ds .
$$

$V$ plays the role of a potential energy. It rises while the centre of mass is behind the stance foot, where gravity slows the robot, and falls once the centre of mass has passed over it. The step can be completed only if $\zeta^+ > V\_{max}$, the highest value of $V$ during the step: the robot must have enough momentum to pass over the stance foot.

### The impact and the return map

At the end of the step, the swing foot strikes the ground. The impact is instantaneous, it changes the velocities, and the legs exchange roles: the dynamics are hybrid, like those of the SLIP (§ 8.2.2.3). When the virtual constraints are designed to be preserved through the impact, the impact multiplies the angular momentum by a constant, $\sigma^+ = \delta\,\sigma^-$, with $0 < \delta < 1$ for a walking gait, since the impact dissipates energy. Sampling $\zeta$ once per step, just after each impact, gives the return map of § 8.2.3.4:

$$
\zeta\_{k+1} = \delta^2 \left( \zeta\_k - V^- \right) ,
$$

where $V^- = V(\theta^-)$ is the value of $V$ at the end of the step. Its fixed point is

$$
\zeta^\ast = -\frac{\delta^2\, V^-}{1 - \delta^2} .
$$

It exists if $V^- < 0$, that is, if the step releases more energy than it absorbs, and it is a valid gait if $\zeta^\ast > V\_{max}$. The derivative of the map is $\delta^2 < 1$, so the fixed point is always asymptotically stable. The impact removes a fixed fraction $1 - \delta^2$ of the kinetic energy, and the fall over the stance foot restores it. The stability of the gait reduces to two numbers that can be computed from the virtual constraints, before the robot takes a step.

### HZD in practice

The virtual constraints are designed offline, usually by an optimisation on the full model that searches for a periodic gait satisfying the torque and friction limits. Online, a controller enforces the constraints, and the gait follows. MABEL, a planar biped with compliant legs, walked and ran with this method (video below). Watch it fall forward and catch itself at every step: with point feet, there is nothing to balance on.

<div style="text-align: center;">
  <iframe
    width="700"
    height="394"
    src="https://www.youtube.com/embed/xlOwk6_xpWo"
    title="Biped Robot MABEL Runs Free!"
    frameborder="0"
    allowfullscreen>
  </iframe>
</div>

*Source: "Biped Robot MABEL Runs Free!," Michigan Robotics: Dynamic Legged Locomotion Lab, University of Michigan, YouTube ([youtube.com/watch?v=xlOwk6_xpWo](https://www.youtube.com/watch?v=xlOwk6_xpWo)).*

HZD has the strongest theoretical foundation of the methods on this page: it proves the existence and stability of a gait, handles underactuation and point feet directly, and indexes the gait by phase rather than time. Its limits are the price of that proof. It needs an accurate model, since the guarantee holds only for the model. It needs a reliable measurement of the phase variable. Designing virtual constraints is tractable for a planar biped with a few joints, and much harder for a three-dimensional humanoid. And the gaits are designed offline, so they are less easily changed online than an MPC.

<details class="exercise-accordion" markdown="1">

<summary>
  <span>Quiz 5 : Hybrid zero dynamics</span>
</summary>

<div class="exercise-accordion-content" markdown="1">

##### Question 1: Underactuation

A planar biped with point feet is in single support. Which quantity can its motors not change directly?

<label style="display: block;">
  <input type="radio" name="mb-hzd-q1" value="a"> The knee angle of the swing leg
</label>
<label style="display: block;">
  <input type="radio" name="mb-hzd-q1" value="b"> The angular momentum of the robot about its stance foot
</label>
<label style="display: block;">
  <input type="radio" name="mb-hzd-q1" value="c"> The angle between the two thighs
</label>
<label style="display: block;">
  <input type="radio" name="mb-hzd-q1" value="d"> The angle of the trunk relative to the stance thigh
</label>

<br>

<button
  type="button"
  onclick="checkMCQ(
    'mb-hzd-q1',
    'b',
    'Correct! The contact force passes through the point foot, so only gravity changes the angular momentum about it. The motors act on it only indirectly, by moving the centre of mass.',
    'Incorrect. All the joint angles are actuated. Look for the quantity whose rate of change contains no motor torque.'
  )">
  Check answer
</button>

<p id="mb-hzd-q1-feedback"></p>

---

##### Question 2: Phase instead of time

A walking robot is pushed backward and falls behind its nominal timing. How does a controller based on virtual constraints respond?

<label style="display: block;">
  <input type="radio" name="mb-hzd-q2" value="a"> It accelerates the joints to catch up with the schedule
</label>
<label style="display: block;">
  <input type="radio" name="mb-hzd-q2" value="b"> It continues the gait from the current value of the phase variable
</label>
<label style="display: block;">
  <input type="radio" name="mb-hzd-q2" value="c"> It restarts the step from the beginning
</label>
<label style="display: block;">
  <input type="radio" name="mb-hzd-q2" value="d"> It stops the robot until the timing is restored
</label>

<br>

<button
  type="button"
  onclick="checkMCQ(
    'mb-hzd-q2',
    'b',
    'Correct! The constraints contain no clock. The joints are set by where the robot is in its step, not by when.',
    'Incorrect. Look at the virtual constraints: which variable does the desired joint configuration depend on?'
  )">
  Check answer
</button>

<p id="mb-hzd-q2-feedback"></p>

---

##### Question 3: The fixed point

A gait has $\delta^2 = 0.8$ and $V^- = -2$ (in consistent units). What is the fixed point $\zeta^\ast$ of the return map?

<label style="display: block;">
  <input type="radio" name="mb-hzd-q3" value="a"> 1.6
</label>
<label style="display: block;">
  <input type="radio" name="mb-hzd-q3" value="b"> 2.5
</label>
<label style="display: block;">
  <input type="radio" name="mb-hzd-q3" value="c"> 8
</label>
<label style="display: block;">
  <input type="radio" name="mb-hzd-q3" value="d"> 10
</label>

<br>

<button
  type="button"
  onclick="checkMCQ(
    'mb-hzd-q3',
    'c',
    'Correct! ζ* = −0.8 × (−2) / (1 − 0.8) = 8. Check: 0.8 × (8 + 2) = 8, so the map returns the same value.',
    'Incorrect. Use ζ* = −δ² V⁻ / (1 − δ²), and check that the map returns the same value.'
  )">
  Check answer
</button>

<p id="mb-hzd-q3-feedback"></p>

---

##### Question 4: Convergence

For the same gait, the robot starts a step with $\zeta\_0 = 4$. What is $\zeta\_1$, and where does the sequence go?

<label style="display: block;">
  <input type="radio" name="mb-hzd-q4" value="a"> 4.8, converging to 8
</label>
<label style="display: block;">
  <input type="radio" name="mb-hzd-q4" value="b"> 3.2, converging to 0
</label>
<label style="display: block;">
  <input type="radio" name="mb-hzd-q4" value="c"> 6.0, diverging
</label>
<label style="display: block;">
  <input type="radio" name="mb-hzd-q4" value="d"> 4.0, staying constant
</label>

<br>

<button
  type="button"
  onclick="checkMCQ(
    'mb-hzd-q4',
    'a',
    'Correct! ζ1 = 0.8 × (4 + 2) = 4.8. The error to the fixed point shrinks by δ² = 0.8 at every step, from 4 to 3.2, so the gait converges to ζ* = 8, provided 4 > Vmax so that the first step is completed.',
    'Incorrect. Apply ζ(k+1) = δ² (ζk − V⁻) once, then compare the distances to the fixed point.'
  )">
  Check answer
</button>

<p id="mb-hzd-q4-feedback"></p>

---

##### Question 5 (True/False): The guarantee

A stability proof obtained with HZD holds on the real robot whatever the accuracy of its model.

<label style="display: block;">
  <input type="radio" name="mb-hzd-q5" value="true"> True
</label>
<label style="display: block;">
  <input type="radio" name="mb-hzd-q5" value="false"> False
</label>

<br>

<button
  type="button"
  onclick="checkTrueFalse(
    'mb-hzd-q5',
    'false',
    'Correct! The proof is about the model. Λ, V and δ are computed from it, so model errors change the fixed point and can invalidate it.',
    'Incorrect. Ask where the numbers of the return map come from.'
  )">
  Check answer
</button>

<p id="mb-hzd-q5-feedback"></p>

</div>
</details>

---

## One method per morphology

The number of legs on the ground decides which balance problem the controller faces, and therefore which model and method suit it. This section applies sections 3 to 6 to bipeds, quadrupeds and hexapods.

### Bipeds

A biped stands on one foot for most of a step, so its support polygon is a single foot, or a point for a robot without feet. Except in double support, walking is dynamically balanced, and balance is the central problem. The choice of method follows the feet and the task:

- **Flat feet, a robot that must not fall:** ZMP preview control with a stabiliser (section 4.2), with the capture point to choose a recovery step after a push (section 4.1).
- **Point feet, dynamic gaits:** hybrid zero dynamics (section 6), which treats the underactuation directly.
- **Humanoids with heavy limbs and several tasks:** MPC on a reduced or centroidal model for the motion of the centre of mass and the footholds, and whole-body control to compute the torques (sections 4.3 and 5.3).

### Quadrupeds

A trotting quadruped stands on two diagonal legs, so its support polygon is a line, and the trot is dynamically balanced (§ 8.2.3.2). A crawl, which lifts one leg at a time, keeps three legs on the ground and can be statically stable (§ 8.2.3.1). The legs of most quadrupeds are light compared with the body, which makes the single rigid body accurate enough:

- **Dynamic gaits:** convex MPC on the single rigid body, with the Jacobian transpose for the stance legs, Cartesian PD for the swing legs, and footholds from a foot placement law (sections 4.1, 4.3 and 5.1). This is the controller built in the programming exercise.
- **Several gaits with one controller:** the virtual leg turns a trot, a pace or a bound into a biped problem (section 4.1). In an MPC, the gait is only a contact schedule, and changing it changes which forces are allowed.
- **Slow walking on rough terrain:** a statically stable crawl, with footholds chosen on a map (section 8).

### Hexapods

A hexapod walking with a tripod gait always has three legs on the ground, and more in slower gaits. As long as the centre of mass projects inside the support polygon, it is statically stable at every instant (§ 8.2.3.1), and balance is rarely the limiting problem. Model-based control addresses other questions instead:

- **Force distribution.** With $n$ legs in contact, there are $3n$ unknown force components, but only six equations of equilibrium for the body. From three legs on, the forces are not unique, and an optimisation chooses them, for example to minimise the forces or to keep each one far inside its friction cone. This is the quadratic program of section 5.3 applied to a statically balanced robot.
- **Posture and terrain.** On uneven ground, virtual springs and dampers on the body (section 5.2) keep it level while the legs adapt to the terrain, and footholds are chosen on a map (section 8).
- **Gait coordination**, which the CPG of 8.4 and the reflexes of insects (8.1, Module 1, B.5) address more naturally than a model.

| | Biped | Quadruped | Hexapod |
|---|---|---|---|
| Legs in support | 1, briefly 2 | 2 (trot) to 3 (crawl) | 3 (tripod) or more |
| Balance | Dynamic | Dynamic or static | Static |
| Usual model | LIP, full model | Single rigid body | Statics of the body |
| Usual controllers | ZMP preview, capture point, HZD, MPC with whole-body control | MPC with $\mathbf{J}^T$, foot placement | Force distribution, posture control |

<details class="exercise-accordion" markdown="1">

<summary>
  <span>Exercise 2 (pen &amp; paper) : Choosing a controller for a robot</span>
</summary>

<div class="exercise-accordion-content" markdown="1">

#### Part A: Force distribution on a hexapod

A hexapod of weight $mg = 60$ N stands on a tripod: the front-left foot at $(0.2, 0.15)$ m, the middle-right foot at $(0, -0.15)$ m and the rear-left foot at $(-0.2, 0.15)$ m, in the horizontal plane. The centre of mass is at the origin, and the body is at rest. Consider only the vertical forces $f\_1$, $f\_2$, $f\_3$.

##### Question A1: Equilibrium

Write the three equations of static equilibrium, and solve them.

<details class="exercise-hint">
  <summary><strong>Solution</strong></summary>

  <div markdown="1">

The vertical forces balance the weight, and their moments about the centre of mass vanish:

$$
f\_1 + f\_2 + f\_3 = 60, \qquad
0.2 f\_1 - 0.2 f\_3 = 0, \qquad
0.15 f\_1 - 0.15 f\_2 + 0.15 f\_3 = 0 .
$$

Hence $f\_1 = f\_3$ and $f\_2 = f\_1 + f\_3$, so $f\_1 = f\_3 = 15$ N and $f\_2 = 30$ N. The middle leg, alone on its side, carries half the weight.

</div>
</details>

##### Question A2: Shifting the body

The body moves forward, so that the centre of mass is at $(0.05, 0)$ m. Recompute the forces.

<details class="exercise-hint">
  <summary><strong>Solution</strong></summary>

  <div markdown="1">

The moment equation about the lateral axis becomes $0.2 f\_1 - 0.2 f\_3 = 60 \times 0.05 = 3$, so $f\_1 - f\_3 = 15$. The other two equations are unchanged, so $f\_2 = 30$ N and $f\_1 + f\_3 = 30$ N. Hence $f\_1 = 22.5$ N and $f\_3 = 7.5$ N: the front leg takes the load that the rear leg gives up.

</div>
</details>

##### Question A3: Leaving the support polygon

Repeat with the centre of mass at $(0.25, 0)$ m. What does the result mean?

<details class="exercise-hint">
  <summary><strong>Solution</strong></summary>

  <div markdown="1">

Now $f\_1 - f\_3 = 60 \times 0.25 / 0.2 = 75$, with $f\_1 + f\_3 = 30$, so $f\_1 = 52.5$ N and $f\_3 = -22.5$ N. A negative force would require the ground to pull on the rear foot, which unilateral contact forbids (section 2). The centre of mass has left the tripod, and no set of contact forces can hold the robot: it tips forward.

</div>
</details>

##### Question A4: A fourth leg

A fourth foot is placed on the ground. How many solutions do the equilibrium equations have now, and how should the controller choose one?

<details class="exercise-hint">
  <summary><strong>Solution</strong></summary>

  <div markdown="1">

There are four unknowns and three equations, so infinitely many solutions. The controller chooses one by optimisation, for example by minimising $\sum\_i f\_i^2$, which spreads the load, or by keeping every force as far as possible inside its friction cone, subject to $f\_i \geq 0$. With the tangential forces included, this is the quadratic program of sections 4.3 and 5.3.

</div>
</details>

#### Part B: Designing the controller

For each robot, choose the model and the controller, place them in the layers of Figure 1, and name the main risk of your design.

##### Question B1: A humanoid in a factory

A 60 kg humanoid with flat feet carries boxes along a flat factory floor. It must never fall, and moves slowly.

<details class="exercise-hint">
  <summary><strong>Solution</strong></summary>

  <div markdown="1">

- **Model:** the LIP for walking, and the full model for the torques, since the arms and the boxes are heavy.
- **Controller:** ZMP preview control generates the motion of the centre of mass from planned footsteps (planner and balance layers). A stabiliser corrects the centre of pressure measured by the foot sensors. Whole-body control computes the torques that realise the walk while the hands hold the box.
- **Main risk:** an unexpected push larger than the stabiliser can absorb within the foot. The capture point should trigger a recovery step. The mass of the box must also be included in the model, or the plan will be wrong.

</div>
</details>

##### Question B2: A fast quadruped

A 12 kg quadruped with light legs must trot at 2 m/s on unknown ground, without cameras, and recover from pushes.

<details class="exercise-hint">
  <summary><strong>Solution</strong></summary>

  <div markdown="1">

- **Model:** the single rigid body, which is accurate for light legs.
- **Controller:** a foot placement law chooses the footholds from the measured velocity (section 4.1). Convex MPC computes the forces at the feet over a horizon, under friction constraints (balance layer). The Jacobian transpose maps them to torques, and Cartesian PD moves the swing legs (joint layer). A push is rejected because the next MPC solve starts from the disturbed state.
- **Main risk:** without vision, a step or a hole is detected only at contact. A foot that touches down early or late breaks the contact schedule, so the controller must detect contact from the legs and adapt the schedule.

</div>
</details>

##### Question B3: A running biped with point feet

A planar biped with point feet must run on a treadmill, and its designers want a proof that the gait is stable.

<details class="exercise-hint">
  <summary><strong>Solution</strong></summary>

  <div markdown="1">

- **Model:** the full model, since the proof requires it, with the impact and the flight phase.
- **Controller:** hybrid zero dynamics. Virtual constraints designed offline make every joint a function of the phase variable, and a feedback controller enforces them. The stability of the gait follows from the return map (section 6).
- **Main risk:** model errors. The proof holds for the model, so masses, inertias and the impact must be identified accurately, and the phase variable must be measured reliably.

</div>
</details>

</div>
</details>

---

## Terrain and perception

The controllers of sections 4 to 6 assume that the ground is there when the foot arrives. On flat ground this is safe, and a foothold can be moved continuously in any direction, as the foot placement laws do. On rubble, stairs or stepping stones, most of the surface cannot carry a foot: it is too steep, too small, too loose, or absent. The controller must then decide not only how to move, but where each foot may land, and the foothold becomes a discrete choice among a few viable candidates. This is the task of the planner layer of Figure 1, and it depends on the terrain map and on state estimation.

### A planning pipeline

The DARPA Learning Locomotion programme (2005 to 2009) studied this problem with LittleDog, a quadruped of about 3 kg with three motors per leg, point feet with force sensors, and an IMU. Several teams received identical robots and competed on software alone, so differences in performance came from planning and control. Locomotion over rough terrain was decomposed into a chain of sub-problems, each of which must work for the next to be meaningful:

1. **Terrain perception:** build a three-dimensional map of the ground.
2. **Foothold selection:** score candidate footholds on the map, by flatness, size, slope, distance from edges and reachability, and choose a sequence of footholds for the next steps.
3. **State estimation:** determine where the robot is on that map.
4. **Body trajectory:** generate the motion of the body and the swing legs that reaches each foothold, keeping a static stability margin over the feet already planted (§ 8.2.3.1).
5. **Tracking:** execute the motion, with compliant legs to absorb a foot that meets the rock slightly early or late.

The stages run at different rates, as in Figure 1 (Figure 12). In the LittleDog experiments, the map and the position of the robot came from a motion-capture system and a pre-scanned terrain, which isolated the planning problem from the perception problem.

<figure style="margin: 1.5rem auto; text-align: center;">

  <img
    src="{{ '/assets/images/locomotion/terrain_planning.png' | relative_url }}"
    alt="Flowchart of a quadruped terrain-planning system, grouped into four horizontal bands labelled offline, pre-processing once per trial, online once per footstep, and real-time at 100 hertz. Boxes run from expert foothold demonstration and terrain height map through foothold ranking, reward map generation, body path planning, footstep planning, pose finding, body and swing-leg trajectory generation, inverse kinematics and finally PD control with inverse dynamics."
    style="width: 100%; max-width: 820px; height: auto;">

  <figcaption style="max-width: 850px; margin: 0.5rem auto; font-size: 0.9rem; color: #4b5563;">
    <strong>Figure 12: A terrain-planning pipeline and the rates of its stages.</strong>
    The foothold ranking is learned offline from expert demonstrations, the terrain reward map is built once per trial, footholds and body motions are planned once per footstep, and only inverse dynamics and joint control run in real time.
  </figcaption>

</figure>

The video below shows LittleDog with such a pipeline, crossing rocks, steps and gaps.

<div style="text-align: center;">
  <iframe
    width="700"
    height="394"
    src="https://www.youtube.com/embed/nUQsRPJ1dYw"
    title="The latest version of the LittleDog Robot"
    frameborder="0"
    allowfullscreen>
  </iframe>
</div>

*Source: "The latest version of the LittleDog Robot," S. Schaal, Computational Learning and Motor Control Lab, University of Southern California, YouTube ([youtube.com/watch?v=nUQsRPJ1dYw](https://www.youtube.com/watch?v=nUQsRPJ1dYw)).*

### Maps and localisation

Foothold selection and body planning are only as good as the map and the state estimate. A foothold is chosen as a point on the map, but the leg is commanded relative to the robot. If the estimate of where the robot stands drifts by a few centimetres, the foot lands a few centimetres away from the chosen rock, which on rough terrain is the difference between rock and gap. This is why the early systems relied on motion capture and pre-built maps, and it identifies their main weakness: it was not known how gracefully their performance would degrade with the imperfect maps of onboard sensors.

Current systems address this from two directions. Onboard cameras and lidar build elevation maps of the terrain while the robot walks, and the footholds are constraints of an MPC rather than the output of a separate search. Controllers learned in simulation fall back on proprioception when vision fails, which is the subject of 8.5.

Planning makes the decisions explicit and inspectable, handles terrain where reactive methods fail, and imposes reachability and collision constraints naturally. Its costs are the need for accurate maps and localisation, the time taken by the search, which limits speed, and its poor fit to bipeds, which have too few contacts to remain statically balanced while the planner deliberates.

<details class="exercise-accordion" markdown="1">

<summary>
  <span>Quiz 6 : Terrain and perception</span>
</summary>

<div class="exercise-accordion-content" markdown="1">

A quadruped crosses a rocky field. Its perception system reports four candidate footholds within reach of the swing leg:

| Candidate | Surface | Size | Slope | Distance from the nominal foot position |
|---|---|---|---|---|
| A | Flat, solid rock | 8 cm | 3° | Far, at the edge of the workspace |
| B | Flat, solid rock | 7 cm | 5° | Close |
| C | Flat, solid rock | 12 cm | 32° | Close |
| D | Loose gravel | 20 cm | 2° | Close |

##### Question 1: Choosing a foothold

Which candidate should the planner select?

<label style="display: block;">
  <input type="radio" name="mb-ter-q1" value="a"> A, solid and nearly level
</label>
<label style="display: block;">
  <input type="radio" name="mb-ter-q1" value="b"> B, solid, nearly level and well inside the workspace
</label>
<label style="display: block;">
  <input type="radio" name="mb-ter-q1" value="c"> C, the largest solid surface
</label>
<label style="display: block;">
  <input type="radio" name="mb-ter-q1" value="d"> D, the largest and most level surface
</label>

<br>

<button
  type="button"
  onclick="checkMCQ(
    'mb-ter-q1',
    'b',
    'Correct! B is the only candidate that satisfies every criterion. A is at the edge of the workspace, C is too steep for the friction cone, and gravel cannot carry a load without shifting.',
    'Incorrect. A foothold must satisfy every criterion at once: solid surface, small slope, sufficient size and reachability.'
  )">
  Check answer
</button>

<p id="mb-ter-q1-feedback"></p>

---

##### Question 2: The edge of the workspace

Why is a foothold at the edge of the workspace of the leg risky?

<label style="display: block;">
  <input type="radio" name="mb-ter-q2" value="a"> No margin is left to correct the placement, and the leg is near a singularity, where it cannot regulate the force in some directions
</label>
<label style="display: block;">
  <input type="radio" name="mb-ter-q2" value="b"> The cameras cannot see that far
</label>
<label style="display: block;">
  <input type="radio" name="mb-ter-q2" value="c"> The foot touches down too softly
</label>
<label style="display: block;">
  <input type="radio" name="mb-ter-q2" value="d"> The ZMP necessarily leaves the support polygon
</label>

<br>

<button
  type="button"
  onclick="checkMCQ(
    'mb-ter-q2',
    'a',
    'Correct! If the body drifts, the planner can no longer adjust the foothold, and near full extension the Jacobian loses rank, as for the crouched walk of section 4.2.',
    'Incorrect. The problem is mechanical, not sensory. Think about the reach of the leg and about its Jacobian at full extension.'
  )">
  Check answer
</button>

<p id="mb-ter-q2-feedback"></p>

---

##### Question 3: Rates

In Figure 12, which stage runs in real time?

<label style="display: block;">
  <input type="radio" name="mb-ter-q3" value="a"> Foothold ranking
</label>
<label style="display: block;">
  <input type="radio" name="mb-ter-q3" value="b"> Body path planning
</label>
<label style="display: block;">
  <input type="radio" name="mb-ter-q3" value="c"> Inverse dynamics and joint control
</label>
<label style="display: block;">
  <input type="radio" name="mb-ter-q3" value="d"> Building the terrain reward map
</label>

<br>

<button
  type="button"
  onclick="checkMCQ(
    'mb-ter-q3',
    'c',
    'Correct! Only the layers close to the hardware run in real time. Deliberation runs once per footstep, once per trial or offline, which is the rate hierarchy of Figure 1.',
    'Incorrect. The stages that reason about the terrain run slowly. Look for the stage closest to the motors.'
  )">
  Check answer
</button>

<p id="mb-ter-q3-feedback"></p>

---

##### Question 4 (True/False): Localisation

If the terrain map is perfectly accurate, the state estimate of the robot no longer matters for foothold planning.

<label style="display: block;">
  <input type="radio" name="mb-ter-q4" value="true"> True
</label>
<label style="display: block;">
  <input type="radio" name="mb-ter-q4" value="false"> False
</label>

<br>

<button
  type="button"
  onclick="checkTrueFalse(
    'mb-ter-q4',
    'false',
    'Correct! The foothold is a point on the map, but the leg is commanded relative to the robot. An error in where the robot believes it stands becomes an error in where the foot lands.',
    'Incorrect. Ask in which frame the foothold is chosen, and in which frame the leg is commanded.'
  )">
  Check answer
</button>

<p id="mb-ter-q4-feedback"></p>

</div>
</details>

---

## Synthesis

Every method of this page answers the question of section 2, how much of the robot the model should keep, and fills one layer of Figure 1.

| Method | Model | Layer of Figure 1 | Guarantee | Main limitation |
|---|---|---|---|---|
| Raibert's controller | SLIP, in the design only | Balance | None | Tuned by hand, needs a flight phase |
| Capture point | LIP | Balance, footsteps | Stops the LIP in one step, within reach | Looks one step ahead |
| ZMP preview control | LIP (cart-table) | Planner, balance | ZMP inside the support, by construction | Flat feet, crouched gait |
| Convex MPC | Single rigid body | Balance | Constraints over the horizon | Needs an accurate model and tuned weights |
| Jacobian transpose, virtual model control | Kinematics | Whole-body, joint | None | Light legs, hand-designed elements |
| Whole-body control | Full rigid-body model | Whole-body | Constraints at each instant | Computation, accurate model |
| Hybrid zero dynamics | Full rigid-body model | All, designed offline | Stable gait, proved on the model | Few joints, offline design |
| Terrain planning | Geometry and statics | Planner | Feasible footholds, on the map | Accurate maps and localisation |

A real robot combines several of them: a planner chooses footholds, an MPC or a ZMP generator moves the centre of mass, a foot placement law corrects the footholds, and whole-body control or the Jacobian transpose computes the torques.

<details class="exercise-accordion" markdown="1">

<summary>
  <span>Quiz 7 : Synthesis</span>
</summary>

<div class="exercise-accordion-content" markdown="1">

##### Question 1: The kinematic model

Which method needs only a kinematic model of the robot?

<label style="display: block;">
  <input type="radio" name="mb-syn-q1" value="a"> ZMP preview control
</label>
<label style="display: block;">
  <input type="radio" name="mb-syn-q1" value="b"> Virtual model control
</label>
<label style="display: block;">
  <input type="radio" name="mb-syn-q1" value="c"> Hybrid zero dynamics
</label>
<label style="display: block;">
  <input type="radio" name="mb-syn-q1" value="d"> Convex MPC
</label>

<br>

<button
  type="button"
  onclick="checkMCQ(
    'mb-syn-q1',
    'b',
    'Correct! The Jacobian transpose depends only on the geometry of the legs. The other three predict or constrain accelerations, which requires masses and inertias.',
    'Incorrect. Look for the method whose only model appears in the Jacobian.'
  )">
  Check answer
</button>

<p id="mb-syn-q1-feedback"></p>

---

##### Question 2 (True/False): Point feet

The ZMP criterion is a useful test of balance for a quadruped trotting on point feet.

<label style="display: block;">
  <input type="radio" name="mb-syn-q2" value="true"> True
</label>
<label style="display: block;">
  <input type="radio" name="mb-syn-q2" value="false"> False
</label>

<br>

<button
  type="button"
  onclick="checkTrueFalse(
    'mb-syn-q2',
    'false',
    'Correct! Two point feet form a line, a support polygon of zero area, so the criterion says nothing. This is why trotting quadrupeds use MPC, and point-footed bipeds HZD.',
    'Incorrect. Recall § 8.2.3.2: what is the area of the support polygon of two point feet?'
  )">
  Check answer
</button>

<p id="mb-syn-q2-feedback"></p>

---

##### Question 3: No model at run time

Which method evaluates no dynamic model while the robot moves?

<label style="display: block;">
  <input type="radio" name="mb-syn-q3" value="a"> Raibert's controller
</label>
<label style="display: block;">
  <input type="radio" name="mb-syn-q3" value="b"> Convex MPC
</label>
<label style="display: block;">
  <input type="radio" name="mb-syn-q3" value="c"> Whole-body control
</label>
<label style="display: block;">
  <input type="radio" name="mb-syn-q3" value="d"> ZMP preview control
</label>

<br>

<button
  type="button"
  onclick="checkMCQ(
    'mb-syn-q3',
    'a',
    'Correct! Its three loops were designed with the SLIP in mind, but they run as tuned feedback laws. It is model-inspired rather than model-driven.',
    'Incorrect. Three of these solve an equation of the dynamics at every step. Which one only applies hand-tuned laws?'
  )">
  Check answer
</button>

<p id="mb-syn-q3-feedback"></p>

---

##### Question 4: A proof of stability

Which method can prove that a gait is stable, on its model?

<label style="display: block;">
  <input type="radio" name="mb-syn-q4" value="a"> Raibert's controller, because the SLIP is self-stable
</label>
<label style="display: block;">
  <input type="radio" name="mb-syn-q4" value="b"> Hybrid zero dynamics, through a scalar return map
</label>
<label style="display: block;">
  <input type="radio" name="mb-syn-q4" value="c"> Virtual model control, through the Jacobian transpose
</label>
<label style="display: block;">
  <input type="radio" name="mb-syn-q4" value="d"> Every model-based method, by definition
</label>

<br>

<button
  type="button"
  onclick="checkMCQ(
    'mb-syn-q4',
    'b',
    'Correct! Virtual constraints reduce the dynamics to one degree of freedom, whose return map can be computed and checked before the robot walks.',
    'Incorrect. Being model-based does not by itself prove anything. Which method reduces the gait to a map that can be analysed?'
  )">
  Check answer
</button>

<p id="mb-syn-q4-feedback"></p>

---

##### Question 5: Combining methods

A humanoid must walk while carrying a heavy box. Which combination suits it?

<label style="display: block;">
  <input type="radio" name="mb-syn-q5" value="a"> Raibert's controller alone
</label>
<label style="display: block;">
  <input type="radio" name="mb-syn-q5" value="b"> A reduced model for the centre of mass, with whole-body control for the torques
</label>
<label style="display: block;">
  <input type="radio" name="mb-syn-q5" value="c"> The Jacobian transpose of each leg alone
</label>
<label style="display: block;">
  <input type="radio" name="mb-syn-q5" value="d"> Terrain planning alone
</label>

<br>

<button
  type="button"
  onclick="checkMCQ(
    'mb-syn-q5',
    'b',
    'Correct! The reduced model, through ZMP preview control or an MPC, plans the motion of the centre of mass. Whole-body control accounts for the heavy arms and box, and resolves the conflict between walking and holding.',
    'Incorrect. The robot has heavy limbs and two tasks at once. Which layer handles both?'
  )">
  Check answer
</button>

<p id="mb-syn-q5-feedback"></p>

</div>
</details>

---

## Programming exercise

The exercise builds the controller of sections 3 to 5 on a simulated Unitree A1 quadruped in PyBullet: a gait scheduler, Raibert's foot placement, a convex MPC on the single rigid body, and the Jacobian transpose for the stance legs. You write the four parts that the page derives, then use the complete application to test what the page claims.

<details class="exercise-accordion" markdown="1">

<summary>
  <span>Programming Exercise 1 : Convex MPC locomotion on a quadruped</span>
</summary>

<div class="exercise-accordion-content" markdown="1">

##### Download the exercise files

Download the package, extract it, and keep every file in the extracted folder. Setup instructions and the experiments are in the `README.md` inside.

<a
  href="{{ '/assets/downloads/locomotion/Exercise_MPC.zip' | relative_url }}"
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

You need Python 3.9 or newer, with `numpy`, `scipy`, `osqp`, `pybullet` and `matplotlib`. Run `python run_mpc.py --solution` first: the robot should stand, trot, turn, side-step and recover from a push.

##### What's in the package

```text
Exercise_MPC/
├── run_mpc.py               the application: scenarios, keyboard driving, logging, plots
├── controller/
│   ├── gait.py              gait scheduler
│   ├── srb_model.py         TODO 1: single rigid body model
│   ├── convex_mpc.py        TODO 2: friction constraints (the QP is provided)
│   ├── foot_planner.py      TODO 3: foot placement
│   └── leg_control.py       TODO 4: stance torques (swing control provided)
├── env/                     PyBullet world and A1 robot interface
├── a1_description/          URDF and meshes of the A1
├── solutions/               reference solutions
└── requirements.txt
```

| TODO | Function | Concept |
|---|---|---|
| 1 | `continuous_dynamics` | The single rigid body (section 3) |
| 2 | `friction_constraints` | Unilateral contact and friction pyramid (sections 2 and 4.3) |
| 3 | `foothold` | Raibert's foot placement law (section 4.1) |
| 4 | `stance_torque` | $\boldsymbol{\tau}\_i = -\mathbf{J}\_i^T\mathbf{f}\_i$ (section 5.1) |

##### Experiments

The application runs five scenarios: a guided tour, a commanded trot, a sequence of pushes, blind walking over thin slabs, and driving with the keyboard. Command-line options change the gait, the friction of the ground and the friction assumed by the MPC, the mass of the model, the gain of the foot placement and the weights of the cost. Each run saves a figure of the velocity, the height and orientation, the forces of one foot against its friction bounds, and the solve time of the MPC. The `README.md` asks seven questions with these tools:

1. Does the steady velocity match the command, and which cost terms compete with it?
2. What does the velocity term of foot placement add to the MPC after a push?
3. What happens when the MPC assumes more friction than the ground provides?
4. How does an error in the mass of the model show up, and which layer would correct it?
5. Which behaviours do the weights change, and which constraints hold whatever the weights?
6. Why is a pace harder than a trot for this controller?
7. What happens when a foot meets an obstacle that the contact schedule does not expect?

</div>
</details>

---

## Conclusion

A legged robot moves its body only through the forces of its feet, so model-based control plans those forces on a model and maps them to the joints. The model is reduced where the controller must predict, as in foot placement, ZMP preview control and MPC, and complete where it must compute torques for heavy limbs, as in whole-body control. Hybrid zero dynamics instead keeps the full model throughout, in exchange for a proof of stability. The quality of every method is bounded by its model, its state estimate and its map, which motivates the learning-based methods of 8.5.

---

## References

- Chevallereau, C., Abba, G., Aoustin, Y., Plestan, F., Westervelt, E. R., Canudas-de-Wit, C., & Grizzle, J. W. (2003). RABBIT: A testbed for advanced control theory. IEEE Control Systems Magazine, 23, 57–79. [doi.org/10.1109/MCS.2003.1234651](https://doi.org/10.1109/MCS.2003.1234651)
- Di Carlo, J., Wensing, P. M., Katz, B., Bledt, G., & Kim, S. (2018). Dynamic locomotion in the MIT Cheetah 3 through convex model-predictive control. In IEEE/RSJ International Conference on Intelligent Robots and Systems (pp. 1–9). [doi.org/10.1109/IROS.2018.8594448](https://doi.org/10.1109/IROS.2018.8594448)
- Englsberger, J., Ott, C., Roa, M. A., Albu-Schäffer, A., & Hirzinger, G. (2011). Bipedal walking control based on capture point dynamics. In IEEE/RSJ International Conference on Intelligent Robots and Systems (pp. 4420–4427). [doi.org/10.1109/IROS.2011.6094435](https://doi.org/10.1109/IROS.2011.6094435)
- Full, R. J., & Koditschek, D. E. (1999). Templates and anchors: Neuromechanical hypotheses of legged locomotion on land. Journal of Experimental Biology, 202, 3325–3332. [doi.org/10.1242/jeb.202.23.3325](https://doi.org/10.1242/jeb.202.23.3325)
- Herzog, A., Righetti, L., Grimminger, F., Pastor, P., & Schaal, S. (2014). Balancing experiments on a torque-controlled humanoid with hierarchical inverse dynamics. In IEEE/RSJ International Conference on Intelligent Robots and Systems (pp. 981–988). [doi.org/10.1109/IROS.2014.6942678](https://doi.org/10.1109/IROS.2014.6942678)
- Herzog, A., Rotella, N., Mason, S., Grimminger, F., Schaal, S., & Righetti, L. (2016). Momentum control with hierarchical inverse dynamics on a torque-controlled humanoid. Autonomous Robots, 40, 473–491. [doi.org/10.1007/s10514-015-9476-6](https://doi.org/10.1007/s10514-015-9476-6)
- Kajita, S., Kanehiro, F., Kaneko, K., Fujiwara, K., Harada, K., Yokoi, K., & Hirukawa, H. (2003). Biped walking pattern generation by using preview control of zero-moment point. In IEEE International Conference on Robotics and Automation (pp. 1620–1626). [doi.org/10.1109/ROBOT.2003.1241826](https://doi.org/10.1109/ROBOT.2003.1241826)
- Kalakrishnan, M., Buchli, J., Pastor, P., Mistry, M., & Schaal, S. (2011). Learning, planning, and control for quadruped locomotion over challenging terrain. The International Journal of Robotics Research, 30, 236–258. [doi.org/10.1177/0278364910388677](https://doi.org/10.1177/0278364910388677)
- Klein, C. A., & Kittivatcharapong, S. (1990). Optimal force distribution for the legs of a walking machine with friction cone constraints. IEEE Transactions on Robotics and Automation, 6, 73–85. [doi.org/10.1109/70.88119](https://doi.org/10.1109/70.88119)
- Kolter, J. Z., Rodgers, M. P., & Ng, A. Y. (2008). A control architecture for quadruped locomotion over rough terrain. In IEEE International Conference on Robotics and Automation (pp. 811–818). [doi.org/10.1109/ROBOT.2008.4543305](https://doi.org/10.1109/ROBOT.2008.4543305)
- Orin, D. E., Goswami, A., & Lee, S.-H. (2013). Centroidal dynamics of a humanoid robot. Autonomous Robots, 35, 161–176. [doi.org/10.1007/s10514-013-9341-4](https://doi.org/10.1007/s10514-013-9341-4)
- Pratt, J., Carff, J., Drakunov, S., & Goswami, A. (2006). Capture point: A step toward humanoid push recovery. In IEEE-RAS International Conference on Humanoid Robots (pp. 200–207). [doi.org/10.1109/ICHR.2006.321385](https://doi.org/10.1109/ICHR.2006.321385)
- Pratt, J., Chew, C.-M., Torres, A., Dilworth, P., & Pratt, G. (2001). Virtual model control: An intuitive approach for bipedal locomotion. The International Journal of Robotics Research, 20, 129–143. [doi.org/10.1177/02783640122067309](https://doi.org/10.1177/02783640122067309)
- Raibert, M. H. (1986). *Legged Robots That Balance*. MIT Press.
- Raibert, M. H., Brown, H. B., & Chepponis, M. (1984). Experiments in balance with a 3D one-legged hopping machine. The International Journal of Robotics Research, 3, 75–92. [doi.org/10.1177/027836498400300207](https://doi.org/10.1177/027836498400300207)
- Raibert, M. H., Chepponis, M., & Brown, H. B. (1986). Running on four legs as though they were one. IEEE Journal on Robotics and Automation, 2, 70–82. [doi.org/10.1109/JRA.1986.1087044](https://doi.org/10.1109/JRA.1986.1087044)
- Sreenath, K., Park, H.-W., Poulakakis, I., & Grizzle, J. W. (2011). A compliant hybrid zero dynamics controller for stable, efficient and fast bipedal walking on MABEL. The International Journal of Robotics Research, 30, 1170–1193. [doi.org/10.1177/0278364910379882](https://doi.org/10.1177/0278364910379882)
- Vukobratović, M., & Borovac, B. (2004). Zero-moment point: Thirty five years of its life. International Journal of Humanoid Robotics, 1, 157–173. [doi.org/10.1142/S0219843604000083](https://doi.org/10.1142/S0219843604000083)
- Westervelt, E. R., Grizzle, J. W., Chevallereau, C., Choi, J. H., & Morris, B. (2007). *Feedback Control of Dynamic Bipedal Robot Locomotion*. CRC Press. [doi.org/10.1201/9781420053739](https://doi.org/10.1201/9781420053739)
- Westervelt, E. R., Grizzle, J. W., & Koditschek, D. E. (2003). Hybrid zero dynamics of planar biped walkers. IEEE Transactions on Automatic Control, 48, 42–56. [doi.org/10.1109/TAC.2002.806653](https://doi.org/10.1109/TAC.2002.806653)

---

## Credits

**Figures created for this course.** Figures 1, 2, 3, 5, 7 and 10 were drawn for this course. Figures 3 and 5 show simulations computed from the equations given on this page.

**Reproduced figures.** Figures 4, 6, 8, 9, 11 and 12 are cropped from Lecture 3 ("Overview of control approaches") of the **Legged Robots** course at EPFL by **Pr. Auke Ijspeert**, where they are reproduced from their original sources. The control architecture of Figure 1 follows the one of that lecture, itself adapted from the lectures of Marco Hutter (ETH Zurich).

**Videos.** The embedded videos are linked from their original sources, and each is credited beneath it.

**Programming exercise.** The robot interface (`quadruped.py`, `quadruped_motor.py`, `configs_a1.py`) comes from the exercise package of the Legged Robots course at EPFL, © 2022 Guillaume Bellegarda, EPFL, under the BSD 3-Clause licence. The A1 model is that of Unitree Robotics. The controller was written for this course.

We thank **Pr. Auke Ijspeert** (EPFL Biorobotics Laboratory) for making the Legged Robots course material available.

[Back to Top](#top)
