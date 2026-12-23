---
title: "11.9.1 Introduction and the Autonomous-Vehicle Landscape"
parent: "11.9 Deep Learning for Autonomous Vehicles"
grand_parent: "Chapter 11: Robot Learning"
has_children: false
nav_order: 1
layout: default
math: mathjax
chapter: 11
section: 9
publish: true
nav_exclude: false
---

<link rel="stylesheet" href="{{ '/assets/css/styles.css' | relative_url }}">
<link rel="stylesheet" href="{{ '/assets/css/DLAV/dlav-lesson.css' | relative_url }}">
<script defer src="{{ '/assets/js/DLAV/quiz.js' | relative_url }}"></script>
<script defer src="{{ '/assets/js/DLAV/numbering.js' | relative_url }}"></script>

<div class="dlav-lesson" data-number="{{ page.chapter }}.{{ page.section }}.{{ page.nav_order }}" markdown="1">

<a name="top"></a>
<a href="#top" id="back-to-top" title="Back to Top" aria-label="Back to top">🔝​</a>

# Introduction and the Autonomous-Vehicle Landscape

- Table of Contents
{:toc}

## Prerequisites

This lecture is introductory. A general idea of what a neural network is is enough to follow it.

---

## General Motivation

Every day, people walk, cycle and drive through busy streets, mostly without accidents. Part of the reason is that we constantly, and largely without noticing, predict what others are about to do. Cognitive science regards this ability to anticipate the future as a central part of intelligence ([Bubic et al., 2010](https://doi.org/10.3389/fnhum.2010.00025)). A vehicle that drives itself among people needs the same ability, together with a reliable perception of the scene and the judgement to act safely on what it perceives.

The goal behind autonomous driving is safe and effective mobility for all. However, despite decades of research and large investments, fully driverless vehicles still operate only in a limited number of cities and under restricted conditions. Today's systems tend to fail in two characteristic ways. First, they struggle with **rare events** that are missing or are underrepresented in their training data, such as an unusual vehicle, an animal or debris on the road. Second, they struggle to **read humans**: a pedestrian's posture, gaze or gesture often reveals their intention well before they move, but this information is subtle and easy to miss. On top of this, driving styles differ between cities and cultures, and weather and traffic density vary, so the data a system meets after deployment never quite matches the data it was trained on.

Deep learning has become the main tool for tackling these problems. Instead of writing a rule for every situation, we let networks learn representations of the scene from large amounts of driving data, and use them to detect objects, forecast motion and choose actions. Understanding how these representations are built is essential for deploying autonomous vehicles safely in the real world.

---

## What Is Autonomous Driving?

### Levels of Driving Automation

"Self-driving" is used for very different systems. To talk about them precisely, the industry uses the six **levels of driving automation** defined by the SAE J3016 standard. The levels describe who performs the driving task, and who is responsible when something goes wrong.

<figure>
<a href="{{ '/assets/images/DLAV/lecture1/sae-levels.png' | relative_url }}"><img src="{{ '/assets/images/DLAV/lecture1/sae-levels.png' | relative_url }}" alt="Six cards for SAE levels 0 to 5, each with a driver pictogram, a short description, and a bar showing whether the human or the system drives" width="900"></a>
<figcaption><strong>Figure 1.</strong> SAE levels of driving automation. Up to Level 2 the human monitors the driving environment; from Level 3 on, the system does. Redrawn after Synopsys, "The 6 Levels of Vehicle Autonomy Explained," 2025. Click to enlarge.</figcaption>
</figure>

The most important boundary lies between Levels 2 and 3:

- **Level 0, no automation.** The human does all the driving. The system can at most warn, for example beeping when the vehicle leaves the lane.
- **Level 1, driver assistance.** The system helps with steering *or* speed, one at a time. Adaptive cruise control is a typical example.
- **Level 2, partial automation.** The system controls steering *and* speed at the same time, but the human must supervise constantly and be ready to intervene at any moment. Most "autopilot" features on sale today are Level 2.
- **Level 3, conditional automation.** Under specific conditions the system drives and monitors the road itself. The human may look away, but must take over when the system asks.
- **Level 4, high automation.** The system drives *and* handles failures by itself, but only inside its operational design domain. If something goes wrong, it brings the car to a safe stop without needing a human. Driverless robotaxis in mapped city areas are Level 4.
- **Level 5, full automation.** The system drives everywhere and in all conditions in which a human could drive.

Levels 3 and 4 work only within their **operational design domain (ODD)**: the conditions a system is designed for, such as particular roads or city areas, weather, time of day and speed range.

The deep-learning methods in this course target Levels 4 and 5. There, the system must handle the full driving task, including rare and dangerous situations.


## The Autonomous-Vehicle Stack

### The Classical Pipeline

In the classical design, the driving task is decomposed into a **modular pipeline**, in which each module solves one well-defined sub-problem and passes its result to the next. This decomposition keeps the system interpretable, since every module can be developed and validated on its own.

<figure>
<a href="{{ '/assets/images/DLAV/lecture1/av-pipeline.png' | relative_url }}"><img src="{{ '/assets/images/DLAV/lecture1/av-pipeline.png' | relative_url }}" alt="Six cards connected left to right: sensing, localization and mapping, perception, prediction, planning, control" width="900"></a>
<figcaption><strong>Figure 2.</strong> The classical autonomous-vehicle pipeline. Information flows from the sensors to the actuators through a chain of specialised modules.</figcaption>
</figure>

The pipeline is complemented by several supporting modules. **Mapping** builds and maintains the maps on which localization and planning depend. **Simulation** and **evaluation** are used offline to test the stack on recorded and synthetic scenarios, while **safety monitoring** runs alongside it during operation and intervenes when a failure is detected.

The animations in this section all depict the same street scene. The ego vehicle (red) follows a slower car (grey) while another car (blue) approaches in the opposite lane, and a pedestrian (amber) is waiting at the edge of the road.

### Sensing

The sensing module forms the interface between the vehicle and the physical world. It acquires the raw measurements of all on-board sensors and prepares them for the rest of the stack. The sensors themselves are discussed in the section on sensors and data.

<figure>
<img src="{{ '/assets/images/DLAV/lecture1/block-sensing.gif' | relative_url }}" alt="Animation: the street scene enters the sensing block, which outputs camera images, a LiDAR point cloud, radar returns and GNSS/IMU signals" width="900">
<figcaption><strong>Figure 3.</strong> Sensing. Input: the physical world around the vehicle. Output: raw, time-stamped streams from every sensor.</figcaption>
</figure>

Beyond acquisition, the main responsibility of this module is consistency. Each stream has to be calibrated and time-stamped so that all measurements can be expressed in a common vehicle frame, because later modules combine data from different sensors and assume that they refer to the same place and the same instant.

The key methods are:

- **Calibration and synchronisation.** *Intrinsic* calibration models the internal geometry of each sensor, such as the focal length and lens distortion of a camera. *Extrinsic* calibration estimates where each sensor is mounted on the vehicle and how it is oriented, and hardware time-stamping aligns the streams in time.
- **Signal pre-processing.** Image signal processing converts the raw output of the camera sensor into usable images. LiDAR point clouds are *de-skewed* to compensate for the motion of the car during a single rotation of the scanner, and are then filtered.
- **Sensor health checks.** Noise, saturation and hardware faults are detected as early as possible, for example a camera saturated by direct sunlight, so that downstream modules know which measurements are reliable.

### Localization

Localization estimates the 6-DoF pose of the ego vehicle, that is, its position $(x, y, z)$ and its orientation in roll, pitch and yaw, together with its motion. The required accuracy is typically on the order of centimetres.

<figure>
<img src="{{ '/assets/images/DLAV/lecture1/block-localization.gif' | relative_url }}" alt="Animation: a GNSS estimate with a large uncertainty circle, a LiDAR scan and an HD map prior enter the localization block, which outputs the precise ego pose in the map" width="900">
<figcaption><strong>Figure 4.</strong> Localization. Input: GNSS / IMU, a LiDAR scan and the HD map prior. Output: the 6-DoF ego pose in the map.</figcaption>
</figure>

Satellite navigation alone does not meet this requirement. The error of a GNSS fix can reach several metres, which is comparable to the width of a lane, and it increases considerably in urban environments where buildings occlude and reflect the satellite signals. Localization therefore fuses several sources of information and, most importantly, matches the current sensor data against a prior map. Placing the vehicle precisely in the high-definition (HD) map also gives the other modules a shared frame of reference, in which the lanes, stop lines and traffic lights stored in the map coincide with what the sensors observe.

The key methods are:

- **Filtering and optimisation.** Kalman filters, particle filters and factor graphs fuse satellite, inertial and wheel-odometry measurements into a single consistent estimate of the pose and motion, along with its uncertainty.
- **Map matching.** The current LiDAR scan is registered against the prior map, and the pose that best aligns the two is taken as the estimate.
- **Learned localization.** In visual place recognition, a network recognises a previously visited place from camera images. This allows the vehicle to re-localize when it has lost track of its position or when the GNSS signal is unavailable.

### Perception

Perception converts raw sensor data into a structured representation of the scene around the vehicle. In practice, this means detecting the other road users, estimating how they move, recovering the layout of the road, and determining which parts of the surrounding space can safely be driven on. The result is the vehicle's working model of the world, which later modules build on.

<figure>
<img src="{{ '/assets/images/DLAV/lecture1/block-perception.gif' | relative_url }}" alt="Animation: a camera image and a LiDAR point cloud enter the perception block, which outputs a bird's-eye view with boxes around cars and the pedestrian, lane lines and free space" width="900">
<figcaption><strong>Figure 5.</strong> Perception. Input: calibrated camera and LiDAR data, plus the ego pose. Output: objects, lanes and free space in a bird's-eye view.</figcaption>
</figure>

Modern systems increasingly fuse the information from all cameras, the LiDAR and several past frames into a single bird's-eye-view (BEV) representation, a top-down grid centred on the vehicle. Perception is also the module in which deep learning first had a decisive impact on the stack.

The key methods are:

- **CNN backbones and segmentation.** Convolutional networks such as ResNet extract features from the images. Feature pyramid networks (FPN) make detection robust to large differences in object size, and encoder-decoder networks such as U-Net produce a prediction for every pixel.
- **Transformers and BEV.** Transformers are used to detect objects directly as a set (DETR) and to lift camera features into the bird's-eye view (Lift-Splat, BEVFormer), where they can be fused with LiDAR features, as in BEVFusion.
- **Open-vocabulary perception.** Models trained jointly on images and text, such as CLIP and vision-language models, can recognise objects outside the labelled training classes, which is particularly valuable for rare objects.

### Prediction

Perception describes the scene as it is at the current moment, but safe driving also depends on how that scene will evolve over the next few seconds. Prediction, also referred to as motion forecasting, addresses this by estimating the future trajectories of the agents around the vehicle.

These estimates cannot be reduced to a single trajectory per agent, because the intentions of other road users are not directly observable. A pedestrian waiting at the edge of the road may either begin to cross or wait for the vehicle to pass, and both outcomes are consistent with what the sensors observe. A useful predictor therefore represents several plausible futures for each agent and assigns each of them a probability, for instance 0.7 for crossing and 0.3 for waiting. This formulation is known as multimodal prediction, where each mode corresponds to a distinct behaviour the agent may follow.

<figure>
<img src="{{ '/assets/images/DLAV/lecture1/block-prediction.gif' | relative_url }}" alt="Animation: tracked agents with their past positions enter the prediction block, which outputs several possible future paths for the pedestrian and the cars, each with a probability" width="900">
<figcaption><strong>Figure 6.</strong> Prediction. Input: tracked agents, their history and the map. Output: several possible futures per agent, each with a probability.</figcaption>
</figure>

The key methods are:

- **Sequence models.** Recurrent networks (RNN, LSTM) and temporal convolutions encode the past trajectory of each agent and extrapolate it into the future.
- **Map- and interaction-aware models.** Because agents follow lanes and react to one another, these models reason jointly about the road and all agents. They typically use graph neural networks or transformers on a *vectorised* map, in which lanes are represented as polylines, with VectorNet, LaneGCN and Wayformer as well-known examples.
- **Multimodal generative forecasting.** Goal-based methods such as TNT first predict likely endpoints and then complete the path to each of them. Diffusion models instead sample many plausible trajectories from a learned distribution.

### Planning

Planning determines the behaviour of the ego vehicle. Its output is a **trajectory**, a path together with a speed profile, which has to be safe and comfortable, make progress toward the destination and comply with traffic rules. As the scene evolves over the planning horizon, the planner must also take the likely behaviour of the other agents into account.

<figure>
<img src="{{ '/assets/images/DLAV/lecture1/block-planning.gif' | relative_url }}" alt="Animation: the scene, the predicted futures of the other agents and the route goal enter the planning block, which outputs one trajectory for the ego vehicle that slows down and yields to the pedestrian" width="900">
<figcaption><strong>Figure 7.</strong> Planning. Input: the scene, the predicted futures and the route. Output: one safe trajectory for the ego vehicle.</figcaption>
</figure>

In the street scene considered here, the planner has to account for both possible futures of the pedestrian. Since crossing is the more likely outcome, it selects a trajectory that decelerates and yields.

The key methods are:

- **Classical planners.** Search-based planners explore a lattice of manoeuvres, for example with A\*, sampling-based planners generate many candidate trajectories and keep the best one, and optimisation-based planners solve for the trajectory directly. All of them minimise a hand-designed cost function that balances safety, comfort, progress and rule compliance.
- **Learned planners.** This family includes imitation learning from human driving data, neural motion planners that score candidate trajectories with a network, and differentiable planners that can be trained end-to-end together with the preceding modules.
- **Hybrid planners.** A network proposes candidate trajectories, and rule-based checks and costs make the final choice. This design combines the flexibility of learning with the guarantees of explicit rules and is widely used in practice.

### Control

Control converts the planned trajectory into steering, throttle and brake commands and uses real-time feedback to keep the vehicle on the plan.

<figure>
<img src="{{ '/assets/images/DLAV/lecture1/block-control.gif' | relative_url }}" alt="Animation: a planned path and speed profile enter the control block, which outputs steering, throttle and brake commands over time" width="900">
<figcaption><strong>Figure 8.</strong> Control. Input: the planned trajectory and speed profile. Output: steering, throttle and brake commands over time.</figcaption>
</figure>

A trajectory specifies *where* the vehicle should be at each moment, while the controller determines *how* to get there within the limits of the vehicle's dynamics. These limits arise from kinematic and dynamic constraints, such as the minimum turning radius and the maximum achievable deceleration, as well as from comfort requirements on acceleration and jerk. The controller operates at a high rate and continuously compensates for disturbances such as wind, road slope or tyre slip.

The key methods are:

- **Vehicle models.** The *kinematic bicycle model* represents the car by a single front and a single rear wheel and is accurate at low speed. *Dynamic* models additionally account for tyre forces and slip, which become important at higher speed.
- **Feedback and predictive control.** PID controllers act on the error between the planned and the actual state. Model predictive control (MPC) optimises the commands over a short future horizon while respecting limits on steering angle, acceleration and jerk.
- **Learned controllers.** Learned and hybrid controllers can capture dynamics that are difficult to model by hand, for instance tyre behaviour on wet or icy roads.

### Mapping

Mapping supports both localization and planning by building HD maps, precise and annotated maps of the road network. Beyond the geometry of the lanes, such a map records their topology, the positions of crossings, signs and traffic lights.

<figure>
<img src="{{ '/assets/images/DLAV/lecture1/block-mapping.gif' | relative_url }}" alt="Animation: LiDAR and camera points accumulated over several drives enter the mapping block, which outputs an HD map with lane centrelines, lane boundaries, a crosswalk and a stop line" width="900">
<figcaption><strong>Figure 9.</strong> Mapping. Input: LiDAR and camera data from many drives. Output: an HD map with lanes, boundaries and crossings.</figcaption>
</figure>

An HD map acts as a strong prior, so the vehicle does not have to infer from its sensors alone that a lane ends after an intersection or where it must stop at a red light. The difficulty is that the road network changes over time (e.g. through road works), and keeping maps up to date is costly. This is one of the reasons why recent systems construct part of the map *online*, from the vehicle's own sensor data.

The key methods are:

- **SLAM and offline HD-map pipelines.** Simultaneous localization and mapping (SLAM) aggregates the data of many drives into one accurate map, which is then annotated, partly by hand.
- **Online map construction.** BEV networks predict lanes and lane graphs on the fly from the current sensor data.
- **Vectorised semantic maps.** The map is represented as polylines and lane graphs, a format that learning-based models, such as the predictors above, can consume directly.

### Simulation

Simulation makes it possible to test the full stack on replayed and synthetic scenarios without any risk on public roads. Its most valuable use is to create rare and dangerous situations on demand, and to evaluate the stack on them in closed loop.

<figure>
<img src="{{ '/assets/images/DLAV/lecture1/block-simulation.gif' | relative_url }}" alt="Animation: a scenario with a map, agents and a scripted pedestrian crossing enters the simulation block, which outputs a closed-loop rollout with rendered camera views in which the ego vehicle reacts and stops" width="900">
<figcaption><strong>Figure 10.</strong> Simulation. Input: a scenario (map, agents, scripted events) and the AV stack under test. Output: a closed-loop rollout with rendered sensor data.</figcaption>
</figure>

In closed loop, the simulated world reacts to the decisions of the vehicle. When the ego vehicle brakes, for example, the vehicles behind it must also decelerate, and the interaction with the pedestrian develops differently. This distinguishes simulation from the replay of a recorded log, in which the world cannot respond to new decisions.

The key methods are:

- **Physics and game-engine simulators.** Simulators such as CARLA provide a 3D world in which scenarios can be generated and the stack can drive.
- **Generative sensor simulation.** Diffusion models and neural rendering produce realistic camera and LiDAR data, for example to show a recorded scene in rain or at night.
- **World models.** These learned models predict how the whole scene evolves in response to the actions of the ego vehicle.

### Evaluation

Evaluation measures the performance of each module as well as of the system as a whole, and verifies that good scores on recorded data actually translate into good driving.

<figure>
<img src="{{ '/assets/images/DLAV/lecture1/block-evaluation.gif' | relative_url }}" alt="Animation: predictions, plans and ground truth from logs and closed-loop drives enter the evaluation block, which outputs open-loop and closed-loop metrics, each compared with a required level and marked pass or fail" width="900">
<figcaption><strong>Figure 11.</strong> Evaluation. Input: predictions, plans, ground truth and logs. Output: metrics, benchmark scores, pass or fail.</figcaption>
</figure>

The relationship between the two is not straightforward. **Open-loop** evaluation compares the output of a module with the ground truth on recorded data, for example by measuring how close a predicted trajectory is to the path the agent actually took. **Closed-loop** evaluation instead lets the system drive, in simulation or on a test track, and measures the outcome. A planner may therefore achieve low open-loop errors and still perform poorly in closed loop, since small deviations accumulate once its own decisions determine the states it subsequently encounters.

The key methods are:

- **Open-loop metrics.** Detection quality is usually measured with the intersection over union (IoU) and the mean average precision (mAP), and forecasting quality with the average and final displacement errors (ADE, FDE), which are defined below.
- **Closed-loop metrics.** While the system drives in simulation, one records how often it collides, how far it progresses along the route, how smooth the ride is in terms of acceleration and jerk, and how often it violates traffic rules.
- **Benchmarks and test suites.** Public datasets with leaderboards make it possible to compare methods, while scenario-based safety tests check specific situations that the system must always handle.

Two of these metrics recur throughout the course and are therefore defined here. For detection, the overlap between a predicted box $B_p$ and the ground-truth box $B_g$ is measured by the **intersection over union**:

$$
\mathrm{IoU}(B_p, B_g) = \frac{\lvert B_p \cap B_g \rvert}{\lvert B_p \cup B_g \rvert}.
$$

An IoU of 1 corresponds to a perfect match and 0 to no overlap, and a detection is usually counted as correct above a threshold such as 0.5. For forecasting, the **average** and **final displacement errors** compare a predicted trajectory $\hat{\mathbf{y}}_1, \dots, \hat{\mathbf{y}}_T$ with the true one $\mathbf{y}_1, \dots, \mathbf{y}_T$ over $T$ future time steps:

$$
\mathrm{ADE} = \frac{1}{T}\sum_{t=1}^{T}\left\lVert \hat{\mathbf{y}}_t - \mathbf{y}_t \right\rVert_2,
\qquad
\mathrm{FDE} = \left\lVert \hat{\mathbf{y}}_T - \mathbf{y}_T \right\rVert_2 .
$$

ADE captures the average error along the whole horizon, whereas FDE captures the error at its end. For multimodal predictors, the minimum over the $K$ predicted futures is usually reported (minADE, minFDE), so that a predictor is not penalised for also proposing other plausible futures.

### Safety Monitoring

The last supporting module supervises the system while it runs. It watches for faults, such as a sensor failure or a software malfunction, and for situations in which perception reports high uncertainty about what it sees. It also detects out-of-ODD conditions, for instance heavy snow in a system designed for dry roads. When a problem is detected, the monitor overrides the plan with a minimal-risk manoeuvre, typically a safe stop, or hands control over to a human driver.

<figure>
<img src="{{ '/assets/images/DLAV/lecture1/block-safety-monitoring.gif' | relative_url }}" alt="Animation: the current plan, module outputs and health signals enter the safety monitor; when the pedestrian steps out, the monitor overrides the plan with a minimal-risk stop" width="900">
<figcaption><strong>Figure 12.</strong> Safety monitoring. Input: the plan, the module outputs and health signals. Output: pass, or a minimal-risk override.</figcaption>
</figure>

Safety monitoring is deliberately kept simpler than the modules it supervises, because a simple rule can be verified far more easily than, for instance, a large neural network.

The key methods are:

- **Safety filters.** These include rule-based collision checks and reachability analysis, which computes the set of states that other agents could reach within the next few seconds.
- **Redundancy.** Diverse backup planners and watchdog processes ensure that a single failure does not compromise the operation of the entire system.
- **Runtime assurance.** Methods from formal verification are applied continuously while the vehicle drives.

### Exercise 1: Open loop versus closed loop

A motion planner is trained by imitating human driving. On a test set of recorded drives, its planned trajectories are on average only 0.3 m away from what the human driver did. When the same planner drives in closed-loop simulation, it sometimes drifts slowly toward the lane edge and does not recover. How can both observations be true?

<details class="dlav-details" markdown="1">
<summary>Show answer</summary>

In open-loop evaluation, the planner always starts from a state that the *human* produced, so it only ever sees situations similar to its training data. In closed loop, the planner's own small errors change the next state: the car ends up slightly off-centre, a situation that rarely occurs in human driving data. The planner has never learned how to recover from it, so the error grows. This effect is called **covariate shift**, or compounding errors, and it is the main reason why open-loop scores must be confirmed in closed loop.
</details>

## Sensors and Data

### The Sensor Suite

A production autonomous vehicle carries a redundant set of sensors, arranged so that every direction around the vehicle is covered by more than one modality. Since each sensor measures a different physical quantity, each also has its own strengths and failure modes.

<figure>
<div class="dlav-figure-row">
<a href="{{ '/assets/images/DLAV/lecture1/sensor-suite.png' | relative_url }}"><img src="{{ '/assets/images/DLAV/lecture1/sensor-suite.png' | relative_url }}" alt="Top-down view of a car with the coverage areas of its sensors: a LiDAR ring around the car, cameras all around, long-range radar ahead, corner radars and short-range ultrasonic sensors" width="520"></a>
<a href="{{ '/assets/images/DLAV/lecture1/sensor-radar-chart.png' | relative_url }}"><img src="{{ '/assets/images/DLAV/lecture1/sensor-radar-chart.png' | relative_url }}" alt="Radar chart comparing radar, ultrasonic, camera and LiDAR on ten criteria: proximity detection, range, resolution, working in the dark, in bright light and in snow, fog or rain, colour and contrast, speed detection, sensor size and cost" width="600"></a>
</div>
<figcaption><strong>Figure 13.</strong> Left: placement and coverage of a typical sensor suite, seen from above. Right: qualitative comparison of four sensor types on a scale of 1 (poor) to 5 (good). No single sensor covers the whole chart, but together they do. Illustrative ratings.</figcaption>
</figure>

**Cameras** are mounted around the vehicle and together provide a surround view of the scene. They are inexpensive and offer high resolution, and they are the only sensors that capture appearance and colour, which makes them indispensable for reading lane markings, traffic signs and traffic lights. A single image, however, contains no direct measurement of depth, which therefore has to be inferred.

**LiDAR** (light detection and ranging), usually mounted on the roof, emits laser pulses and measures the time until they return. The result is a precise **3D point cloud** covering the full 360° around the vehicle. LiDAR operates independently of ambient light, but it is costly, provides no colour information, and its pulses are scattered by rain, fog and snow.

**Radar** emits radio waves and measures the **radial velocity** of objects directly through the Doppler effect. A long-range radar typically observes the road ahead, while corner radars cover the sides and the rear. Radar is robust to rain, fog and darkness, but its spatial resolution is coarse, so it reveals the presence and speed of an object but little about its shape.

**Ultrasonic sensors** cover only the immediate surroundings of the vehicle and are used mainly for low-speed manoeuvres such as parking. **Thermal cameras** detect emitted heat rather than visible light, which makes pedestrians and animals clearly visible at night. Their resolution is low, however, and they are less common in production vehicles.

In addition to these sensors, which observe the scene, the vehicle relies on several sources of information about its own state. Satellite navigation, the inertial measurement unit, wheel odometry and the HD map are combined to estimate the ego pose, as described in [Localization](#localization). The **vehicle CAN bus** provides the internal state of the vehicle in real time, including wheel speed, steering angle and the throttle and brake commands, on which both localization and control depend.

### Why Fuse Multiple Sensors?

| Sensor | Measures | Strengths | Limitations |
|---|---|---|---|
| Cameras | appearance | semantics, colour, texture | low light, no direct depth |
| LiDAR | geometry | accurate 3D shape and range | cost, adverse weather |
| Radar | velocity | Doppler speed, robust to weather | coarse resolution |

The strengths and failure modes of the sensors differ. A camera knows *what* an object is, a LiDAR knows exactly *where* it is, and a radar knows *how fast* it moves. Combining them through **sensor fusion** keeps perception reliable when any one modality is degraded. How to fuse them is a central design question, which we study in detail in the lecture on 3D perception: at the level of raw data, of learned features, or of final detections.

<div class="dlav-mcq" data-answer="c">
<p class="dlav-q">Check your understanding: at night, in thick fog, which sensor is most likely to still give a reliable measurement of how fast the car ahead is approaching?</p>
<label><input type="radio" name="dlav1-q1" value="a"> RGB camera</label>
<label><input type="radio" name="dlav1-q1" value="b"> LiDAR</label>
<label><input type="radio" name="dlav1-q1" value="c"> Radar</label>
<label><input type="radio" name="dlav1-q1" value="d"> Ultrasonic sensor</label>
<button type="button">Check answer</button>
<div class="dlav-result" aria-live="polite"></div>
<div class="dlav-explain">Radar. Radio waves pass through fog and do not need light, and the Doppler effect gives the relative speed directly. The camera suffers from darkness and fog, LiDAR returns are scattered by fog, and ultrasonic sensors only reach a few metres.</div>
</div>

## Why Autonomous Driving Is Hard

Despite the maturity of this architecture, fully driverless operation remains limited to well-defined operating conditions. The difficulties discussed in this section are properties of the driving problem itself rather than of any particular method, and they recur throughout the course.

### Long-Tail Scenarios

The majority of driving time is spent in a small number of common situations, such as following another vehicle or stopping at a traffic light. At the same time, there is a very large number of rare situations, for instance debris on a motorway, each of which occurs only occasionally.

<figure>
<a href="{{ '/assets/images/DLAV/lecture1/long-tail.png' | relative_url }}"><img src="{{ '/assets/images/DLAV/lecture1/long-tail.png' | relative_url }}" alt="Long-tailed curve of data per driving case: a tall head of common cases, such as car following, and a long flat tail of rare cases, such as an obstacle on the road" width="620"></a>
<figcaption><strong>Figure 14.</strong> The long tail of driving. A few common cases (the head) account for most of the data; a very large number of rare cases (the tail) each appear only rarely. Redrawn after W. Zhou et al., "Long-Tail Prediction Uncertainty Aware Trajectory Planning for Self-driving Vehicles," arXiv:2207.00788, 2022.</figcaption>
</figure>

A distribution of this kind is referred to as a **long tail**, and it poses two problems for learning-based systems. No dataset can contain every rare event that a vehicle will eventually encounter, and the rare events that are present appear too infrequently for a model to learn them reliably. Moreover, the tail is where failures tend to have the most severe consequences, so a model that is correct in the vast majority of situations may still fail in the cases that matter most for safety.

### Occlusion

Safety-relevant agents are frequently hidden behind other objects until shortly before an interaction, as when a pedestrian emerges from between two parked cars.

<figure>
<a href="{{ '/assets/images/DLAV/lecture1/occlusion.png' | relative_url }}"><img src="{{ '/assets/images/DLAV/lecture1/occlusion.png' | relative_url }}" alt="Top-down view: the ego vehicle's field of view is partly blocked by a parked van; a pedestrian about to cross stands in the occluded area behind it" width="600"></a>
<figcaption><strong>Figure 15.</strong> Occlusion. The parked van hides a pedestrian who is about to cross. Redrawn after A. Palffy, J. F. P. Kooij and D. M. Gavrila, "Occlusion aware sensor fusion for early crossing pedestrian detection," IEEE Intelligent Vehicles Symposium, 2019.</figcaption>
</figure>

Since no sensor can observe the space behind the van, the vehicle has to reason about what could be present in addition to what it observes. Attentive human drivers reduce their speed next to a row of parked cars for this reason. For an autonomous vehicle, the corresponding requirement is to represent unobserved space explicitly as *unknown* rather than *free*, and to plan with the possibility of a hidden agent in mind.

### Uncertainty

Both the perception of the scene and the future behaviour of other agents are **inherently uncertain**. Sensor measurements are noisy and often sparse, so that a distant pedestrian may be represented by only a handful of LiDAR points. Even with perfect perception, the future actions of other road users could not be known with certainty.

<figure>
<a href="{{ '/assets/images/DLAV/lecture1/uncertainty.png' | relative_url }}"><img src="{{ '/assets/images/DLAV/lecture1/uncertainty.png' | relative_url }}" alt="The ego vehicle behind a car whose exact position is uncertain; strategy 1 brakes behind it and risks a collision, strategy 2 changes lane early" width="700"></a>
<figcaption><strong>Figure 16.</strong> Planning under uncertainty. The positions of the surrounding vehicles are known only approximately, so the planner must compare strategies by their risk, not only by their best case. Redrawn after X. Tang et al., "Driving Environment Uncertainty-Aware Motion Planning for Autonomous Vehicles," Chinese Journal of Mechanical Engineering, vol. 35, 2022.</figcaption>
</figure>

A single point estimate conceals this risk. If perception reports the position of a vehicle without an indication of its confidence, the planner cannot distinguish a safe gap from a dangerous one. Well-designed systems therefore estimate uncertainty, for example as probabilities or covariances, and propagate it from perception through prediction to planning. Overconfident estimates are particularly problematic at high speed, where little time remains to correct a poor decision.

### Multi-Agent Interaction

Road users do not act independently of one another, since the behaviour of each agent **depends on the behaviour of the others**. Whether a driver allows another vehicle to merge depends on how that vehicle approaches, and the merging vehicle in turn adapts to what it expects the other driver to do.

<figure>
<a href="{{ '/assets/images/DLAV/lecture1/multi-agent-interaction.png' | relative_url }}"><img src="{{ '/assets/images/DLAV/lecture1/multi-agent-interaction.png' | relative_url }}" alt="Highway scene with observed past positions and forecast paths of several cars; one car merges and the cars around it must adapt" width="620"></a>
<figcaption><strong>Figure 17.</strong> Multi-agent interaction. The future paths of the agents are coupled: one car's merge changes what the others will do.</figcaption>
</figure>

Merging and yielding are therefore *joint* decisions. The futures of all agents are coupled, and the behaviour of a single agent cannot be predicted in isolation. The ego vehicle is part of this interaction as well, since its own plan affects the behaviour of the agents around it. Modelling these dependencies is one of the main motivations for the use of graph neural networks and transformers in prediction and planning.

### Safety and Interpretability

Deep neural networks achieve high accuracy on many perception and planning tasks, but their internal decision process remains largely opaque. When an end-to-end network initiates a braking manoeuvre, the action itself can be observed, whereas the properties of the input that caused it cannot be read directly from the model.

<figure>
<a href="{{ '/assets/images/DLAV/lecture1/interpretability.png' | relative_url }}"><img src="{{ '/assets/images/DLAV/lecture1/interpretability.png' | relative_url }}" alt="Top: a black-box end-to-end network maps a camera image to brake, with a question mark. Bottom: an interpretable model shows detected objects and predicted futures, and explains: the car slows down because a pedestrian is about to cross" width="640"></a>
<figcaption><strong>Figure 18.</strong> A black-box model and an interpretable model can make the same decision. Only the second shows the evidence behind it. Explanation format after J. Kim et al., "Textual Explanations for Self-Driving Vehicles," ECCV 2018 (BDD-X dataset); see also É. Zablocki et al., "Explainability of deep vision-based autonomous driving systems: Review and challenges," IJCV 2022.</figcaption>
</figure>

Identifying why a decision was made is nevertheless essential for debugging and for safety certification. A braking manoeuvre may, for example, have been triggered by a pedestrian or by a shadow of similar appearance, and the two cases call for entirely different corrective measures. Interpretable designs address this need by exposing intermediate representations, such as detected objects and predicted trajectories, and some systems additionally produce textual explanations of their decisions (Kim et al., 2018). Accuracy and interpretability are, however, frequently in tension, and the rare failure cases that are most relevant to safety are also the most difficult to anticipate and to verify.

### Distribution Shift

Models are trained on data collected in particular cities, seasons and sensor configurations, and are frequently deployed under different ones. A discrepancy between the conditions at training and at deployment is referred to as **distribution shift**.

<figure>
<a href="{{ '/assets/images/DLAV/lecture1/distribution-shift.png' | relative_url }}"><img src="{{ '/assets/images/DLAV/lecture1/distribution-shift.png' | relative_url }}" alt="Top: during training, in right-hand traffic on a dry road, the predicted path of an oncoming car matches its actual path. Bottom: at deployment, in left-hand traffic in the rain, the prediction is wrong and leads to a conflict. Other possible shifts: night, snow, a new LiDAR, new road layouts" width="640"></a>
<figcaption><strong>Figure 19.</strong> Distribution shift. A predictor trained in right-hand traffic on dry roads fails in left-hand traffic in the rain. Illustrative scenario; real shifts of this kind are studied with the Boston and Singapore splits of nuScenes (H. Caesar et al., CVPR 2020) and the Shifts dataset (A. Malinin et al., NeurIPS 2021 Datasets and Benchmarks).</figcaption>
</figure>

Such shifts range from subtle changes, such as a LiDAR model with a different number of beams, to substantial ones, such as a change from right-hand to left-hand traffic. Since data cannot be collected in advance for every condition a system may encounter, methods must **generalise** beyond their training distribution, or at least **detect** when they operate outside it and hand over to a safe fallback.

## Deep Learning and the Shift to Foundation Models

### Deep Learning Across the Stack

Learning-based methods are now used in nearly every module of the autonomous-vehicle stack. Their applications fall into three broad areas, which are discussed in turn below. The first concerns the perception of the current scene, the second the forecasting and planning of motion, and the third the use of large pretrained and generative models for scene reasoning and data generation.

### Perception

Deep learning had its earliest and most visible impact on perception, where most tasks can be formulated as recognising and localising structure in images or point clouds. **Object detection** localises the agents and objects in the scene and assigns each of them a class and a bounding box, either as a two-dimensional rectangle in the image or, in 3D detection, as a box in the world frame. **Semantic segmentation** describes the same scene at a finer granularity by assigning a class to every pixel of an image or to every point of a LiDAR scan, and *instance* segmentation additionally separates individual objects of the same class. The two tasks are complementary. Detection describes discrete objects compactly, whereas segmentation also covers extended regions such as the road surface or vegetation, which have no natural bounding box.

<figure>
<div class="dlav-figure-row">
<a href="{{ '/assets/images/DLAV/lecture1/object-detection.png' | relative_url }}"><img src="{{ '/assets/images/DLAV/lecture1/object-detection.png' | relative_url }}" alt="Left: 2D boxes around a car and a pedestrian in a camera image. Right: the same car and pedestrian as 3D boxes seen from above" width="640"></a>
<a href="{{ '/assets/images/DLAV/lecture1/segmentation.png' | relative_url }}"><img src="{{ '/assets/images/DLAV/lecture1/segmentation.png' | relative_url }}" alt="A street scene in which every pixel is coloured by its class: road, building, sky, car and pedestrian" width="560"></a>
</div>
<figcaption><strong>Figure 20.</strong> Left: object detection, with 2D boxes in the camera image and 3D boxes seen from above. Right: semantic segmentation, which assigns a class to every pixel.</figcaption>
</figure>

Two further tasks produce representations that are tailored to the needs of the planner. **Lane detection** identifies lane markings and road boundaries, including markings that are worn or partly occluded, and typically outputs them as curves that the planner can use directly. **Occupancy prediction** discretises the space around the vehicle into cells and estimates which of them are occupied. Unlike detection, it does not rely on a predefined set of classes, so unfamiliar obstacles such as debris still appear as occupied space. It also marks unobserved cells as *unknown*, which provides the explicit representation of occluded space discussed in the previous section.

<figure>
<div class="dlav-figure-row">
<a href="{{ '/assets/images/DLAV/lecture1/lane-detection.png' | relative_url }}"><img src="{{ '/assets/images/DLAV/lecture1/lane-detection.png' | relative_url }}" alt="Road in perspective view with the lane boundaries and lane divider detected as curves through fitted points" width="560"></a>
<a href="{{ '/assets/images/DLAV/lecture1/occupancy.png' | relative_url }}"><img src="{{ '/assets/images/DLAV/lecture1/occupancy.png' | relative_url }}" alt="Top-down grid around the ego vehicle in which cells are marked as occupied by vehicles, a pedestrian or buildings, or as occluded" width="560"></a>
</div>
<figcaption><strong>Figure 21.</strong> Left: lane detection, with lane boundaries and dividers fitted as curves through detected points. Right: occupancy prediction on a grid around the ego vehicle, in which occluded cells are marked as unknown.</figcaption>
</figure>

### Forecasting, Planning and Control

Learned forecasting and planning are closely coupled. **Motion forecasting** realises the prediction module with a network that estimates several possible future trajectories for each surrounding agent, together with their probabilities, as illustrated in Figure 6. **Learned planners** build directly on this output. A common design proposes a set of candidate trajectories for the ego vehicle and scores them with respect to safety, comfort and progress, assigning low scores to candidates that conflict with the forecast futures of other agents (Figure 7). Since the quality of a plan depends on the forecasts against which it is evaluated, recent approaches increasingly model the two components jointly rather than in isolation.

**End-to-end driving** takes this integration further and replaces the entire chain with a single network that maps sensor data directly to driving commands, without hand-designed interfaces between modules. Such networks are trained by imitation learning, which reproduces the behaviour of human drivers, or by reinforcement learning, which optimises a reward signal, typically in simulation. The absence of explicit interfaces avoids the loss of information between modules, but it also removes the intermediate outputs that make a modular system interpretable, a trade-off that is examined at the end of this section.

<figure>
<a href="{{ '/assets/images/DLAV/lecture1/end-to-end-control.png' | relative_url }}"><img src="{{ '/assets/images/DLAV/lecture1/end-to-end-control.png' | relative_url }}" alt="Camera images and a LiDAR point cloud, plus the ego pose, enter one network, which outputs steering, throttle and brake commands over time" width="900"></a>
<figcaption><strong>Figure 22.</strong> End-to-end control: a single network maps camera images and LiDAR data directly to steering, throttle and brake commands.</figcaption>
</figure>

### Scene Reasoning and Synthetic Data

The third area addresses the long tail of driving from two complementary directions. **Vision-language models** (VLMs) combine an image encoder with a large language model and can describe a scene, answer questions about it and explain decisions in natural language. Their main promise lies in the common-sense knowledge acquired from very large amounts of web data, which may help in rare situations that no dedicated driving module was designed to handle.

<figure>
<a href="{{ '/assets/images/DLAV/lecture1/scene-reasoning.png' | relative_url }}"><img src="{{ '/assets/images/DLAV/lecture1/scene-reasoning.png' | relative_url }}" alt="A camera image and questions enter a vision-language model, which answers in words: what matters in the scene, what the pedestrian will do, and what the ego car should do" width="900"></a>
<figcaption><strong>Figure 23.</strong> Scene reasoning with a vision-language model: questions and answers at the level of perception, prediction and planning.</figcaption>
</figure>

**Generative models and simulators**, on the other hand, make such situations available during training and testing. By varying the weather, the time of day or the occurrence of rare events, they turn a single recorded scene into many training examples, including hazardous situations that could not be recorded safely on public roads. Whereas VLMs bring prior knowledge to rare situations at inference time, generative data synthesis increases how often these situations appear in the training data.

<figure>
<a href="{{ '/assets/images/DLAV/lecture1/simulation-synthetic-data.png' | relative_url }}"><img src="{{ '/assets/images/DLAV/lecture1/simulation-synthetic-data.png' | relative_url }}" alt="A scenario with a map, agents and a scripted pedestrian crossing enters a simulator or generative model, which outputs the same scene by day, at night, in rain, and as LiDAR data" width="900"></a>
<figcaption><strong>Figure 24.</strong> Simulation and synthetic data: one scenario rendered under different conditions.</figcaption>
</figure>

### From Modular Pipelines to Foundation Models

The applications above can be placed within two broader views of how an autonomous driving system should be designed, which are contrasted in Figure 25.

<figure>
<a href="{{ '/assets/images/DLAV/lecture1/modular-pipeline.png' | relative_url }}"><img src="{{ '/assets/images/DLAV/lecture1/modular-pipeline.png' | relative_url }}" alt="Four cards connected in a chain: perception, prediction, planning, control" width="640"></a>
<a href="{{ '/assets/images/DLAV/lecture1/foundation-models.png' | relative_url }}"><img src="{{ '/assets/images/DLAV/lecture1/foundation-models.png' | relative_url }}" alt="Four cards connected in a chain: multimodal understanding, reasoning, action generation, closed-loop feedback, with a dashed feedback arrow from the last card back to the first" width="640"></a>
<figcaption><strong>Figure 25.</strong> Top: the traditional view, a modular pipeline. Bottom: the emerging view, foundation models with jointly learned, multimodal representations and closed-loop feedback.</figcaption>
</figure>

The **traditional view** corresponds to the modular pipeline described earlier in this lecture. Its modules are designed separately and communicate through explicit interfaces, such as lists of bounding boxes, trajectories or cost maps. This structure makes the system interpretable and allows each module to be tested independently. Its weaknesses stem from the same interfaces. Errors propagate along the chain, so that an object missed by perception cannot be recovered by the planner, and each interface discards information, since downstream modules receive only what the upstream module chose to report.

The emerging view replaces the hand-designed interfaces with **jointly learned, multimodal representations**. A single large model, or a small number of them, processes images, other sensor data and in some cases language, reasons about the scene and generates actions. Three families of foundation models are central to this shift.

- **Vision-language models (VLMs)** jointly process images and text.
- **Vision-language-action models (VLAs)** extend VLMs with the ability to output driving actions.
- **World models** learn to predict how a scene evolves over time and can be used for both planning and simulation.

These models are more capable, particularly in rare situations where common-sense knowledge is beneficial, but they are also more difficult to interpret and verify, which relates directly to the challenges discussed in the previous section. A large part of current research, and of this course, aims to combine the strengths of both views, namely the capability of learned representations and the safety guarantees of explicit structure.

<div class="dlav-mcq" data-answer="a,c">
<p class="dlav-q">Check your understanding: which of these are disadvantages of a classical modular pipeline compared to an end-to-end model? (Select all that apply.)</p>
<label><input type="checkbox" name="dlav1-q2" value="a"> An error in an early module cannot be corrected by later modules.</label>
<label><input type="checkbox" name="dlav1-q2" value="b"> Its intermediate outputs cannot be inspected.</label>
<label><input type="checkbox" name="dlav1-q2" value="c"> Information is lost at the hand-designed interfaces between modules.</label>
<label><input type="checkbox" name="dlav1-q2" value="d"> Its modules cannot be tested independently.</label>
<button type="button">Check answer</button>
<div class="dlav-result" aria-live="polite"></div>
<div class="dlav-explain">Errors propagate down the chain, and each interface passes on only part of the information. The other two options are advantages of the modular pipeline: its intermediate outputs (boxes, trajectories) can be inspected, and each module can be tested on its own.</div>
</div>

## Next in the Course

The next lecture begins with perception and introduces the convolutional networks on which most current driving perception systems are still based.

## Credits

This section is based on the lecture material of the EPFL master's course *Deep Learning for Autonomous Vehicles* (Prof. Alexandre Alahi, VITA laboratory, EPFL).

<!-- TODO (author): add your name and affiliation, as in the other lessons: "This course page was created by ..., funded by IEEE RAS." -->

All figures were drawn for this course. Where a figure is redrawn after a published one, the source is given in its caption.

## Resources

The papers, datasets and further reading related to this lecture are listed below, grouped by topic.

<details class="dlav-details" markdown="1">
<summary>Show resources</summary>

**Standards**

- SAE International, [J3016: Taxonomy and Definitions for Terms Related to Driving Automation Systems for On-Road Motor Vehicles](https://www.sae.org/standards/content/j3016_202104/) (2021 version, free download; revised again in 2026).

**Datasets and simulators**

- [nuScenes](https://www.nuscenes.org/): H. Caesar et al., "nuScenes: A multimodal dataset for autonomous driving," CVPR 2020. [arXiv:1903.11027](https://arxiv.org/abs/1903.11027)
- [Waymo Open Dataset](https://waymo.com/open/)
- [Argoverse 2](https://www.argoverse.org/)
- [KITTI Vision Benchmark Suite](https://www.cvlibs.net/datasets/kitti/)
- [CARLA](https://carla.org/): A. Dosovitskiy et al., "CARLA: An Open Urban Driving Simulator," CoRL 2017. [arXiv:1711.03938](https://arxiv.org/abs/1711.03938)
- A. Malinin et al., "Shifts: A Dataset of Real Distributional Shift Across Multiple Large-Scale Tasks," NeurIPS 2021 Datasets and Benchmarks. [arXiv:2107.07455](https://arxiv.org/abs/2107.07455)

**Methods mentioned in this lecture**

- Perception: K. He et al., "Deep Residual Learning for Image Recognition" (ResNet), CVPR 2016 [arXiv:1512.03385](https://arxiv.org/abs/1512.03385); T.-Y. Lin et al., "Feature Pyramid Networks for Object Detection," CVPR 2017 [arXiv:1612.03144](https://arxiv.org/abs/1612.03144); O. Ronneberger et al., "U-Net: Convolutional Networks for Biomedical Image Segmentation," MICCAI 2015 [arXiv:1505.04597](https://arxiv.org/abs/1505.04597); N. Carion et al., "End-to-End Object Detection with Transformers" (DETR), ECCV 2020 [arXiv:2005.12872](https://arxiv.org/abs/2005.12872); J. Philion and S. Fidler, "Lift, Splat, Shoot," ECCV 2020 [arXiv:2008.05711](https://arxiv.org/abs/2008.05711); Z. Li et al., "BEVFormer," ECCV 2022 [arXiv:2203.17270](https://arxiv.org/abs/2203.17270); Z. Liu et al., "BEVFusion," ICRA 2023 [arXiv:2205.13542](https://arxiv.org/abs/2205.13542); A. Radford et al., "Learning Transferable Visual Models From Natural Language Supervision" (CLIP), ICML 2021 [arXiv:2103.00020](https://arxiv.org/abs/2103.00020).
- Prediction: J. Gao et al., "VectorNet," CVPR 2020 [arXiv:2005.04259](https://arxiv.org/abs/2005.04259); M. Liang et al., "Learning Lane Graph Representations for Motion Forecasting" (LaneGCN), ECCV 2020 [arXiv:2007.13732](https://arxiv.org/abs/2007.13732); H. Zhao et al., "TNT: Target-driveN Trajectory Prediction," CoRL 2020 [arXiv:2008.08294](https://arxiv.org/abs/2008.08294); N. Nayakanti et al., "Wayformer," ICRA 2023 [arXiv:2207.05844](https://arxiv.org/abs/2207.05844).

**Further reading**

- A. Bubic, D. Y. von Cramon and R. I. Schubotz, "Prediction, cognition and the brain," Frontiers in Human Neuroscience, vol. 4, 2010. [doi:10.3389/fnhum.2010.00025](https://doi.org/10.3389/fnhum.2010.00025)

**Papers behind the figures**

- W. Zhou et al., "Long-Tail Prediction Uncertainty Aware Trajectory Planning for Self-driving Vehicles," 2022. [arXiv:2207.00788](https://arxiv.org/abs/2207.00788)
- A. Palffy, J. F. P. Kooij and D. M. Gavrila, "Occlusion aware sensor fusion for early crossing pedestrian detection," IEEE Intelligent Vehicles Symposium, 2019. [doi:10.1109/IVS.2019.8814065](https://doi.org/10.1109/IVS.2019.8814065)
- X. Tang et al., "Driving Environment Uncertainty-Aware Motion Planning for Autonomous Vehicles," Chinese Journal of Mechanical Engineering, vol. 35, 2022. [doi:10.1186/s10033-022-00790-5](https://doi.org/10.1186/s10033-022-00790-5)
- J. Kim et al., "Textual Explanations for Self-Driving Vehicles," ECCV 2018. [arXiv:1807.11546](https://arxiv.org/abs/1807.11546)
- É. Zablocki et al., "Explainability of deep vision-based autonomous driving systems: Review and challenges," IJCV 2022. [arXiv:2101.05307](https://arxiv.org/abs/2101.05307)

</details>

---

[Back to top](#top)

</div>
