---
title: 2.4 Tactile Perception 
parent: "Chapter 2: Sensing in Robotics"
has_children: false
nav_order: 4
layout: numbered
author: Mael Studer, Aude Billard (EPFL)
chapter: 2
section: 4
---

<!-- Link external JavaScript file -->
<script src="../questions.js"></script>

<!-- Back-To-Top Button -->
<a name="top"></a>
<a href="#top" id="back-to-top" title="Back to Top">🔝​</a>

<!-- Style definitions -->
<style>

  .goal-title {
    /* Text */
    font-weight: bold;
    font-style: normal;
    color: #0053d9ff;
  }
  .goal-window {
    /* Layout */
    display: inline-block;
    margin: 0.6em auto 0.3em auto; /* vertical spacing */
    padding: 0.6em 1.4em; /* inner spacing */
    /* Border and shape */
    border-left: 4px solid #0053d9ff;
    /* Text */
    color: #053838;
  }

  .window-title {
    /* Text */
    font-weight: bold;
    font-style: normal;
    text-align: left;
  }

  .note-window {
    /* Layout */
    max-width: 600px;
    margin: 3em 0 3em auto;
    padding: 0.6em 1.4em;
    /* Border and shape */
    border-right: 4px solid #999;
    border-radius: 10px 0 0 10px;
    /* Background */
    background: #f5f5f5;
    /* Text */
    color: #717171ff;
    font-size: 0.8em;
  }

  .quiz-btn {
    /* Layout */
    display: inline-block;
    margin: 2em auto 1.5em auto;
    padding: 0.55em 1.2em;
    /* Border and shape */
    border: 1px solid #f0bf1fff;
    border-radius: 5px;
    /* Background */
    background: #ffffff;
    box-shadow: 0 2px 8px rgba(186, 115, 2, 0.08);
    /* Text */
    color: #dfb21dff;
    font-weight: 700;
    text-decoration: none;
    cursor: pointer;
    user-select: none;
  }
  .quiz-btn:hover {
    background: #f9efcfff;
  }
  .quiz-btn:active {
    transform: translateY(1px);
    box-shadow: 0 1px 4px rgba(186, 115, 2, 0.08);
  }
  .quiz-details {
    margin: 1em 0;
    text-align: center;
  }
  .quiz-details > *:not(summary) {
    text-align: left;
  }
  .quiz-details > summary {
    list-style: none;
  }
  .quiz-details > summary::-webkit-details-marker {
    display: none;
  }
  .quiz-details > summary .quiz-label::after {
    content: " (tap to show)";
    font-weight: 700;
  }
  .quiz-details[open] > summary .quiz-label::after {
    content: " (tap to hide)";
    font-weight: 700;
  }
  .quiz-window {
    /* Layout */
    margin: 0 auto 0 auto; /* space below button */
    padding: 0.6em 1.4em;
    /* Border and shape */
    border: 1px solid #333;
    border-radius: 5px;
    background: #f8f9fa
  }
  .quiz-question-text {
    /* Layout */
    margin-bottom: 0.6em;
    /* Text */
    font-weight: 600;
    color: #333;
  }

  .section-title {
    /* Layout */
    margin: 2em 0 1.6em 0;
    padding: 0.6em 1em;
    /* Border and shape */
    border: 1px solid #ddd;
    border-radius: 10px;
    /* Background */
    background: #fafafa;
    /* Text */
    font-weight: 700;
  }
  .section-label {
    font-weight: 700;
    color: #4F3DDB;
    margin-right: 0.4em;
  }

  .solution-btn {
    /* Layout */
    display: inline-block;
    margin: 0.4em 0 0.4em 1.2em;
    /* Border & shape */
    border-radius: 6px;
    /* Background */
    background: transparent;
    /* Text */
    color: #2e7d32;
    font-weight: 600;
    font-size: 0.95em;
    cursor: pointer;
    user-select: none;
  }
  .solution-btn:hover {
    text-decoration: underline;
  }
  .solution-details > summary .solution-label::before {
    content: "▶ ";
    font-size: 1.2em;
  }
  .solution-details[open] summary .solution-label::before {
    content: "▼ ";
    font-size: 1.2em;
  }
  .solution-details > summary .solution-label::after {
    content: " (tap to show)";
    font-weight: 400;
  }
  .solution-details[open] > summary .solution-label::after {
    content: " (tap to hide)";
  }
  .solution-details > summary {
    list-style: none;
  }
  .solution-details > summary::-webkit-details-marker {
    display: none;
  }
  .solution-window {
    /* Layout */
    margin: 0.6em 0 1em 0;
    padding: 0.6em 1em;
    /* Border */
    border-left: 4px solid #2e7d32;
    /* Background */
    background: #f6fbf7;
    /* Text */
    color: #2b2b2b;
  }

  .optional-btn {
    /* Layout */
    display: inline-block;
    margin: 0.6em 0 0.6em 0;
    /* Shape */
    border-radius: 6px;
    /* Background */
    background: transparent;
    /* Text */
    color: #555555;
    font-weight: 600;
    font-size: 0.95em;
    cursor: pointer;
    user-select: none;
  }
  .optional-btn:hover {
    text-decoration: underline;
  }
  .optional-details summary .optional-label::before {
    content: "▶ ";
    font-size: 1.2em;
  }
  .optional-details[open] > summary .optional-label::before {
    content: "▼ ";
    font-size: 1.2em;
  }
  .optional-details > summary .optional-label::after {
    content: " (optional)";
    font-weight: 400;
    color: #777777;
  }
  .optional-details[open] > summary .optional-label::after {
    content: " (tap to hide)";
  }
  .optional-details > summary {
    list-style: none;
  }
  .optional-details > summary::-webkit-details-marker {
    display: none;
  }
  .optional-window {
    /* Layout */
    margin: 0.6em 0 1em 0;
    padding: 0.6em 1em;
    /* Border */
    border-left: 4px solid #000000;
    /* Background */
    background: #f2f2f2;
    /* Text */
    font-size: 0.95em;
  }

</style>

# Tactile Perception (in Robotics)

- Table of Contents
{:toc}

## Prerequisites

- Read [Sensors and Sensing]({{ '/docs/chap2_sensing/new-sensors-for-robotics' | relative_url }}) page
- Basics of electrical circuits (resistance, capacitance, voltage-divider, etc.)
- Basics of optics (internal reflection)
- Basics of mechanics (normal and shear stress)

## General Motivation

**Tactile Perception** tells the robot *where* and *how* that contact is happening. This page focuses on the **fine-grained, localized information** acquired at the contact interface, in opposition to global interaction information seen in [Force Perception]({{ '/docs/chap2_sensing/force_perception' | relative_url }}).

Below are two illustrations and explanations of the two main interaction categories in which tactile perception is used in robotics: **manipulation** and **exploration**.

- During **manipulation**, the robot senses the object and adapts its actions to **control** it accordingly. Object manipulation is essential in fields like industrial robotics. In tasks like dexterous **grasping**, tactile perception is used to estimate the grasp force applied by the robotic hand, to prevent damaging the object or slipping. More about grasping can be found on its dedicated page [here]({{ '/docs/chap7_manipulation/grasping' | relative_url }}).  

<div style="text-align: center;">
  <video width="640" controls>
    <source src="{{ '/assets/videos/tactile_perception/manipulation_ex.mp4' | relative_url }}" type="video/mp4">
    Your browser does not support the video tag.
  </video>
  <div><sub><i>
    Robotic Hand manipulating a Champagne Glass
    (<a href="https://doi.org/10.1109/TRO.2023.3280028">F. Khadivar and A. Billard, TRO 2023</a>)
  </i></sub></div>
</div>

*Key points of the video:*  
A robotic hand manipulates a **water-filled champagne glass**. As the hand tilts the glass, the moving water changes the internal mass distribution, creating disturbances during manipulation. Using **tactile sensors at the fingertips**, the robotic fingers adapt their movement and contact forces to control the glass despite these disturbances. In the end of the sequence, a larger motion causes the water to spill.  

- During **exploration**, the robot performs movements to **discover unknown properties** of an object, without the objective of directly controlling it. Touch can be used to determine material properties such as **softness**, **surface texture**, **shape**, **temperature** or sometimes even the **friction coefficient**. For example, it is possible to determine whether an object is stiff or compliant, smooth or rough.

<div style="text-align: center;">
  <video width="640" controls>
    <source src="{{ '/assets/videos/tactile_perception/exploration_ex.mp4' | relative_url }}" type="video/mp4">
    Your browser does not support the video tag.
  </video>
  <div><sub><i>
    Humanoid Robot performs Shape Detection
    (<a href="https://doi.org/10.1109/ICRA.2014.6907804">N. Sommer, M. Li and A. Billard, ICRA 2014</a>)
  </i></sub></div>
</div>

*Key points of the video:*  
A **humanoid robot** explores different objects by moving its fingers along their surface, trying to **identify** them through touch. First it explores a bottle, then a jar, a telephone handset and finally a glass. Tactile sensors at the robot’s fingertips provide **contact information** as the fingers slide over the object. These contact points are accumulated into a noisy point cloud, which is then used to **reconstruct an approximate shape** of the object. This type of tactile exploration is useful in situations where **vision is unavailable**, for example due to bad lighting conditions.  

---

## Course Content

Now that we have seen in what situations robots need tactile feedback, we can dive into how it is implemented. The tactile sensors are mounted directly at the robot’s **contact surface** with the object (illustrated below).

<figure style="text-align: center;">
  <img src="{{ site.baseurl }}{{ '/assets/images/tactile_perception/extrinsic_sensor.jpg' }}"
       width="530"
       alt="Location of tactile sensors on a robot arm">
  <figcaption>
    <sub><i>
      Figure 1: Location of tactile sensors on a robot arm
      (<a href="https://doi.org/10.1038/s44172-025-00407-4" target="_blank">K. Junge and J. Hughes, Commun Eng 2025</a>)
    </i></sub>
  </figcaption>
</figure>

<div class="goal-window">
  <div class="goal-title">Summary</div>
  <!--
  <strong>Tactile sensing</strong> measures stress or <strong>pressure distributions over a surface</strong> rather than at a single point. It relies on an array of sensing elements, forming what can be thought of as an <strong>electronic skin</strong>. Because multiple contact points are available, tactile sensing can detect slippage and precise contact location. 
  REVIEW: Tactile sensing can also rely on individual sensing elements.
  Arrays enable spatially distributed measurements but are not a
  necessary condition for tactile sensing or slip detection. -->
  <strong>Tactile sensing</strong> <span style="color: magenta;">can measure local contact quantities or</span> <strong>pressure distributions over a surface</strong>. It <span style="color: magenta;">often</span> relies on an array of sensing elements, forming what can be thought of as an <strong>electronic skin</strong>. <span style="color: magenta;">Depending on the sensing technology,</span> tactile sensing can detect slippage and precise contact location.
</div>

This page is separated into the following sections:

- **Section 2.4.3.1: Tactile Sensing Technologies**  
  Overview of the main physical sensing principles.

- **Section 2.4.3.2: Comparison of Tactile Sensing Technologies**  
  Comparative overview of the covered sensing technologies.

- **Section 2.4.3.3: Advanced Tactile Sensing**  
  Presentation of flexible and stretchable tactile sensors.

- **Section 2.4.3.4: Difficulties of Tactile Sensing**  
  Discussion of hardware challenges in large sensor arrays.

---

### Tactile Sensing Technologies

This section presents the following tactile sensing technologies:

- Resistive / piezoresistive sensors  
- Capacitive sensors  
- Piezoelectric sensors  
- Optical sensors  
- Magnetism-based sensors  

Let's begin with **resistive tactile** sensors.

#### A) Resistive / Piezoresistive Sensors

On this page we will distinguish two types of resistive tactile sensors:

- **Resistive:** Sensors designed to determine the **contact location** on a surface.
- **Piezoresistive:** Sensors designed to measure the **contact force or pressure**.

We will first take a closer look at **resistive** tactile sensors and see how they can be used to localize contact on a surface.

<h4 class="section-title">
  <span class="section-label">Resistive sensors</span>
  Determination of contact location
</h4>

We start with **single-strip resistive sensors** to understand the working principle of resistive tactile sensing. We then extend this concept to a more complete version: **the multi-strip resistive sensor**.

*1) Single-strip resistive sensors:*  

Resistive tactile sensors are composed of **two thin sheets coated with a resistive material**, positioned one on top of the other. In the figure below, the first resistive layer is shown in green and the second in grey. 

These layers are separated by **microscopic spacer elements** (often microspheres), which keep them **electrically isolated** when no pressure is applied. These spacers are represented by the black dots in the figure.

When an object presses onto the sensor surface, the applied pressure **locally** brings the two resistive layers into contact. This creates an **electrical connection** at the point of touch, allowing the sensor to detect the location.

<figure style="text-align: center;">
  <img src="{{ site.baseurl }}{{ '/assets/images/tactile_perception/single-strip-resistive-sensor1.png' }}"
       width="300px"
       alt="Analog resistive strip sensor schematic">
  <figcaption>
    <sub><i>
      Figure 2: Schematic of single-strip resistive touch sensing
      (<a href="https://link.springer.com/chapter/10.1007/978-94-007-0579-1_5">Tactile Sensing Technologies, Springer</a>)
    </i></sub>
  </figcaption>
</figure>

To determine the **contact location** on the sensor surface, the **x- and y-coordinates** of the touch point must be extracted. This is achieved by **alternating** the roles (active vs. passive) of the two resistive layers.

The measurement procedure follows these key steps:

<div style="margin-left: 1.6em;">
  <ol>
    <li><strong>Layer activation:</strong> The first resistive layer is activated by applying a <strong>uniform voltage gradient</strong> across its length.</li>
    <li><strong>Hi-Z state:</strong> The second resistive layer is placed in a <strong>Hi-Z</strong> (high-impedance) configuration. Because it draws no current, it does <strong>not</strong> disturb the <strong>voltage distribution</strong> along the active layer.</li>
    <li><strong>Voltage transfer:</strong> During contact, the physical connection between the sheets forms a <strong>measurement node</strong>. The voltage at the specific contact point on the active layer is transferred onto the passive layer.</li>
    <li><strong>Coordinate calculation:</strong> The voltage measured at the output of the passive layer correlates linearly with the contact location. This value is used to compute the <strong>corresponding coordinate</strong> (x or y).</li>
  </ol>
</div>

The roles of the active and passive layers are then swapped. In practice, the controller switches at a **high frequency** between x- and y-measurements, providing a response time (often 10 ms or faster) that is imperceptible to a human user.

Both measurement states are illustrated in the figure below. Panel (a) shows the first state, where the green layer is active and the grey layer is in a Hi-Z state. <!-- The applied **voltage gradient**, indicated as $V_x$, decreases uniformly along the length of the active layer. REVIEW: The voltage decreases linearly along the uniform resistive layer, resulting in a constant voltage gradient. -->
<span style="color: magenta;">The <strong>voltage</strong> decreases linearly from $V_x$ to zero along the length of the active layer.</span> 

Similarly, panel (b) illustrates the second state where the roles are swapped.

<figure style="text-align: center;">
  <img src="{{ site.baseurl }}{{ '/assets/images/tactile_perception/single-strip-resistive-sensor2.png' }}"
       width="540px"
       alt="Measurement procedure of single-strip resistive touch sensors">
  <figcaption>
    <sub><i>
      Figure 3: Measurement procedure of single-strip resistive touch sensors. (a) Active x-layer, (b) Active y-layer 
      (<a href="https://link.springer.com/chapter/10.1007/978-94-007-0579-1_5">Tactile Sensing Technologies, Springer</a>)
    </i></sub>
  </figcaption>
</figure>

To compute the **contact location**, we need to have a look at the equivalent electrical circuit of the resistive layers, as illustrated in panel (a) below. We define $R_{x1}, R_{x2}$ and $R_{y1}, R_{y2}$ as the **resistive segments** formed between the contact point and the boundaries of the respective layers. Note that in the resting state, the layers are physically separated and the circuit lines do not intersect.

Panels (b) and (c) show the equivalent circuits when the layers are alternatingly activated. The physical contact introduces an equivalent **touch resistance** ($R_{touch}$) at the junction.

<figure style="text-align: center;">
  <img src="{{ site.baseurl }}{{ '/assets/images/tactile_perception/single-strip-resistive-sensor3.png' }}"
       width="540px"
       alt="Equivalent electrical circuit of single-strip resistive touch sensors">
  <figcaption>
    <sub><i>
      Figure 4: Equivalent electrical circuit of single-strip resistive touch sensors. (a) Initial equivalent circuit during no touch, (b) Touch while active x-layer, (c) Touch while active y-layer
      (<a href="https://link.springer.com/chapter/10.1007/978-94-007-0579-1_5">Tactile Sensing Technologies, Springer</a>)
    </i></sub>
  </figcaption>
</figure>

In ideal conditions (assuming no current is drawn by the Hi-Z passive layer), the measured output voltage behaves as a standard **voltage divider**. The simplified expressions for the output voltages are:

$$
V_{x,\text{out}} = \frac{R_{x2}}{R_{x1} + R_{x2}} \, V_x
$$

$$
V_{y,\text{out}} = \frac{R_{y2}}{R_{y1} + R_{y2}} \, V_y
$$

Where $V_{x,\text{out}}$ and $V_{y,\text{out}}$ are the measured voltages used to calculate the coordinates of the touch.

<details class="optional-details" markdown="1">
  <summary class="optional-btn">
    <span class="optional-label">Going deeper: Formula in non-ideal conditions</span>
  </summary>

  <div class="optional-window">
    <p>
      In a real-world circuit, the passive layer is never <i>infinitely</i> resistive. A small amount of current may flow through the measurement terminal, meaning we must consider the <strong>load resistance</strong> ($R_L$).
    </p>

    <p>
      Consider the equivalent electrical circuit shown in panel (b) of the previous figure. The total resistance seen from the contact point toward the measurement terminal is defined as:
      \[ R_L = R_{touch} + R_{y1} \text{ (or } R_{y2}\text{)} + R_{Hi\text{-}Z} \]
      where $R_{Hi\text{-}Z}$ represents the impedance at the measuring terminal. 
    </p>

    <p>
      For the opposite measurement state, $R_L$ is defined similarly by swapping the respective layer resistances (replace $R_{yi}$ by $R_{xi}$).
    </p>

    <!--
    <p>
      Under these non-ideal conditions, the actual output voltage expressions are:
    </p>
    <p>
      \[ V_{x,\text{out}} = \frac{R_{x2} R_L}{R_{x1} R_L + R_{x2} R_L + R_{x1} R_{x2}} V_x \]
      \[ V_{y,\text{out}} = \frac{R_{y2} R_L}{R_{y1} R_L + R_{y2} R_L + R_{y1} R_{y2}} V_y \]
    </p>
    REVIEW: The original equations give the voltage at the contact node. The measured terminal voltage must additionally account for the voltage drop across the touch resistance and the passive layer resistance. -->
    <p>
      Under these non-ideal conditions, the actual output voltage expressions are:
    </p>
    <p>
      \[ V_{x,\text{out}} = \frac{R_{x2} {\color{magenta}R_{Hi\text{-}Z}}}{R_{x1} R_L + R_{x2} R_L + R_{x1} R_{x2}} V_x \]
      \[ V_{y,\text{out}} = \frac{R_{y2} {\color{magenta}R_{Hi\text{-}Z}}}{R_{y1} R_L + R_{y2} R_L + R_{y1} R_{y2}} V_y \]
    </p>

    <p>
      When the impedance at the measuring terminal ($R_{Hi\text{-}Z}$) is very high, $R_L$ becomes much larger than the layer resistances ($R_{x1}, R_{x2}$). In this mathematical limit, the $R_{x1}R_{x2}$ term in the denominator becomes negligible, <span style="color: magenta;">the ratio $R_{Hi\text{-}Z}/R_L$ approaches unity</span>, which reduces the formula back to the simplified formula used in the main text.
    </p>

  </div>
</details>

---

<div class="quiz-question-text">
  Exercise 1: Contact localization with a single-strip resistive sensor
</div>

<!--
A single-strip resistive sensor of total length $L = 100\ \text{mm}$ is energised with a voltage $V_x = 5\ \text{V}$.  

REVIEW: Use explicit thin spaces so the units stay on the same line as the values.
-->
A single-strip resistive sensor of total length $L = 100{\color{magenta}\,\text{mm}}$ is energised with a voltage $V_x = 5{\color{magenta}\,\text{V}}$.  

<div style="margin-left: 1.2em;">
<!--
  <p>
    <strong>1)</strong> The measured output voltage is \(V_{x,\text{out}} = 2.3\ \text{V}\).<br>
    Compute the x-coordinate of the touch point (distance from the left boundary).
  </p>
  <p>
    <strong>2)</strong> The contact point is located at \(x = 70\ \text{mm}\) from the left boundary.<br>
    Compute the expected output voltage \(V_{x,\text{out}}\).
  </p>
  <p>

REVIEW: Use explicit thin spaces so the units stay on the same line as the values.
-->
  <p>
    <strong>1)</strong> The measured output voltage is \(V_{x,\text{out}} = 2.3{\color{magenta}\,\text{V}}\).<br>
    Compute the x-coordinate of the touch point (distance from the left boundary).
  </p>
  <p>
    <strong>2)</strong> The contact point is located at \(x = 70{\color{magenta}\,\text{mm}}\) from the left boundary.<br>
    Compute the expected output voltage \(V_{x,\text{out}}\).
  </p>
  <p>
    <strong>3)</strong> What output voltage is expected if the contact occurs exactly at the center of the sensor?
  </p>
  <p>
    <em>Hint:</em> the resistance is proportional to length (\(R_{x1} \propto x\)).
  </p>
</div>


<details class="solution-details" markdown="1">
  <summary class="solution-btn">
    <span class="solution-label">Solution</span>
  </summary>

  <div class="solution-window">

  <!-- ===================== PART 1 ===================== -->
  <p><strong>1) Determine the x-coordinate of the contact location</strong></p>

  <p>
    As mentioned, the resistance is proportional to length for a
    <strong>uniform</strong> resistive strip. Therefore we have:
  </p>
  <ul>
    <li>\( R_{x1} \propto x \)</li>
    <li>\( R_{x2} \propto L - x \)</li>
  </ul>

  <p>
    We can replace these expressions in the formula seen above:
  </p>
  <p>
    \[
    V_{x,\text{out}} = \frac{R_{x2}}{R_{x1} + R_{x2}} \, V_x
    = \frac{L - x}{L} \, V_x
    \]
  </p>

  <p>
    Solving for \(x\):
  </p>
  <p>
    \[
    x = L - L \frac{V_{x,\text{out}}}{V_x}
    \]
  </p>

  <p>
    Inserting numerical values (\(L = 0.1\,\text{m}\), \(V_x = 5\,\text{V}\), \(V_{x,\text{out}} = 2.3\,\text{V}\)):
  </p>
  <p>
    \[
    x = 0.1 - 0.1 \cdot \frac{2.3}{5}
    = \boxed{0.054 \, \text{m}}
    \]
  </p>

  <p>
<!--
    <strong>Answer:</strong>
    the contact is located at \(x = 54\ \text{mm}\) from the left boundary.
  </p>

REVIEW: Use explicit thin spaces so the units stay on the same line as the values.
-->
    <strong>Answer:</strong>
    the contact is located at \(x = 54{\color{magenta}\,\text{mm}}\) from the left boundary.
  </p>

  <hr>

  <!-- ===================== PART 2 ===================== -->
  <p><strong>2) Predict the output voltage</strong></p>

  <p>
    We again start from the voltage divider relation:
  </p>
  <p>
    \[
    V_{x,\text{out}} = \frac{L - x}{L}\, V_x
    \]
  </p>

  <p>
    Inserting numerical values (\(L = 100\,\text{mm}\), \(x = 70\,\text{mm}\), \(V_x = 5\,\text{V}\)):
  </p>
  <p>
<!--
    \[
    V_{x,\text{out}} = \frac{100 - 70}{100}\cdot 5
    = 0.3 \cdot 5
    = \boxed{1.5\ \text{V}}
    \]
  </p>

  <p>
    <strong>Answer:</strong>
    the expected output voltage is \(V_{x,\text{out}} = 1.5\ \text{V}\).
  </p>

REVIEW: Use explicit thin spaces so the units stay on the same line as the values.
-->
    \[
    V_{x,\text{out}} = \frac{100 - 70}{100}\cdot 5
    = 0.3 \cdot 5
    = \boxed{1.5{\color{magenta}\,\text{V}}}
    \]
  </p>

  <p>
    <strong>Answer:</strong>
    the expected output voltage is \(V_{x,\text{out}} = 1.5{\color{magenta}\,\text{V}}\).
  </p>

  <hr>

  <!-- ===================== PART 3 ===================== -->
  <p><strong>3) Contact exactly at the center of the sensor</strong></p>

  <p>
    At the center, the contact is located at:
  </p>
  <p>
    \[
    x = \frac{L}{2}
    \]
  </p>

  <p>
    Using the same expression:
  </p>
  <p>
    \[
    V_{x,\text{out}} = \frac{L - x}{L}\, V_x
    \]
  </p>

  <p>
    Substitute \(x = \frac{L}{2}\):
  </p>
  <p>
    \[
    V_{x,\text{out}} = \frac{L - \frac{L}{2}}{L}\, V_x
    = \frac{1}{2} V_x
    \]
  </p>

  <p>
    With \(V_x = 5\,\text{V}\):
  </p>
  <p>
<!--
    \[
    V_{x,\text{out}} = \frac{1}{2}\cdot 5
    = \boxed{2.5\ \text{V}}
    \]
  </p>

  <p>
    <strong>Answer:</strong>
    if the contact occurs at the center, the output voltage is \(V_{x,\text{out}} = 2.5\ \text{V}\).
  </p>

REVIEW: Use explicit thin spaces so the units stay on the same line as the values.
-->
    \[
    V_{x,\text{out}} = \frac{1}{2}\cdot 5
    = \boxed{2.5{\color{magenta}\,\text{V}}}
    \]
  </p>

  <p>
    <strong>Answer:</strong>
    if the contact occurs at the center, the output voltage is \(V_{x,\text{out}} = 2.5{\color{magenta}\,\text{V}}\).
  </p>

  </div>
</details>

Single-strip resistive sensors have an important drawback: they **can't distinguish multiple simultaneous touch points**, which is why multi-strip resistive sensors are used.

---

*2) Multi-strip resistive sensors:*  

As with the single-strip version, the **multi-strip resistive sensor** consists of two resistive layers and the **measuring principle** remains the same. However, each layer is **divided into multiple independent strips** along its length, as shown in the figure below. 

This configuration allows for the detection of **multiple simultaneous contacts**, as each strip provides its own independent measurement. While the output voltage of a given strip still depends on the contact position, the **narrow geometry** of the strips means the measurement is also affected by the **contact width**.

<!-- For a **single strip** within the array, the measured **output voltage** is given by:
$$
V_{\text{out}} = \frac{l_x + \frac{w}{2}}{L - \frac{w}{2}} \, V_{\text{ref}}
$$
REVIEW: The original equation gives the opposite voltage variation
to that shown in Figure 5 when w = 0. The corrected expression
accounts for the parallel resistance of the two strips over the
contact width and the voltage supply orientation.-->
For a **single strip** within the array, <span style="color: magenta;">assuming identical uniform resistive layers, negligible contact resistance and a high-impedance measurement terminal,</span> the measured **output voltage** is given by:

$$
V_{\text{out}} = \frac{\color{magenta}{L-l_x}}{L - \frac{w}{2}} \, V_{\text{ref}}
$$

where:  
- $l_x$ is the distance from the left boundary of the strip to the **center** of the applied contact,
- $w$ is the **width** of the contact area (for example the width of a fingertip),
- $L$ is the **total length** of the strip,
- $V_{\text{ref}}$ is the applied reference voltage.

<figure style="text-align: center;">
  <img src="{{ site.baseurl }}{{ '/assets/images/tactile_perception/multi-strip-resistive-sensor.png' }}"
       width="540px"
       alt="Multi-strip analog resistive sensor schematic">
  <figcaption>
    <sub><i>
      Figure 5: Schematic of multi-strip resistive touch sensing
      (<a href="https://link.springer.com/chapter/10.1007/978-94-007-0579-1_5">Tactile Sensing Technologies, Springer</a>)
    </i></sub>
  </figcaption>
</figure>

Instead of performing only one measurement per layer, we must now conduct **$n$ separate measurements** for all $n$ strips. If both resistive layers are divided into $n$ strips, the total number of measurements per full scan increases from 2 to $2n$. As a result, scanning the entire sensor surface becomes **more time-consuming** as the resolution increases.

Furthermore, the **wiring complexity** increases with the number of strips. While the single-strip version requires only four connection wires, the multi-strip version typically requires $2+2n$ wires: one for $V_{\text{ref}}$ and one for ground (shared), plus $n$ independent measurement wires for each of the two stripped layers. This increase in wiring complexity will be addressed later in the course.

---

<div class="quiz-question-text">
  Exercise 2: Contact position and width estimation on a multi-strip resistive sensor
</div>

<!--
A single strip of length $L = 60\ \text{mm}$ is energised with a reference voltage
$V_{\text{ref}} = 5\ \text{V}$.

REVIEW: Use explicit thin spaces so the units stay on the same line as the values.
-->
A single strip of length $L = 60{\color{magenta}\,\text{mm}}$ is energised with a reference voltage
$V_{\text{ref}} = 5{\color{magenta}\,\text{V}}$.

<div style="margin-left: 1.2em;">

<!--
  <p>
    <strong>1)</strong>
    The measured output voltage is \(V_{\text{out}} = 2.5\ \text{V}\).
    Assuming a point contact (\(w = 0\)), compute the contact position \(l_x\)
    from the left boundary.
  </p>

  <p>
    <strong>2)</strong>
    A fingertip presses on the strip at a position whose centre is located at
    \(l_x = 25\ \text{mm}\) from the left boundary.
    The measured output voltage is \(V_{\text{out}} = 3.75\ \text{V}\).
    Compute the contact width \(w\).
  </p>

REVIEW: Use explicit thin spaces so the units stay on the same line as the values.
-->
  <p>
    <strong>1)</strong>
    The measured output voltage is \(V_{\text{out}} = 2.5{\color{magenta}\,\text{V}}\).
    Assuming a point contact (\(w = 0\)), compute the contact position \(l_x\)
    from the left boundary.
  </p>

  <p>
    <strong>2)</strong>
    A fingertip presses on the strip at a position whose centre is located at
    \(l_x = 25{\color{magenta}\,\text{mm}}\) from the left boundary.
    The measured output voltage is \(V_{\text{out}} = 3.75{\color{magenta}\,\text{V}}\).
    Compute the contact width \(w\).
  </p>

</div>

<details class="solution-details" markdown="1">
  <summary class="solution-btn">
    <span class="solution-label">Solution</span>
  </summary>

  <div class="solution-window">

  <!-- ===================== PART 1 ===================== -->
  <p><strong>1) Determine the contact position \(l_x\)</strong></p>

  <p>
    For a point contact, the contact width is \(w = 0\). The output voltage
    expression simplifies to:
  </p>
<!--
  <p>
    \[
    V_{\text{out}} = \frac{l_x}{L}\, V_{\text{ref}}
    \]
  </p>

  <p>
    Solving for \(l_x\):
  </p>
  <p>
    \[
    l_x = L\,\frac{V_{\text{out}}}{V_{\text{ref}}}
    \]
  </p>

  <p>
    Inserting numerical values (\(L = 0.06\,\text{m}\),
    \(V_{\text{out}} = 2.5\,\text{V}\),
    \(V_{\text{ref}} = 5\,\text{V}\)):
  </p>
  <p>
    \[
    l_x = 0.06 \cdot \frac{2.5}{5}
    = \boxed{0.03\,\text{m}}
    \]
  </p>

REVIEW: For a point contact, voltage falls as the position measured from the supply end increases. The midpoint result is unchanged.
-->
  <p>
    \[
    V_{\text{out}} = {\color{magenta}\frac{L-l_x}{L}}\, V_{\text{ref}}
    \]
  </p>

  <p>
    Solving for \(l_x\):
  </p>
  <p>
    \[
    l_x = {\color{magenta}L\left(1-\frac{V_{\text{out}}}{V_{\text{ref}}}\right)}
    \]
  </p>

  <p>
    Inserting numerical values (\(L = 0.06\,\text{m}\),
    \(V_{\text{out}} = 2.5\,\text{V}\),
    \(V_{\text{ref}} = 5\,\text{V}\)):
  </p>
  <p>
    \[
    l_x = {\color{magenta}0.06\left(1-\frac{2.5}{5}\right)}
    = \boxed{0.03\,\text{m}}
    \]
  </p>

<!--
  <p>
    <strong>Answer:</strong>
    the contact is located at \(l_x = 30\ \text{mm}\) from the left boundary.
  </p>

REVIEW: Use explicit thin spaces so the units stay on the same line as the values.
-->
  <p>
    <strong>Answer:</strong>
    the contact is located at \(l_x = 30{\color{magenta}\,\text{mm}}\) from the left boundary.
  </p>

  <hr>

  <!-- ===================== PART 2 ===================== -->
  <p><strong>2) Determine the contact width \(w\)</strong></p>

<!--
  <p>
    Using the given formula:
  </p>
  <p>
    \[
    V_{\text{out}} = \frac{l_x + \frac{w}{2}}{L - \frac{w}{2}} \, V_{\text{ref}}
    \]
  </p>

  <p>
    Solving for \(w\):
  </p>
  <p>
    \[
    w = 2 \cdot \frac{ \frac{V_{\text{out}}}{V_{\text{ref}}} \cdot L - l_x}{1 + \frac{V_{\text{out}}}{V_{\text{ref}}}}
    \]
  </p>

  <p>
    Inserting numerical values (\(L = 0.06\,\text{m}\),
    \(V_{\text{out}} = 3.75\,\text{V}\),
    \(V_{\text{ref}} = 5\,\text{V}\), \(l_x = 0.025\,\text{m}\)):
  </p>
  <p>
    \[
    w = 2 \cdot \frac{ \frac{3.75}{5} \cdot 0.06 - 0.025}{1 + \frac{3.75}{5}}
    = \boxed{0.0229 \, \text{m}}
    \]
  </p>

  <p>
    <strong>Answer:</strong>
    the contact width is \(w \approx 22.9\ \text{mm}\).
  </p>

REVIEW: Use the same strip model as Figure 5 with the contact centre measured from the left. The corrected width reproduces the measured voltage.
-->
  <p>
    Using the given formula:
  </p>
  <p>
    \[
    V_{\text{out}} = {\color{magenta}\frac{L-l_x}{L-w/2}} \, V_{\text{ref}}
    \]
  </p>

  <p>
    Solving for \(w\):
  </p>
  <p>
    \[
    {\color{magenta}w=2\left(L-(L-l_x)\frac{V_{\text{ref}}}{V_{\text{out}}}\right)}
    \]
  </p>

  <p>
    Inserting numerical values (\(L = 0.06\,\text{m}\),
    \(V_{\text{out}} = 3.75\,\text{V}\),
    \(V_{\text{ref}} = 5\,\text{V}\), \(l_x = 0.025\,\text{m}\)):
  </p>
  <p>
    \[
    {\color{magenta}w=2\left(0.06-(0.06-0.025)\frac{5}{3.75}\right)
    \approx \boxed{0.0267\,\text{m}}}
    \]
  </p>

  <p>
    <strong>Answer:</strong>
    the contact width is <span style="color: magenta;">\(w \approx 26.7{\color{magenta}\,\text{mm}}\)</span>.
  </p>

  </div>
</details>

Next, we move on to **piezoresistive** tactile sensors: how resistive technology is used to **measure force and pressure**.

<h4 class="section-title">
  <span class="section-label">Piezoresistive sensors</span>
  Determination of applied force or pressure
</h4>

As mentioned, sensors of this type are designed to measure how much force or pressure is applied on the surface. These sensors rely on **piezoresistive materials**, whose electrical resistance changes when they are mechanically deformed. When an external force compresses the sensitive material, its resistance varies and by measuring this resistance change, the applied pressure can be estimated.

<!-- Note that the resistance change is **not** the quantity **measured directly**. Instead, the electronics measure the resulting voltage drop at the boundaries of the piezoresistive layer. This is usually done using a voltage-divider configuration.
REVIEW: Depending on the voltage-divider configuration, the output
voltage can be measured across either the sensor or the fixed resistor.
-->
Note that the resistance change is <span style="color: magenta;">typically</span> **not** the quantity **measured directly**. Instead, the electronics measure <span style="color: magenta;">a voltage that depends on the resistance of the piezoresistive layer.</span> This is usually done using a voltage-divider configuration.

Materials used as piezoresistive layers are conductive **rubber**, conductive **polymers**, conductive **gels**, and others.

An example of piezoresistive tactile sensor is the *Force Sensing Resistor (FSR)*. These sensors combine two electrodes and a piezoresistive layer. When a voltage is applied across the electrodes, current flows **through the piezoresistive layer** from one electrode to the other. On panel (a) of the figure below, the different layers of the FSR can be observed. Panel (b) shows a commercially available FSR from [Interlink Electronics](https://www.interlinkelectronics.com).

<figure style="text-align: center;">

  <div style="display: flex; justify-content: center; gap: 20px;">

  <div style="flex: 1;">
    <img src="{{ site.baseurl }}{{ '/assets/images/tactile_perception/fsr_schematic.png' }}"
         width="300px"
         alt="(a) Schematic structure of a force sensing resistor">
    <figcaption>
      <sub><i>
        (a) Schematic of a FSR
        (<a href="http://www.openmusiclabs.com/learning/sensors/fsr/index.html">OpenMusicLabs</a>)
      </i></sub>
    </figcaption>
  </div>

  <div style="flex: 1;">
    <img src="{{ site.baseurl }}{{ '/assets/images/tactile_perception/fsr_interlink.png' }}"
         width="300px"
         alt="(b) Commercial Interlink FSR">
    <figcaption>
      <sub><i>
        (b) Commercial FSR from Interlink Electronics  
        (<a href="https://www.interlinkelectronics.com/fsr-400-series">FSR-400 Series</a>)
      </i></sub>
    </figcaption>
  </div>

  </div>

  <figcaption style="margin-top: 8px;">
    <sub><i>
      Figure 6: Force Sensing Resistor (FSR)
    </i></sub>
  </figcaption>

</figure>

These sensors are **low cost**, offer good sensitivity and have **simple electronics**, but their main drawback is the presence of **hysteresis**, meaning that the sensor does not follow the same resistance–pressure curve when the force increases as when it decreases.

<details class="optional-details" markdown="1">
  <summary class="optional-btn">
    <span class="optional-label">Illustrative video about Force Sensing Resistors</span>
  </summary>

  <div class="optional-window"><br>

  <div style="text-align: center;">
    <iframe width="640" height="360"
            src="https://www.youtube.com/embed/sSdEwA7s8bE"
            title="YouTube video player"
            frameborder="0"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowfullscreen>
    </iframe>
  </div>
  <div style="text-align: center;">
      <sub><i>
        Force Sensitive Resistors  
        (available on <a href="https://youtu.be/sSdEwA7s8bE">YouTube</a>)
      </i></sub>
  </div>

  <p>
    <em>Key points of the video:</em><br>
    This video is a practical introduction to FSRs. It first presents FSRs with <strong>different shapes and sizes</strong>, then the video shows the key operating principle: their electrical resistance decreases as the applied pressure increases. Towards the end, a simple electrical circuit is shown, where an operational amplifier is used in comparator mode to turn on an LED when pressure is applied.
  </p>

  </div>
</details>

Test your knowledge about resistive tactile sensors in the quiz below.

<details class="quiz-details" markdown="1">
  <summary class="quiz-btn"><span class="quiz-label">Quiz 1</span></summary>
  <div class="quiz-window">

  <!-- ===================== QUESTION 1 ===================== -->
  <div class="quiz-question-text">
    What is the role of the high-impedance (Hi-Z) connection in a single-strip resistive sensor?
    (single answer possible)
  </div>

  <form id="type1-q1">
  <input type="radio" name="type1-q1" value="option2">
  To increase the sensitivity of the sensor. <br>

  <input type="radio" name="type1-q1" value="option1">
  To ensure that almost no current flows through the reading layer. <br>

  <input type="radio" name="type1-q1" value="option3">
  To reduce the resistance of the active strip. <br>

  <input type="radio" name="type1-q1" value="option4">
  To allow both resistive layers to be energised simultaneously. <br><br>

  <button type="button" onclick="checkMultipleTrueFalseMapped(
    'type1-q1',
    'option1',
    {
      option1: 'The Hi-Z input draws almost no current, so it does not disturb the voltage distribution along the active layer.',
      option2: 'The Hi-Z configuration does not increase sensitivity, it prevents loading the active layer.',
      option3: 'The resistance of the active strip is determined by its geometry and material, not by the Hi-Z connection.',
      option4: 'The two layers are never energised simultaneously, they are switched one after the other.'
    }
  )">
    Check Answer
  </button>

  <p id="type1-q1-feedback"></p>
  </form>

  <hr style="margin: 20px 0; border: 0; border-top: 1px solid #ccc;">

  <!-- ===================== QUESTION 2 ===================== -->
  <div class="quiz-question-text">
    In a single-strip resistive sensor, the output voltage is given by
    \(V_{x,\text{out}} = \frac{R_{x2}}{R_{x1} + R_{x2}} \, V_x\).
    What does a larger value of \(V_{x,\text{out}}\) indicate?
    (single answer possible)
  </div>

  <form id="type1-q2">
  <input type="radio" name="type1-q2" value="option1">
  The contact point is closer to the right boundary of the strip. <br>

  <input type="radio" name="type1-q2" value="option2">
  The contact point is in the middle of the strip. <br>

  <input type="radio" name="type1-q2" value="option3">
  The strip has a lower overall resistance. <br>

  <input type="radio" name="type1-q2" value="option4">
  The sensor is detecting multiple simultaneous touch points. <br><br>

  <button type="button" onclick="checkMultipleTrueFalseMapped(
    'type1-q2',
    'option1',
    {
      option1: 'A larger $V_{x,\\text{out}}$ means that $R_{x2}$ is larger relative to $R_{x1}$, which corresponds to a contact closer to the right boundary.',
      option2: 'A middle contact would produce an output voltage close to half of $V_x$, not necessarily a larger value.',
      option3: 'The overall resistance of the strip does not affect the voltage ratio used for localisation.',
      option4: 'Single-strip sensors cannot distinguish multiple simultaneous contacts.'
    }
  )">
    Check Answer
  </button>

  <p id="type1-q2-feedback"></p>
  </form>

  <hr style="margin: 20px 0; border: 0; border-top: 1px solid #ccc;">

  <!-- ===================== QUESTION 3 ===================== -->
  <div class="quiz-question-text">
    What happens inside a piezoresistive tactile sensor when a force is applied?
    (single answer possible)
  </div>

  <form id="type2-q1">

  <input type="radio" name="type2-q1" value="option2">
  The electrodes move apart, breaking the electrical contact. <br>

  <input type="radio" name="type2-q1" value="option3">
  The sensor generates a voltage internally, like a piezoelectric element. <br>

  <input type="radio" name="type2-q1" value="option4">
  The electronics directly measure the resistance without using a voltage drop. <br>

  <input type="radio" name="type2-q1" value="option1">
  The resistance of the piezoresistive layer changes due to mechanical deformation. <br><br>

  <button type="button" onclick="checkMultipleTrueFalseMapped(
    'type2-q1',
    'option1',
    {
      option1: 'Piezoresistive materials change their electrical resistance when mechanically deformed by an applied force.',
      option2: 'The electrodes remain in contact. The resistance change occurs in the piezoresistive material.',
      option3: 'Piezoresistive sensors do not generate a voltage themselves. We will see more about piezoelectric sensors later.',
      option4: 'In practice, the resistance change is inferred through a voltage-divider configuration.'
    }
  )">
    Check Answer
  </button>

  <p id="type2-q1-feedback"></p>
  </form>

  <hr style="margin: 20px 0; border: 0; border-top: 1px solid #ccc;">

  <!-- ===================== QUESTION 4 ===================== -->
  <div class="quiz-question-text">
    Which of the following is a known limitation of Force Sensing Resistors (FSRs)?
    (single answer possible)
  </div>

  <form id="type2-q2">
  <input type="radio" name="type2-q2" value="option2">
  They require complex multi-strip wiring like localisation sensors. <br>

  <input type="radio" name="type2-q2" value="option3">
  They can't be used to measure pressure, only position. <br>

  <input type="radio" name="type2-q2" value="option4">
  They must be operated with a high-impedance reading layer to avoid disturbing the voltage distribution. <br>

  <input type="radio" name="type2-q2" value="option1">
  They exhibit hysteresis, with different resistance–pressure curves when loading and unloading. <br><br>

  <button type="button" onclick="checkMultipleTrueFalseMapped(
    'type2-q2',
    'option1',
    {
      option1: 'FSRs are known to exhibit hysteresis, meaning their response differs when the applied force increases or decreases.',
      option2: 'FSRs are simple sensors and do not require multi-strip wiring.',
      option3: 'FSRs are designed to measure force or pressure.',
      option4: 'The Hi-Z configuration is used for resistive localisation sensors, not for FSRs.'
    }
  )">
    Check Answer
  </button>

  <p id="type2-q2-feedback"></p>
  </form>

  </div>
</details>

---

#### B) Capacitive Sensors

**Capacitive tactile sensors** make use of the fact that the electrical capacitance between two conductive electrodes changes when the geometry of the capacitor is modified. When a force or pressure is applied on the surface of the sensor, the deformation of the structure leads to a measurable **variation of capacitance**. This variation is then used to estimate the contact force or to detect touch.

<h4 class="section-title">Basic capacitive sensor:</h4>

The simplest capacitive tactile sensor can be modelled as a **parallel-plate capacitor**. It consists of two conductive plates (electrodes) separated by a flexible dielectric layer (figure below).

<figure style="text-align: center;">
  <img src="{{ site.baseurl }}{{ '/assets/images/tactile_perception/parallel-plate-capacitor.png' }}"
       width="300px"
       alt="Parallel-plate capacitive tactile sensor schematic">
  <figcaption>
    <sub><i>
      Figure 7: Parallel-plate capacitive sensor (<a href="https://link.springer.com/chapter/10.1007/978-94-007-0579-1_5">Tactile Sensing Technologies, Springer</a>)
    </i></sub>
  </figcaption>
</figure>

The formula of the capacitance of a parallel-plate capacitor is given by

$$
C = \varepsilon \frac{A}{d},
$$

where,

- $A$ is the area of the electrodes,
- $d$ is the thickness of the dielectric layer separating the electrodes,
- $\varepsilon$ is the permittivity of the dielectric material placed between the electrodes.

When a force $F$ presses on the sensor surface, the dielectric layer is compressed and the distance $d$ between the two electrodes decreases. The key principle is the **inverse proportionality** between capacitance and distance ($C \propto \tfrac{1}{d}$): as the distance $d$ becomes smaller, the capacitance $C$ increases.

This change in capacitance is then converted into an **electrical output signal**. The electronics circuitry used for this purpose is beyond the scope if this class. If interested, a review of different methods can be found below.

<details class="optional-details" markdown="1">
  <summary class="optional-btn">
    <span class="optional-label">Further Reading: Capacitance Measurement Techniques</span>
  </summary>

  <div class="optional-window">
    <p>
      In this paper, the authors provide an overview of the main <strong>electronic methods</strong> used to measure capacitance in capacitive sensors. They review classical and modern readout circuits that convert small capacitance changes into voltage, frequency or digital signals. Then they compare the different measurement approaches in terms of accuracy, complexity and robustness.  
    </p>
    <p>
      <a href="https://doi.org/10.1016/j.measurement.2022.111067" target="_blank" rel="noopener">
        Measurement Methods for Capacitances in the Range of 1 pF–1 nF: A Review
      </a>
      <br>
      <em>O. Kanoun, A. Kallel et al., Measurement 2022</em>
    </p>
  </div>
</details>

Note that in this basic model the object deforms the capacitor mechanically. It does not need to be a conductive object, as it does not interact electrically with the capacitor.

<h4 class="section-title">Capacitive sensing systems:</h4>

Capacitive tactile sensors are of two types: **self-capacitance** and **mutual capacitance**. Self-capacitance measures the change in capacitance between a **single electrode** and ground when contact happens, whereas mutual capacitance measures the change in coupling between **two electrodes** when being touched.

*1) Self-capacitance type*  
In the self-capacitance mode, there is only one electrode, instead of two as in the parallel-plate capacitor seen above. *Self-capacitance* refers to the intrinsic capacitance an electrode has with respect to the circuit ground ($C_{electrode}$), shown in panel (a) of the figure below.


<figure style="text-align: center;">
  <img src="{{ site.baseurl }}{{ '/assets/images/tactile_perception/self-capacitance-type.png' }}"
       width="500px"
       alt="Self-capacitance touch sensing schematic">
  <figcaption>
    <sub><i>
      Figure 8: Self-capacitance touch sensing (<a href="https://link.springer.com/chapter/10.1007/978-94-007-0579-1_5">Tactile Sensing Technologies, Springer</a>)
    </i></sub>
  </figcaption>
</figure>

When a conducting object (such as a finger) touches or approaches the dielectric layer, it acts as the second plate of the capacitor. As a result, an additional capacitance $C_{touch}$ appears in parallel with the electrode’s intrinsic capacitance, **increasing** the total measured capacitance. This is illustrated on panel (b).

*2) Mutual capacitance type*  

<!--In the mutual-capacitance mode, the two electrodes are arranged orthogonally (X- and Y-direction electrodes).
REVIEW: Orthogonal electrodes are one possible implementation
of mutual capacitance sensing.-->
<span style="color: magenta;">In the mutual-capacitance array shown here,</span> the two electrodes are arranged orthogonally (X- and Y-direction electrodes). Each electrode has its own intrinsic capacitance $C_{electrode}$, and together they form a coupling capacitor with capacitance $C_{mutual}$, as shown in panel (a) of the next figure.

<figure style="text-align: center;">
  <img src="{{ site.baseurl }}{{ '/assets/images/tactile_perception/mutual-capacitance-type.png' }}"
       width="640px"
       alt="Mutual-capacitance touch sensing schematic">
  <figcaption>
    <sub><i>
      Figure 9: Mutual-capacitance touch sensing (<a href="https://link.springer.com/chapter/10.1007/978-94-007-0579-1_5">Tactile Sensing Technologies, Springer</a>)
    </i></sub>
  </figcaption>
</figure>

<!--When a conducting object presses on or approaches the sensor, it distorts the electric field and reduces the coupling between the crossing electrodes. As a result, the measured capacitance **decreases**.
REVIEW: The direction of the capacitance change depends on the
sensing mechanism. Electric field screening and mechanical compression
can produce opposite effects.-->
<span style="color: magenta;">In this configuration,</span> when a conducting object presses on or approaches the sensor, it distorts the electric field and <span style="color: magenta;">can reduce</span> the coupling between the crossing electrodes. As a result, the measured capacitance **decreases**. <span style="color: magenta;">In contrast, in pressure-sensitive capacitive arrays, mechanical compression can <strong>increase</strong> the capacitance by reducing the distance between electrodes.</span>

The mutual capacitance type is usually used in tactile arrays, with multiple X and Y electrode lines. At each X–Y crossing a distinct sensing capacitor is formed. This configuration is suitable for high-resolution tactile skins capable of detecting **multiple simultaneous contacts**, making mutual capacitance attractive for larger tactile surfaces.

An illustrative implementation of a capacitive tactile array is the system developed by <a href="https://doi.org/10.1109/JMEMS.2006.886021">Lee et al.</a>, as shown in the figure below. This sensor employs a tactile array with $16 \times 16$ sensing points. These individual tactile modules can be combined to cover larger areas of a robot’s body, as presented in panel (a).  

<figure style="text-align: center;">

  <div style="display: flex; justify-content: center; gap: 20px;">
    <div style="flex: 1;">
      <img src="{{ site.baseurl }}{{ '/assets/images/tactile_perception/mutual-capacitance-grid-on-robot.png' }}"
           width="300px"
           alt="(a) Modular mutual-capacitance tactile array deployed on a robotic arm">
      <figcaption>
        <sub><i>
          (a) Modular mutual-capacitance tactile array on robot arm (<a href="https://doi.org/10.1109/JMEMS.2006.886021">H.-K. Lee, S.-I. Chang and E. Yoon, JMEMS 2006</a>)
        </i></sub>
      </figcaption>
    </div>
    <div style="flex: 1;">
      <img src="{{ site.baseurl }}{{ '/assets/images/tactile_perception/mutual-capacitance-grid.png' }}"
           width="300px"
           alt="(b) Close-up views of the mutual-capacitance sensor grid">
      <figcaption>
        <sub><i>
          (b) Close-up views of the mutual-capacitance sensor grid (<a href="https://doi.org/10.1109/JMEMS.2006.886021">H.-K. Lee, S.-I. Chang and E. Yoon, JMEMS 2006</a>)
        </i></sub>
      </figcaption>
    </div>
  </div>

  <figcaption style="margin-top: 8px;">
    <sub><i>
      Figure 10: Mutual-capacitance tactile sensing array
    </i></sub>
  </figcaption>

</figure>

<!--In this example, the mutual capacitance $C_{mutual}$ of a single sensing node is read in $100\,\mu\text{s}$, which results in the entire grid being scanned 20 times per second. Such fast scanning is needed for generating a high-resolution tactile image in real time, like for mobile touch screens.
REVIEW: Lee et al. perform two readings per cell to compensate for
circuit offsets. This explains the reported acquisition rate of
approximately 20 frames per second instead of 39.-->
In this example, the mutual capacitance $C_{mutual}$ of a single sensing node is read in $100\,\mu\text{s}$. <span style="color: magenta;">Each sensing node is read twice to compensate for circuit offsets. Therefore, scanning the entire $16 \times 16$ array takes approximately $2 \times 256 \times 100\,\mu\text{s} = 51.2\,\text{ms}$, corresponding to approximately <strong>20 frames per second</strong>.</span> Such fast scanning is needed for generating a high-resolution tactile image in real time, like for mobile touch screens.

<details class="quiz-details" markdown="1">
  <summary class="quiz-btn"><span class="quiz-label">Quiz 2</span></summary>
  <div class="quiz-window">

  <!-- ===================== QUESTION 1 ===================== -->
  <div class="quiz-question-text">
    In a parallel-plate capacitive tactile sensor, what happens when the dielectric layer is compressed by an external force?
    (single answer possible)
  </div>

  <form id="cap-q1">

  <input type="radio" name="cap-q1" value="option3">
  The capacitance $C$ remains unchanged because the permittivity is constant. <br>

  <input type="radio" name="cap-q1" value="option2">
  The capacitance $C$ decreases because the electrode area $A$ becomes smaller. <br>

  <input type="radio" name="cap-q1" value="option1">
  The capacitance $C$ increases because the distance $d$ between the electrodes becomes smaller. <br>

  <input type="radio" name="cap-q1" value="option4">
  The capacitance $C$ remains unchanged because compression does not affect the capacitor geometry. <br><br>

  <button type="button" onclick="checkMultipleTrueFalseMapped(
    'cap-q1',
    'option1',
    {
      option1: 'Compressing the dielectric reduces the distance $d$ between the electrodes. Since $C = \\varepsilon A / d$, the capacitance increases.',
      option2: 'The electrode area $A$ does not change when pressure is applied.',
      option3: 'The permittivity $\\varepsilon$ is assumed constant. The capacitance change comes from geometry, not material properties.',
      option4: 'Compression directly modifies the geometry of the capacitor by reducing $d$.'
    }
  )">
    Check Answer
  </button>

  <p id="cap-q1-feedback"></p>
  </form>

  <hr style="margin: 20px 0; border: 0; border-top: 1px solid #ccc;">

  <!-- ===================== QUESTION 2 ===================== -->
  <div class="quiz-question-text">
    In a self-capacitance tactile sensor, why does the measured capacitance increase when a finger approaches the electrode?
    (single answer possible)
  </div>

  <form id="cap-q2">
  <input type="radio" name="cap-q2" value="option4">
  Because the electrode spacing decreases under pressure. <br>

  <input type="radio" name="cap-q2" value="option1">
  Because the finger increases the dielectric constant of the material. <br>

  <input type="radio" name="cap-q2" value="option2">
  Because the finger acts as a conductive object, adding an extra capacitance $C_{touch}$ in parallel. <br>

  <input type="radio" name="cap-q2" value="option3">
  Because the electrode self-capacitance naturally increases over time. <br><br>

  <button type="button" onclick="checkMultipleTrueFalseMapped(
    'cap-q2',
    'option2',
    {
      option2: 'In self-capacitance sensing, a conductive finger behaves like a second electrode, adding a parallel capacitance $C_{touch}$.',
      option4: 'Self-capacitance sensing does not rely on mechanical compression of a dielectric.',
      option1: 'The dielectric material itself is not modified by the finger.',
      option3: 'The change is caused by interaction with the finger, not by time-dependent effects.'
    }
  )">
    Check Answer
  </button>

  <p id="cap-q2-feedback"></p>
  </form>

  <hr style="margin: 20px 0; border: 0; border-top: 1px solid #ccc;">

  <!-- ===================== QUESTION 3 ===================== -->
  <div class="quiz-question-text">
    In a mutual-capacitance tactile sensor, why does the measured capacitance decrease when a finger touches an X–Y electrode crossing?
    (single answer possible)
  </div>

  <form id="cap-q3">
  <input type="radio" name="cap-q3" value="option3">
  Because the finger electrically shorts the X and Y electrodes. <br>

  <input type="radio" name="cap-q3" value="option1">
  Because the dielectric layer is compressed and the distance $d$ decreases. <br>

  <input type="radio" name="cap-q3" value="option4">
  Because the permittivity of air decreases when displaced by the finger. <br>

  <input type="radio" name="cap-q3" value="option2">
  Because the finger distorts the electric field and reduces the coupling between the electrodes. <br><br>

  <button type="button" onclick="checkMultipleTrueFalseMapped(
    'cap-q3',
    'option2',
    {
      option2: 'In mutual capacitance, a conductive finger distorts the electric field and reduces coupling between the X and Y electrodes.',
      option3: 'The electrodes are not shorted together by the finger.',
      option1: 'Mutual capacitance sensing does not rely on mechanical compression.',
      option4: 'The dominant effect is field distortion, not a change in permittivity.'
    }
  )">
    Check Answer
  </button>

  <p id="cap-q3-feedback"></p>
  </form>

  <hr style="margin: 20px 0; border: 0; border-top: 1px solid #ccc;">

  <!-- ===================== QUESTION 4 ===================== -->
  <div class="quiz-question-text">
    Which statement correctly distinguishes the basic parallel-plate capacitive sensor from the mutual-capacitance sensor?
    (single answer possible)
  </div>

  <form id="cap-q4">
  <input type="radio" name="cap-q4" value="option1">
  In both cases, the object must be conductive to affect the capacitance. <br>

  <input type="radio" name="cap-q4" value="option4">
  The basic model relies on electric-field disturbance, whereas mutual capacitance relies on mechanical deformation. <br>

  <input type="radio" name="cap-q4" value="option2">
  The basic model relies on mechanical deformation of $d$, while mutual capacitance requires a conductive object that disturbs the electric field. <br>

  <input type="radio" name="cap-q4" value="option3">
  Mutual capacitance changes only when the dielectric layer is compressed. <br><br>

  <button type="button" onclick="checkMultipleTrueFalseMapped(
    'cap-q4',
    'option2',
    {
      option2: 'The parallel-plate model measures capacitance changes due to mechanical compression, while mutual capacitance relies on electric field distortion by a conductive object.',
      option1: 'The basic parallel-plate model does not require a conductive object.',
      option4: 'The roles are reversed: mechanical deformation applies to the basic model, not to mutual capacitance.',
      option3: 'Mutual capacitance does not depend on compression of the dielectric layer.'
    }
  )">
    Check Answer
  </button>

  <p id="cap-q4-feedback"></p>
  </form>

  </div>
</details>

By the way, most touch screens use the mutual-capacitance principle. Ever wondered why you can’t operate them with gloves or wet hands?

<details class="optional-details" markdown="1">
  <summary class="optional-btn">
    <span class="optional-label">Complement: Touch screens</span>
  </summary>

  <div class="optional-window"><br>

  <div style="text-align: center;">
    <iframe width="640" height="360"
            src="https://www.youtube.com/embed/IdWXT391FJE"
            title="YouTube video player"
            frameborder="0"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowfullscreen>
    </iframe>
  </div>

  <div style="text-align: center;">
      <sub><i>
        Effect of conductive object in capacitive tactile sensors (available on <a href="https://youtu.be/IdWXT391FJE">YouTube</a>)
      </i></sub>
  </div>

  <p>
    <em>Key points of the video:</em><br>
    The video explains briefly the difference between resistive and capacitive touch screens. It explains why conductive objects, like a snack sausage, can activate the screen while insulating gloves cannot. Moreover, it explains why the activation becomes perturbed when water is on the screen.
  </p>

  </div>
</details>

---

#### C) Piezoelectric Sensors

Unlike FSRs, which change their resistance when pressed, piezoelectric sensors are **active transducers**. Instead of needing an external current to measure a change, they generate an electrical charge **directly** from mechanical deformation.

<h4 class="section-title">Principle of the piezoelectric effect:</h4>

The **piezoelectric effect** is defined as the generation of an electrical charge within a crystalline material when it is deformed by an applied force.

At a molecular level, the application of mechanical stress causes a **rearrangement of particles** (such as positive ions and negative electrons) within the material’s crystal lattice. While the material is electrically neutral in its resting state, the internal shifting caused by deformation creates a measurable macroscopic increase in electrical potential. This is due to the accumulation of opposite charges ($+Q$ and $-Q$) on the exterior surfaces of the material.

A primary example of such a material is **Polyvinylidene Fluoride (PVDF)**, a human-made polymer frequently used in touch sensors due to its flexibility and chemical stability. In PVDF, the molecules are organized such that the electrical dipoles align. When the material is physically **stretched or shrunk**, the displacement of these molecular dipoles causes charges to migrate to opposite sides of the film, as illustrated in the figure below.

<figure style="text-align: center;">

  <div style="display: flex; justify-content: center; gap: 20px;">
    <div style="flex: 1;">
      <img src="{{ site.baseurl }}{{ '/assets/images/tactile_perception/piezoelectric_effect_pvdf_shrunk.jpeg' }}"
           width="300px"
           alt="Piezoelectric effect in PVDF when shrunk">
      <figcaption>
        <sub><i>
          (a) PVDF film shrunk: Negative charge accumulation on the top surface, positive on the bottom one
          (<a href="https://physics.montana.edu/eam/polymers/piezopoly.html" target="_blank">Montana State University</a>)
        </i></sub>
      </figcaption>
    </div>
    <div style="flex: 1;">
      <img src="{{ site.baseurl }}{{ '/assets/images/tactile_perception/piezoelectric_effect_pvdf_stretched.jpeg' }}"
           width="240px"
           alt="Piezoelectric effect in PVDF when stretched">
      <figcaption>
        <sub><i>
          (b) PVDF film stretched: Positive charge accumulation on the top surface, negative on the bottom one
          (<a href="https://physics.montana.edu/eam/polymers/piezopoly.html" target="_blank">Montana State University</a>)
        </i></sub>
      </figcaption>
    </div>
  </div>

  <figcaption style="margin-top: 8px;">
    <sub><i>
      Figure 11: Charge accumulation in PVDF polymer under mechanical deformation
    </i></sub>
  </figcaption>

</figure>

<!--A characteristic of these sensors is that they are primarily suited for **dynamic sensing**, they detect changes in force ($\frac{dF}{dt}$). If a constant load is maintained, the generated electrical charge decays to zero. This means piezoelectric sensors are excellent at detecting **vibrations** or the exact moment of initial contact, but they cannot sense a steady weight over a long period.
REVIEW: The generated charge is proportional to force in the simplified
model, whereas the current is proportional to its time derivative.
Electrical leakage limits static force measurements.-->
A characteristic of these sensors is that they are primarily suited for **dynamic sensing**. <span style="color: magenta;">The generated charge is proportional to the applied force, whereas the corresponding current is proportional to its rate of change ($\frac{dF}{dt}$). If a constant load is maintained, electrical leakage in the sensor and measurement circuit causes the measured voltage to decay over time.</span> This means piezoelectric sensors are excellent at detecting **vibrations** or the exact moment of initial contact, but they cannot sense a steady weight over a long period.

<h4 class="section-title">Integration into a sensor:</h4>

To create a functional tactile sensor, the piezoelectric material is integrated into a **multi-layered** structure. The piezoelectric material is usually sandwiched between two conductive **electrodes**, as showed in the figure below. In this configuration, the sensor operates as a capacitor. 

<figure style="text-align: center;">
  <img src="{{ site.baseurl }}{{ '/assets/images/tactile_perception/piezoelectric_sensor.png' }}"
       width="300px"
       alt="Schematic of a piezoelectric sensor construction">
  <figcaption>
    <sub><i>
      Figure 12: Piezoelectric tactile sensing element 
      (<a href="https://doi.org/10.1088/0964-1726/20/4/045009" target="_blank">Y. Wang, J. Zheng et al, Smart Mater. Struct. 2011</a>)
    </i></sub>
  </figcaption>
</figure>

When a force is applied, the internal charge generated by the piezoelectric effect accumulates at these electrodes. This induced charge leads to a measurable potential $V$ across the element, which can be simplified by the following relationship:

$$V = \frac{Q}{C} \approx \frac{d}{C} F$$

Where:
* **$V$** is the measured potential,
* **$Q$** is the induced charge,
* **$C$** is the static capacitance of the element,
* **$d$** is the piezoelectric constant of the material and
* **$F$** is the applied Force.

In our simplified formula, we treat $d$ as a single value and $F$ as a uniaxial force. However, in reality, $d$ is a **tensor**. In the drop-down below, you can see what this tensor looks like.

<details class="optional-details" markdown="1">
  <summary class="optional-btn">
    <span class="optional-label">Going deeper: The Piezoelectric Constant $d$ as a Tensor</span>
  </summary>

  <div class="optional-window">
    <p>
      Because piezoelectric materials are crystalline or polarized polymers, their electrical response depends on the <strong>orientation</strong> of the applied mechanical stress relative to the material's axes. Below is a schematic as a reminder of the notation for mechanical stress, including normal stress ($\sigma_{11}, \sigma_{22}, \sigma_{33}$) and shear stress ($\sigma_{12}, \sigma_{23}, \sigma_{31}$).
    </p>

    <figure style="text-align: center;">
      <img src="{{ site.baseurl }}{{ '/assets/images/tactile_perception/piezo_mechanical_stress_notation.png' }}"
           width="360px"
           alt="Mechanical stress notation on a cubic element">
      <figcaption>
        <sub><i>
          Figure 13: Mechanical stress notations
          (<a href="https://doi.org/10.13140/RG.2.2.12355.40484" target="_blank">Goyal Chaitanya, 2017</a>)
        </i></sub>
      </figcaption>
    </figure>

    
    <!--
    <p>
      The relationship between the <strong>generated charge</strong> and the <strong>applied mechanical stress</strong> $\boldsymbol{\sigma} = (\sigma_{11}, \sigma_{22}, \sigma_{33}, \sigma_{23}, \sigma_{31}, \sigma_{12})^T$ is defined by the piezoelectric coefficient matrix $d$ ($3 \times 6$). This matrix maps the six stress components to the three electrical axes ($x_1, x_2, x_3$).
    </p> REVIEW: The product of the piezoelectric coefficient [C/N] and
    mechanical stress [N/m²] gives electric displacement [C/m²].
    The total charge is obtained by integration over the electrode area.
    -->
    <p>
      The relationship between the <span style="color: magenta;"><strong>piezoelectric contribution to the electric displacement</strong> $\mathbf{D}_p$ [$\mathrm{C/m^2}$]</span> and the <strong>applied mechanical stress</strong> $\boldsymbol{\sigma} = (\sigma_{11}, \sigma_{22}, \sigma_{33}, \sigma_{23}, \sigma_{31}, \sigma_{12})^T$ is defined by the piezoelectric coefficient matrix $d$ ($3 \times 6$). This matrix maps the six stress components to the <span style="color: magenta;">three components of the electric displacement induced by mechanical stress</span> along the axes ($x_1, x_2, x_3$).
    </p>

    <p>
      For a typical piezoelectric polymer like <strong>PVDF</strong>, the tensor matrix is structured as follows:
    </p>

    \[
    d = \begin{pmatrix} 
    0 & 0 & 0 & 0 & d_{15} & 0 \\ 
    0 & 0 & 0 & d_{24} & 0 & 0 \\ 
    d_{31} & d_{32} & d_{33} & 0 & 0 & 0 
    \end{pmatrix}
    \]

    <p>
      The piezoelectric relationship becomes:
    </p>

    <!--
    \[
    \mathbf{Q} = d \cdot \boldsymbol{\sigma} = \begin{pmatrix}
    0 & 0 & 0 & 0 & d_{15} & 0 \\
    0 & 0 & 0 & d_{24} & 0 & 0 \\
    d_{31} & d_{32} & d_{33} & 0 & 0 & 0
    \end{pmatrix}
    \begin{pmatrix}
    \sigma_{11} \\ \sigma_{22} \\ \sigma_{33} \\ \sigma_{23} \\ \sigma_{31} \\ \sigma_{12}
    \end{pmatrix}
    =
    \begin{pmatrix}
    d_{15} \sigma_{31} \\
    d_{24} \sigma_{23} \\
    d_{31} \sigma_{11} + d_{32} \sigma_{22} + d_{33} \sigma_{33}
    \end{pmatrix}
    \]
    REVIEW: Updated the notation consistently with the dimensional
    correction above. The matrix multiplication is unchanged.
    -->
    \[
    {\color{magenta}\mathbf{D}_p} = d \cdot \boldsymbol{\sigma} = \begin{pmatrix}
    0 & 0 & 0 & 0 & d_{15} & 0 \\
    0 & 0 & 0 & d_{24} & 0 & 0 \\
    d_{31} & d_{32} & d_{33} & 0 & 0 & 0
    \end{pmatrix}
    \begin{pmatrix}
    \sigma_{11} \\ \sigma_{22} \\ \sigma_{33} \\ \sigma_{23} \\ \sigma_{31} \\ \sigma_{12}
    \end{pmatrix}
    =
    \begin{pmatrix}
    d_{15} \sigma_{31} \\
    d_{24} \sigma_{23} \\
    d_{31} \sigma_{11} + d_{32} \sigma_{22} + d_{33} \sigma_{33}
    \end{pmatrix}
    \]

    <!--
    <p>
      By evaluating the resulting matrix we can determine which specific stresses generate charge across each direction:
    </p>
    <ul>
      <li><strong>Charge along axis $x_1$ ($Q_1 = d_{15} \sigma_{31}$):</strong> Generated by shear stress $\sigma_{31}$</li>
      <li><strong>Charge along axis $x_2$ ($Q_2 = d_{24} \sigma_{23}$):</strong> Generated by shear stress $\sigma_{23}$</li>
      <li><strong>Charge along axis $x_3$ ($Q_3 = d_{31} \sigma_{11} + d_{32} \sigma_{22} + d_{33} \sigma_{33}$):</strong> Generated by all three normal stresses</li>
    </ul>
    REVIEW: Updated the three components consistently with the
    electric displacement notation introduced above.
    -->

    <p>
      By evaluating the resulting matrix we can determine which specific stresses <span style="color: magenta;">contribute to each component of the electric displacement:</span>
    </p>

    <ul>
      <li><strong><span style="color: magenta;">Component along axis $x_1$ ($D_{p,1} = d_{15} \sigma_{31}$):</span></strong> Generated by shear stress $\sigma_{31}$</li>

      <li><strong><span style="color: magenta;">Component along axis $x_2$ ($D_{p,2} = d_{24} \sigma_{23}$):</span></strong> Generated by shear stress $\sigma_{23}$</li>

      <li><strong><span style="color: magenta;">Component along axis $x_3$ ($D_{p,3} = d_{31} \sigma_{11} + d_{32} \sigma_{22} + d_{33} \sigma_{33}$):</span></strong> Generated by all three normal stresses</li>
    </ul>

    <p>
      In the majority of tactile sensing applications, we consider a <strong>uniaxial force</strong>: a compressive force $F$ is applied along axis 3 ($\sigma_{33} \propto F$), while all other stress components are zero. In this configuration, charge is accumulated only across the top and bottom electrodes on axis 3 ($Q = Q_3 = d_{33} F$). Substituting this charge $Q$ into the capacitor relationship $V = \frac{Q}{C}$, we find the simplified formula seen earlier:
    </p>

    \[
    V = \frac{Q}{C} \approx \frac{d}{C} F
    \]
  </div>
</details>

<h4 class="section-title">
  <span class="section-label">Example</span>
  Endoscopic Grasper
</h4>

An example application of the piezoelectric technology is its integration into an **endoscopic grasper** to restore tactile feedback to the surgeon.

The design utilizes a multi-layered sensing unit integrated into the grasper's jaw. When the surgeon grips an object, the mechanical stress is converted into an electrical signal that indicates the magnitude and the position of the contact force.

<figure style="text-align: center;">

  <div style="display: flex; justify-content: center; gap: 20px;">
    <div style="flex: 1;">
      <img src="{{ site.baseurl }}{{ '/assets/images/tactile_perception/endoscopic_grasper2.png' }}"
           width="300px"
           alt="Endoscopic grasper with integrated tactile sensor">
      <figcaption>
        <sub><i>
          (a) Endoscopic grasper with integrated piezoelectric sensor
        </i></sub>
      </figcaption>
    </div>
    <div style="flex: 1;">
      <img src="{{ site.baseurl }}{{ '/assets/images/tactile_perception/endoscopic_grasper1.png' }}"
           width="300px"
           alt="Schematic of the micromachined sensor layers">
      <figcaption>
        <sub><i>
          (b) Schematic showing the sensor layers including silicon teeth, PVDF film and electrodes
        </i></sub>
      </figcaption>
    </div>
  </div>

  <figcaption style="margin-top: 8px;">
    <sub><i>
      Figure 14: Piezoelectric tactile sensor for an endoscopic grasper (<a href="https://doi.org/10.1109/84.870059" target="_blank">J. Dargahi, M. Parameswaran and S. Payandeh, JMEMS 2000</a>)
    </i></sub>
  </figcaption>

</figure>

The sensor structure consists of a **silicon** top layer with a rigid tooth-like pattern that concentrates the force onto the **PVDF film**, as shown on panel (b) of the figure. The independent electrodes allow the system to distinguish between different contact points across the grasper's surface.

<details class="quiz-details" markdown="1">
  <summary class="quiz-btn"><span class="quiz-label">Quiz 3</span></summary>
  <div class="quiz-window">

  <div class="quiz-question-text">
    A piezoelectric sensor ($d = 20\text{ pC/N}$, static capacitance $C = 2\text{ nF}$) is subjected to an unknown normal force $F(t)$. The output voltage $V(t)$ recorded across its electrodes is shown below:
  </div>

  <figure style="text-align: center; margin: 15px 0;">
    <img src="{{ site.baseurl }}{{ '/assets/images/tactile_perception/piezo_ex.png' }}"
         width="480px"
         alt="Oscilloscope trace of output potential V(t)">
  </figure>

  <hr style="margin: 20px 0; border: 0; border-top: 1px solid #ccc;">

  <div class="quiz-question-text">
    1) Based on the voltage curve $V(t)$ seen on the oscilloscope, which applied force $F(t)$ produced this output? (single answer possible)
  </div>

  <form id="piezo-dyn-q1">

  <div style="margin-bottom: 20px;">
    <div style="display: flex; align-items: flex-start; gap: 8px;">
      <input type="radio" name="piezo-dyn-q1" value="option1" id="opt1" style="margin-top: 3px;">
      <label for="opt1">
        Option A: $F(t)$ mirrors the voltage output curve.
      </label>
    </div>
    <div style="text-align: center; margin-top: 8px;">
      <img src="{{ site.baseurl }}{{ '/assets/images/tactile_perception/piezo_ex_A.png' }}"
           width="360px"
           alt="Option A Force Profile">
    </div>
  </div>

  <div style="margin-bottom: 20px;">
    <div style="display: flex; align-items: flex-start; gap: 8px;">
      <input type="radio" name="piezo-dyn-q1" value="option2" id="opt2" style="margin-top: 3px;">
      <label for="opt2">
        Option B: $F(t)$ is a step force applied at $t = 1.0\text{s}$ and released at $t = 3.5\text{s}$.
      </label>
    </div>
    <div style="text-align: center; margin-top: 8px;">
      <img src="{{ site.baseurl }}{{ '/assets/images/tactile_perception/piezo_ex_B.png' }}"
           width="360px"
           alt="Option B Force Profile">
    </div>
  </div>

  <div style="margin-bottom: 20px;">
    <div style="display: flex; align-items: flex-start; gap: 8px;">
      <input type="radio" name="piezo-dyn-q1" value="option3" id="opt3" style="margin-top: 3px;">
      <label for="opt3">
        Option C: $F(t)$ is first a positive force plateau held from $t = 1.0\text{s}$ to $t = 2.5\text{s}$, followed by an opposite negative force plateau held held from $t = 3.5\text{s}$ to $t = 5.0\text{s}$.
      </label>
    </div>
    <div style="text-align: center; margin-top: 8px;">
      <img src="{{ site.baseurl }}{{ '/assets/images/tactile_perception/piezo_ex_C.png' }}"
           width="360px"
           alt="Option C Force Profile">
    </div>
  </div>

  <div style="margin-bottom: 20px;">
    <div style="display: flex; align-items: flex-start; gap: 8px;">
      <input type="radio" name="piezo-dyn-q1" value="option4" id="opt4" style="margin-top: 3px;">
      <label for="opt4">
        Option D: $F(t)$ is a continuous sinusoidal force acting between $t = 1.0\text{s}$ and $t = 3.5\text{s}$.
      </label>
    </div>
    <div style="text-align: center; margin-top: 8px;">
      <img src="{{ site.baseurl }}{{ '/assets/images/tactile_perception/piezo_ex_D.png' }}"
           width="360px"
           alt="Option D Force Profile">
    </div>
  </div>

  <button type="button" onclick="checkMultipleTrueFalseMapped(
    'piezo-dyn-q1',
    'option2',
    {
      option1: 'Option A assumes output voltage directly tracks force. However, piezoelectric sensors generate voltage in response to changes in force ($\\frac{\\mathrm{d}F}{\\mathrm{d}t}$). Because the force decays after the initial spike, the sensor detects this decreasing pressure as a negative change, causing the output voltage to undershoot below zero rather than returning directly to zero.',
      option2: 'The initial positive voltage peak corresponds to a rapid compression ($+F$). Under a constant static load the voltage decays to $0\\text{ V}$. Finallly, releasing the force relaxes the film, producing a negative voltage spike.',
      option3: 'The release of the first force step would produce a second negative voltage spike, resulting in a different voltage signal structure.',
      option4: 'A sinusoidal force would generate a sine wave voltage output, rather than decaying to $0\\text{ V}$.'
    }
  )">
    Check Answer
  </button>

  <p id="piezo-dyn-q1-feedback"></p>
  </form>

  <hr style="margin: 20px 0; border: 0; border-top: 1px solid #ccc;">

  <div class="quiz-question-text">
    2) Still consider the voltage curve from above. Using the peak potential $V_{peak} = +2.0\text{ V}$, calculate the magnitude of the applied normal force $F$. (single answer possible)
  </div>

  <form id="piezo-dyn-q2">

  <input type="radio" name="piezo-dyn-q2" value="option1">
  $F = 20\text{ N}$ <br>

  <input type="radio" name="piezo-dyn-q2" value="option3">
  $F = 2\text{ N}$ <br>

  <input type="radio" name="piezo-dyn-q2" value="option4">
  $F = 0.2\text{ N}$ <br>

  <input type="radio" name="piezo-dyn-q2" value="option2">
  $F = 200\text{ N}$ <br><br>

  <button type="button" onclick="checkMultipleTrueFalseMapped(
    'piezo-dyn-q2',
    'option2',
    {
      option1: '$F = 20\\text{ N}$ is wrong. From $V = \\frac{d}{C} F$, we find to $F = \\frac{V \\cdot C}{d}$. We then have $F = \\frac{2.0\\text{ V} \\cdot 2 \\times 10^{-9}\\text{ F}}{20 \\times 10^{-12}\\text{ C/N}} = 200\\text{ N}$.',
      option2: ' ',
      option3: '$F = 2\\text{ N}$ is wrong. From $V = \\frac{d}{C} F$, we find to $F = \\frac{V \\cdot C}{d}$. We then have $F = \\frac{2.0\\text{ V} \\cdot 2 \\times 10^{-9}\\text{ F}}{20 \\times 10^{-12}\\text{ C/N}} = 200\\text{ N}$.',
      option4: '$F = 0.2\\text{ N}$ is wrong. From $V = \\frac{d}{C} F$, we find to $F = \\frac{V \\cdot C}{d}$. We then have $F = \\frac{2.0\\text{ V} \\cdot 2 \\times 10^{-9}\\text{ F}}{20 \\times 10^{-12}\\text{ C/N}} = 200\\text{ N}$.'
    }
  )">
    Check Answer
  </button>

  <p id="piezo-dyn-q2-feedback"></p>
  </form>

  <hr style="margin: 20px 0; border: 0; border-top: 1px solid #ccc;">

<div class="quiz-question-text">
  3) Consider the dynamic sensing limitations of piezoelectric sensors, in which of the following robotics scenarios would this type of sensor be a smart choice? (multiple answers possible)
</div>

<form id="piezo-dyn-q3">
  <input type="checkbox" name="piezo-dyn-q3" value="option1">
  Detecting the start of object slip during robotic manipulation.<br>

  <input type="checkbox" name="piezo-dyn-q3" value="option2">
  Measuring the net weight of an item held stationary in a warehouse gripper over several minutes.<br>

  <input type="checkbox" name="piezo-dyn-q3" value="option3">
  Measuring surface texture variations as a tactile finger moves across a material.<br>

  <input type="checkbox" name="piezo-dyn-q3" value="option4">
  Measuring the force intensity of a grip during object slip.<br><br>

  <button type="button" onclick="checkMultipleAnswersMapped(
    'piezo-dyn-q3',
    ['option1', 'option3'],
    {
      option1: 'A) Correct. Slipping generates dynamic forces that piezoelectric sensors are good at capturing.',
      option2: 'B) Incorrect. Static weight measurement over time causes the generated charge to decay to zero, making it inaccurate for long-term holds.',
      option3: 'C) Correct. Surface scanning produces continuous vibrations that piezoelectric sensors can measure.',
      option4: 'D) Incorrect. Piezoelectric sensors cannot accurately measure grip force intensity because the charge decays and the output voltage does not vary linearly with static force.'
    }
  )">
    Check Answer
  </button>

  <p id="piezo-dyn-q3-feedback"></p>
</form>

  </div>
</details>

#### D) Optical Sensors

We are going to have a look at two types of optical tactile sensors. First, sensors that measure a **change in light intensity** when the optical path is obstructed, then sensors that detect **changes in the light’s path** via internal reflection.

<h4 class="section-title">
  <span class="section-label">Type A: </span>
  Light Intensity Variation Sensor
</h4>

The most straightforward form of optical sensing relies on measuring the intensity of light between an **emitter** and a **detector**. To implement such a sensor, the following components are needed:

-  **Emitter:** Usually an infrared LED that injects light into the sensing area.
-  **Detector:** A photodiode or phototransistor that senses the light coming from the LED.
-  **Deformable cover:** A mechanically flexible layer (like silicone) that includes an internal structure to obstruct the light path.

When an external force is applied, it mechanically deforms the elastic membrane cover. This causes the internal **piston to move downward**, **obstructing** the light path between the emitter and the detector. Depending on the **magnitude** of the applied force, the path is obstructed more or less, creating a measurable variation in light intensity. <!--This variation is converted into a change in output voltage, making the **voltage proportional to the applied force** ($ V_{out} \propto F$), similar behavior as in the resistive tactile sensors seen earlier. REVIEW: The relationship between output voltage and applied force is not necessarily linear and generally requires calibration.-->
This variation is converted into a change in output voltage, <span style="color: magenta;">which can be used to <strong>estimate the applied force after calibration</strong>.</span>

The working principle is illustrated in the figure below.

<figure style="text-align: center;">
  <img src="{{ site.baseurl }}{{ '/assets/images/tactile_perception/optical_intensity_sensor.png' }}"
       width="450px"
       alt="Working principle of light intensity optical tactile sensor">
  <figcaption>
    <sub><i>
      Figure 15: Working principle of a light intensity optical tactile sensor. (a) In the initial state, light travels freely from emitter to detector, (b) During contact, the piston obstructs the optical path which diminishes the received light intensity 
      (<a href="https://link.springer.com/chapter/10.1007/978-94-007-0579-1_5" target="_blank">Tactile Sensing Technologies, Springer</a>)
    </i></sub>
  </figcaption>
</figure>

It is important to note that the **sensitivity** and **sensing range** of this type of sensor rely heavily on the mechanical properties of the membrane material. For instance, a stiffer material will increase the force range but decrease the sensitivity to light touches, whereas a softer material will be more sensitive but saturate more quickly under heavy loads.

The electrical circuit of such a sensor can be as simple as in the schematic below. 

Where:  

- **LED**: infrared emitter that provides the light source
- **PD (Photo Diode)**: infrared detector that receives the light
- **$R_{LED}$**: resistor used to fix the amount of light emitted by the LED
- **$R_{PD}$**: resistor that converts the current drawn by the PD into a measurable output voltage ($V_{out}$)

<figure style="text-align: center;">
  <img src="{{ site.baseurl }}{{ '/assets/images/tactile_perception/optical_sensor_light_intensity_electrical_circuit.png' }}"
       width="320px"
       alt="Electrical circuit of an optical light intensity tactile sensor">
  <figcaption>
    <sub><i>
      Figure 16: Electrical circuit of an optical light intensity tactile sensor, with an infrared LED emitter and a photodiode detector 
      (<a href="https://doi.org/10.1109/ICRoM48714.2019.9071868" target="_blank">L. Hajshahvaladi, A. Amralizadeh et al., ICRoM 2019</a>)
    </i></sub>
  </figcaption>
</figure>

<h4 class="section-title">
  <span class="section-label">Type B: </span>
  Light Path Variation Sensor
</h4>

A light path variation sensor is based on the optical phenomenon of **Total Internal Reflection** (TIR). For a quick reminder about TIR, have a look at the drop-down below.

<details class="optional-details" markdown="1">
  <summary class="optional-btn">
    <span class="optional-label">Reminder: Total internal reflection</span>
  </summary>

  <div class="optional-window">
    <p>
      <strong>Total internal reflection</strong> is a phenomenon that occurs when light travels from a medium with a higher refractive index to one with a lower refractive index ($n_1 > n_2$). Similar to the principle used in optical fibers, the light remains trapped within the first medium if it strikes the interface at an angle larger than a specific <strong>critical angle</strong> ($\theta_c$) with respect to the normal. 
    </p>
    <p>
      Mathematically, this occurs when $n_1 \sin \theta \geq n_2$. If this condition is met, the light is reflected back into the denser medium rather than being refracted.
    </p>

    <figure style="text-align: center;">
      <img src="{{ site.baseurl }}{{ '/assets/images/tactile_perception/total_internal_reflection.jpg' }}"
           width="600px"
           alt="Physics of Total Internal Reflection">
      <figcaption>
        <sub><i>
          Figure 17: Physics of refraction, the critical angle, and total internal reflection
          (<a href="https://avantierinc.com/resources/knowledge-center/what-is-total-internal-reflection-tir/" target="_blank">Avantier</a>)
        </i></sub>
      </figcaption>
    </figure>
  </div>
</details>

Light is injected into the edge of a transparent plate (acrylic board), which acts as a **waveguide**. Inside this waveguide, the light remains trapped (TIR) because it is surrounded by air, which has a lower refractive index. A soft **rubber sheet** with an array of small feelers is placed above the waveguide. 

When an object applies **force** to the rubber, these feelers collapse and make physical contact with the acrylic plate. This contact changes the refractive index at the interface (air is replaced by the rubber medium) which *frustrates* the internal reflection. At these exact points of contact, we now have **Frustrated Total Internal Reflection** (FTIR), causing light to scatter out of the waveguide. This creates bright patches of light that can be detected by an **optical sensor** (such as a CCD camera or photodiode array) placed beneath the waveguide. An illustration is shown below.

<figure style="text-align: center;">
  <img src="{{ site.baseurl }}{{ '/assets/images/tactile_perception/Light_Path_Variation_Sensor.png' }}"
       width="500px"
       alt="Working principle of an optical tactile sensor based on frustrated total internal reflection">
  <figcaption>
    <sub><i>
      Figure 18: Light path variation optical tactile sensor based on the principle of total internal reflection 
      (<a href="https://doi.org/10.5772/6619" target="_blank">M. Ohka, J. Takata et al., InTech 2008</a>)
    </i></sub>
  </figcaption>
</figure>

As **more force** is applied, the contact area between the rubber feelers and the waveguide increases. This causes more light to scatter, which the optical sensor perceives as a brighter patch. By calculating the **total brightness** of these patches, the system determines the **magnitude** of the normal force.  

This principle can be extended into a three-axis tactile sensor, also detecting **shear forces**. To do so, the flat waveguide is replaced by a **hemispherical waveguide**, which makes the sensor suitable to be integrated into a **robotic fingertip**.

As shown in panel (a) of the figure below, the fingertip utilizes an **acrylic dome** as the waveguide. Instead of a single contact point, several **sensing elements** (each containing an array of small **feelers**) are arranged along the curved surface. Same as before, the light is trapped inside this dome via TIR, until a force causes the feelers to touch the dome, scattering the light. These light signals are then redirected into a **CCD camera**, which observes the bright light patches.  

By analyzing the image data, it is possible to determine the magnitude and direction of the force:

- **Normal Force**: determined based on the total **brightness** of the light patches
- **Shear Force**: determined by tracking the movement of the **centroids** of the light patches

On panel (b) of the figure below, we can see an example in action. When a force is applied, the eight feelers of the tip appear to move to the left on the monitor.

<figure style="text-align: center;">

  <div style="display: flex; justify-content: center; gap: 20px; align-items: flex-end;">
    <div style="flex: 1;">
      <img src="{{ site.baseurl }}{{ '/assets/images/tactile_perception/3Axis_waveguide_sensor1.png' }}"
           width="300px"
           alt="Hemispherical three-axis optical tactile sensor design">
      <figcaption>
        <sub><i>
          (a) Design of the hemispherical tactile sensor integrated into a robotic fingertip
        </i></sub>
      </figcaption>
    </div>
    <div style="flex: 1;">
      <img src="{{ site.baseurl }}{{ '/assets/images/tactile_perception/3Axis_waveguide_sensor2.png' }}"
           width="300px"
           alt="Working principle of three-axis force detection">
      <figcaption>
        <sub><i>
          (b) Principle of three-axis force detection using a CCD camera and centroid tracking
        </i></sub>
      </figcaption>
    </div>
  </div>

  <figcaption style="margin-top: 15px;">
    <sub><i>
      Figure 19: Hemispherical three-axis optical tactile sensor 
      (<a href="https://doi.org/10.1109/ROBOT.2008.4543734" target="_blank">M. Ohka, N. Morisawa et al., ICRA 2008</a>)
    </i></sub>
  </figcaption>

</figure>

Optical tactile sensors don't react to **electromagnetic interference**, which can be useful in some applications.

<details class="quiz-details" markdown="1">
  <summary class="quiz-btn"><span class="quiz-label">Quiz 4</span></summary>
  <div class="quiz-window">

  <!-- QUESTION 1 -->
  <div class="quiz-question-text">
    1) Which advantage distinguishes optical tactile sensors (Type A and Type B) from resistive, capacitive and piezoelectric sensors?
    (single answer possible)
  </div>

  <form id="opt-q3">
    <input type="radio" name="opt-q3" value="option1">
    They can measure static loads without requiring any power supply.<br>

    <input type="radio" name="opt-q3" value="option2">
    They are immune to electromagnetic interference.<br>

    <input type="radio" name="opt-q3" value="option3">
    They do not require any flexible membrane or mechanical deformation layer.<br>

    <input type="radio" name="opt-q3" value="option4">
    Their output signal requires no electronic amplification or conversion.<br><br>

    <button type="button" onclick="checkMultipleTrueFalseMapped(
      'opt-q3',
      'option2',
      {
        option2: 'Because the sensing relies on optical light paths and scattering rather than electrical conductors, they do not react to electromagnetic interference.',
        option1: 'Optical sensors require active electrical components (LED emitters and cameras) to operate.',
        option3: 'Both Type A and Type B require deformable elastic membranes or rubber sheets with feelers to interact with the light path.',
        option4: 'Photodiodes and CCD cameras output currents/images that still require amplification/conversion into usable signals.'
      }
    )">
      Check Answer
    </button>
    <p id="opt-q3-feedback"></p>
  </form>

  <hr style="margin: 20px 0; border: 0; border-top: 1px solid #ccc;">

  <!-- QUESTION 2 -->
  <div class="quiz-question-text">
    2) The plot below shows the measured output voltage ($V_{out}$) versus applied force ($F$) for three identical light intensity optical sensors (Type A), each equipped with a cover membrane of different material stiffness (soft, intermediate, stiff).<br><br>
    Which curve corresponds to the <strong>soft membrane</strong>?
  </div>

  <div style="text-align: center; margin: 15px 0;">
    <img src="{{ site.baseurl }}{{ '/assets/images/tactile_perception/optical_stiffness_curves.png' }}"
         width="460px"
         alt="Transfer characteristic curves for different membrane stiffness">
  </div>

  <form id="opt-q2">
    <input type="radio" name="opt-q2" value="optionA">
    Curve A<br>
    
    <input type="radio" name="opt-q2" value="optionB">
    Curve B<br>
    
    <input type="radio" name="opt-q2" value="optionC">
    Curve C<br><br>

    <button type="button" onclick="checkMultipleTrueFalseMapped(
      'opt-q2',
      'optionA',
      {
        optionA: 'A softer membrane deforms easily under small loads (high sensitivity / steep initial slope), but the piston fully obstructs the light path early, causing the voltage to saturate quickly at $V_{max}$.',
        optionB: 'Curve B represents an intermediate stiffness offering a compromise between sensitivity and dynamic range.',
        optionC: 'Curve C represents a stiff membrane. It resists deformation, requiring much larger forces to move the piston, resulting in low sensitivity to light touches.'
      }
    )">
      Check Answer
    </button>
    <p id="opt-q2-feedback"></p>
  </form>

  <hr style="margin: 20px 0; border: 0; border-top: 1px solid #ccc;">

  <!-- QUESTION 3 -->
  <div class="quiz-question-text">
    3) A robotic gripper needs to handle small electronic components requiring contact forces between $0.2\text{ N}$ and $1.0\text{ N}$, as well as heavier metal parts requiring grip forces up to $8.5\text{ N}$<br><br>
    Based on the previous transfer curves, which membrane would be suitable of measuring across this force range without losing sensitivity at high loads?
  </div>

  <form id="opt-q2-followup">
    <input type="radio" name="opt-q2-followup" value="optA">
    Curve A<br>
    
    <input type="radio" name="opt-q2-followup" value="optB">
    Curve B<br>
    
    <input type="radio" name="opt-q2-followup" value="optC">
    Curve C<br><br>

    <button type="button" onclick="checkMultipleTrueFalseMapped(
      'opt-q2-followup',
      'optC',
      {
        optC: 'Curve C (stiff membrane) maintains a non-zero slope all the way past $8.5$ N without flattening out into saturation. While it sacrifices sensitivity at very low forces, it provides the broad range needed to measure also heavier loads.',
        optA: 'Curve A (soft membrane) completely saturates around $4$ N, meaning any force between $4$ N and $8.5$ N will almost output the identical maximum voltage ($V_{max}$), making it impossible to measure heavier parts.',
        optB: 'Curve B (intermediate membrane) begins to saturate around $6$ N to $7$ N, losing responsiveness before reaching the required $8.5$ N limit.'
      }
    )">
      Check Answer
    </button>
    <p id="opt-q2-followup-feedback"></p>
  </form>

  <hr style="margin: 20px 0; border: 0; border-top: 1px solid #ccc;">

  <!-- QUESTION 4 -->
  <div class="quiz-question-text">
    4) The three images below show the light patches recorded by the CCD sensor of a hemispherical FTIR robotic fingertip, similar to the one seen in the course, under three different contact states.<br><br>
    Select the correct applied force state for each monitor view:
  </div>

  <div style="display: flex; gap: 15px; justify-content: space-between; flex-wrap: wrap; margin-bottom: 20px;">
    
    <!-- State 1: Light Touch -->
    <div style="flex: 1; min-width: 200px; text-align: center; border: 1px solid #ccc; padding: 10px; border-radius: 5px;">
      <img src="{{ site.baseurl }}{{ '/assets/images/tactile_perception/optical_ex_monitor1.png' }}"
           width="100%" style="max-width: 170px; display: block; margin: 0 auto 10px auto;"
           alt="Monitor View 1">
      <select class="answer" data-answer="light" style="width: 100%; padding: 6px; font-size: 12px;">
        <option value="">-- Choose State --</option>
        <option value="normal">High normal force $+F_z$</option>
        <option value="shear">Moderate normal force $+F_z$ + rightward shear force $F_x$</option>
        <option value="light">Light normal force $+F_z$</option>
      </select>
    </div>

    <!-- State 2: High Normal Force -->
    <div style="flex: 1; min-width: 200px; text-align: center; border: 1px solid #ccc; padding: 10px; border-radius: 5px;">
      <img src="{{ site.baseurl }}{{ '/assets/images/tactile_perception/optical_ex_monitor2.png' }}"
           width="100%" style="max-width: 170px; display: block; margin: 0 auto 10px auto;"
           alt="Monitor View 2">
      <select class="answer" data-answer="normal" style="width: 100%; padding: 6px; font-size: 12px;">
        <option value="">-- Choose State --</option>
        <option value="normal">High normal force $+F_z$</option>
        <option value="shear">Moderate normal force $+F_z$ + rightward shear force $F_x$</option>
        <option value="light">Light normal force $+F_z$</option>
      </select>
    </div>

    <!-- State 3: Normal + Rightward Shear -->
    <div style="flex: 1; min-width: 200px; text-align: center; border: 1px solid #ccc; padding: 10px; border-radius: 5px;">
      <img src="{{ site.baseurl }}{{ '/assets/images/tactile_perception/optical_ex_monitor3.png' }}"
           width="100%" style="max-width: 170px; display: block; margin: 0 auto 10px auto;"
           alt="Monitor View 3">
      <select class="answer" data-answer="shear" style="width: 100%; padding: 6px; font-size: 12px;">
        <option value="">-- Choose State --</option>
        <option value="normal">High normal force $F_z$</option>
        <option value="shear">Moderate normal force $F_z$ + rightward shear force $F_x$</option>
        <option value="light">Light normal force $F_z$</option>
      </select>
    </div>

  </div>

  <button type="button" onclick="checkDropdownAnswers('optical-match-feedback')">Check Matching</button>
  <p id="optical-match-feedback" style="margin-top: 8px; font-weight: bold;"></p>

  </div>
</details>

#### E) Magnetism-Based Sensors

Magnetism-based tactile sensors work by measuring changes in a magnetic field caused by the mechanical deformation of an elastomer.

The design of a magnetism-based tactile sensor usually consists of a permanent magnet, that creates a constant magnetic field, placed on top of a **Hall sensor**.

<figure style="text-align: center;">
  <img src="{{ site.baseurl }}{{ '/assets/images/tactile_perception/magnetism_based_sensor_design.png' }}"
       width="300px"
       alt="Design of a magnetism-based tactile sensor">
  <figcaption>
    <sub><i>
      Figure 20: Structure of a magnetism-based tactile sensor, showing the permanent magnet (embedded in elastomer) and the Hall effect sensor at the base 
      (<a href="https://doi.org/10.3390/s16091356" target="_blank">H. Wang, G. De Boer et al., Sensors 2016</a>)
    </i></sub>
  </figcaption>
</figure>

A quick reminder about Hall sensors can be found in the drop-down below.

<details class="optional-details" markdown="1">
  <summary class="optional-btn">
    <span class="optional-label">Reminder: Hall sensor</span>
  </summary>

  <div class="optional-window">
    <p>
      The Hall sensor varies its output voltage in response to a magnetic field. It works based on the <strong>Hall effect</strong>: when a current-carrying conductor is placed in a magnetic field, the field exerts a transverse force on the charge carriers. This force pushes the electrons to one side of the conductor, creating a measurable voltage across it. This voltage is called the <strong>Hall voltage</strong>
    </p>
    <p>
      <!--  The Hall voltage is <strong>perpendicular</strong> to the direction of the electrical current, aswell as the direction of the magnetic field ($B$). By measuring this voltage, the sensor can determine the strength of the magnetic flux density.
      REVIEW: A single Hall element measures the magnetic flux density
      component perpendicular to its sensing plane. The Hall voltage is
      a potential difference measured across the transverse terminals. -->
      <span style="color: magenta;">The Hall voltage is measured across the sensing element, <strong>perpendicular to the direction of the electrical current</strong>. For a constant bias current, this voltage is proportional to the component of the magnetic flux density ($B$) <strong>perpendicular to the sensing plane</strong>.</span>
    </p>

    <p>
      On the schematic below, we can observe a conductor with current flowing through it from left to right, generated by a battery. When a magnet is placed on top, the magnetic field causes the Hall voltage to appear perpendicular to the current, which is measurable via the two <strong>electrodes</strong> placed on both sides of the conductor.
    </p>

    <figure style="text-align: center;">
      <img src="{{ site.baseurl }}{{ '/assets/images/tactile_perception/hall_effect.png' }}"
           width="300px"
           alt="The Hall Effect Principle">
      <figcaption>
        <sub><i>
          Figure 21: Schematic of the Hall Effect showing the generation of voltage perpendicular to current and magnetic field
          (<a href="https://www.electronics-tutorials.ws/electromagnetism/hall-effect.html" target="_blank">Electronics Tutorials</a>)
        </i></sub>
      </figcaption>
    </figure>

    <p>
    </p>
  </div>
</details>

Magnetism-based tactile sensors operate based on the **displacement** of the magnet relative to the Hall sensor. When an external force is applied, the elastomer body deforms, which moves the permanent magnet. 

The Hall sensor basically acts as a proximity and displacement detector. When a normal force is applied, the magnet moves closer to the sensor, increasing the magnetic flux density and the resulting Hall voltage. When shear forces are applied, the magnet moves laterally. To track this 3D movement, sensors use an **array of Hall elements** or an integrated **3D Hall chip**. By comparing the variations in magnetic field strength across these different elements, the system can determine the magnet's 3D position and calculate the force vector ($F_x$, $F_y$, $F_z$).

An example of the sensor in action is shown in the figure below:

<figure style="text-align: center;">
  <img src="{{ site.baseurl }}{{ '/assets/images/tactile_perception/magnetism_based_sensor_in_action.png' }}"
       width="400px"
       alt="Magnetism-based tactile sensor in action">
  <figcaption>
    <sub><i>
      Figure 22: Magnetism-based tactile sensor in action: the left panel illustrates the deformation under a pure normal force ($F_z$); the right panel shows the response to a transverse force causing lateral displacement of the magnet 
      (<a href="https://doi.org/10.3390/s16091356" target="_blank">H. Wang, G. De Boer et al., Sensors 2016</a>)
    </i></sub>
  </figcaption>
</figure>

In summary, the applied force displaces the magnet, which changes the magnetic field acting on the Hall sensor. In equations, it looks like this:

$$D = f_1(B)$$
$$F = f_2(D)$$

Where **$B$** is the magnetic flux density measured by the Hall sensor, **$D$** is the displacement of the magnet from its resting position and **$F$** is the external force applied to the sensor.

The functions are determined by the following factors:
* **$f_1$** is determined by the **magnetic properties** of the permanent magnet and its **spatial distance** relative to the sensor.
* **$f_2$** is determined by the **mechanical properties** of the elastomer, such as its Young's modulus and the specific geometric design of the elastomer.

Knowing $f_1$ and $f_2$, we can directly deduct the resulting force $F$ from the magnetic field:

$$F = f_2(f_1(B))$$

As with the optical tactile sensors, the **range and sensitivity** of this kind of sensor rely on the mechanical properties of the used elastomer (such as its stiffness or Young's modulus). A softer elastomer will allow for higher sensitivity to small forces, while a stiffer material will be better suited for high-range force sensing.

An example of magnetism-based tactile sensors can be found below.

<details class="optional-details" markdown="1">
  <summary class="optional-btn">
    <span class="optional-label">Complement: Magnetic tactile sensors in action</span>
  </summary>

  <div class="optional-window"><br>

  <div style="text-align: center;">
    <iframe width="640" height="360"
            src="https://www.youtube.com/embed/CmU8fq0Ivt8"
            title="YouTube video player"
            frameborder="0"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowfullscreen>
    </iframe>
  </div>
  <div style="text-align: center;">
      <sub><i>
        Melexis magnetic tactile sensor demo (available on <a href="https://youtu.be/CmU8fq0Ivt8">YouTube</a>)
      </i></sub>
  </div>

  <p>
    <em>Key points of the video:</em><br>
    This video shows a magnetic tactile sensor integrated into a robotic gripper. By measuring the 3D force vector, the robot can detect an object's orientation, calculate its center of gravity and manipulate it precisely.
  </p>

  </div>
</details>

---

<div class="quiz-question-text">
  Exercise 3: Force Estimation with a Magnetism-Based Tactile Sensor
</div>

<p>
  For this exercise, we consider the following linear relationships:
</p>

<p style="text-align: center;">
  \[ \Delta D = \frac{1}{S_B} \cdot \Delta B \quad \text{and} \quad \Delta F = K_E \cdot \Delta D \]
</p>

<p>
<!--
  Consider a calibrated sensor where the elastomer has a stiffness of \(K_E = 2.5\\ \text{N/mm}\) and the magnetic assembly has a sensitivity factor of \(S_B = 15\\ \text{mT/mm}\).

REVIEW: Use a space before the unit. A double backslash starts a new equation row.
-->
  Consider a calibrated sensor where the elastomer has a stiffness of \(K_E = 2.5{\color{magenta}\,\text{N/mm}}\) and the magnetic assembly has a sensitivity factor of \(S_B = 15{\color{magenta}\,\text{mT/mm}}\).
</p>

<div style="margin-left: 1.2em;">
  <p>
<!--
    <strong>1)</strong> During contact, the sensor records a magnetic flux density change of \(\Delta B = 36\\ \text{mT}\).<br>

REVIEW: Use a space before the unit. A double backslash starts a new equation row.
-->
    <strong>1)</strong> During contact, the sensor records a magnetic flux density change of \(\Delta B = 36{\color{magenta}\,\text{mT}}\).<br>
    Compute the displacement variation \(\Delta D\) of the magnet and the corresponding normal force variation \(\Delta F\).
  </p>
  <p>
<!--
    <strong>2)</strong> A normal contact force variation of \(\Delta F = 8\\ \text{N}\) is applied.<br>

REVIEW: Use a space before the unit. A double backslash starts a new equation row.
-->
    <strong>2)</strong> A normal contact force variation of \(\Delta F = 8{\color{magenta}\,\text{N}}\) is applied.<br>
    Compute the expected variation in magnetic flux density \(\Delta B\).
  </p>
  <p>
<!--
    <strong>3)</strong> The elastomer is replaced by a stiffer material with double the stiffness (\(K_E' = 2 K_E = 5\\ \text{N/mm}\)).<br>
    What will be the measured magnetic flux density change \(\Delta B'\) when the same \(\Delta F = 8\\ \text{N}\) force variation is applied?

REVIEW: Use a space before the unit. A double backslash starts a new equation row.
-->
    <strong>3)</strong> The elastomer is replaced by a stiffer material with double the stiffness (\(K_E' = 2 K_E = 5{\color{magenta}\,\text{N/mm}}\)).<br>
    What will be the measured magnetic flux density change \(\Delta B'\) when the same \(\Delta F = 8{\color{magenta}\,\text{N}}\) force variation is applied?
  </p>
</div>

<details class="solution-details" markdown="1">
  <summary class="solution-btn">
    <span class="solution-label">Solution</span>
  </summary>

  <div class="solution-window">

  <p><strong>1) Compute displacement variation and contact force variation</strong></p>

  <p>
<!--
    \[
    \Delta D = \frac{1}{S_B} \cdot \Delta B = \frac{36}{15} = \boxed{2.4\\ \text{mm}}
    \]

REVIEW: Use a space before the unit. A double backslash starts a new equation row.
-->
    \[
    \Delta D = \frac{1}{S_B} \cdot \Delta B = \frac{36}{15} = \boxed{2.4{\color{magenta}\,\text{mm}}}
    \]
  </p>

  <p>
<!--
    \[
    \Delta F = K_E \cdot \Delta D = 2.5 \times 2.4 = \boxed{6\\ \text{N}}
    \]

REVIEW: Use a space before the unit. A double backslash starts a new equation row.
-->
    \[
    \Delta F = K_E \cdot \Delta D = 2.5 \times 2.4 = \boxed{6{\color{magenta}\,\text{N}}}
    \]
  </p>

  <p>
    <strong>Answer:</strong>
<!--
    The magnet displacement variation is \(\Delta D = 2.4\\ \text{mm}\), corresponding to an applied contact force variation of \(\Delta F = 6\\ \text{N}\).

REVIEW: Use a space before the unit. A double backslash starts a new equation row.
-->
    The magnet displacement variation is \(\Delta D = 2.4{\color{magenta}\,\text{mm}}\), corresponding to an applied contact force variation of \(\Delta F = 6{\color{magenta}\,\text{N}}\).
  </p>

  <hr>

  <p><strong>2) Predict the magnetic flux density variation</strong></p>

  <p>
    Combining the two relations:
  </p>
  <p>
    \[
    \Delta F = K_E \cdot \Delta D = K_E \cdot \left(\frac{1}{S_B} \cdot \Delta B\right) \implies \Delta B = \frac{S_B}{K_E} \cdot \Delta F
    \]
  </p>

  <p>
    Substituting the given values:
  </p>
  <p>
<!--
    \[
    \Delta B = \frac{15}{2.5} \times 8 = \boxed{48\\ \text{mT}}
    \]

REVIEW: Use a space before the unit. A double backslash starts a new equation row.
-->
    \[
    \Delta B = \frac{15}{2.5} \times 8 = \boxed{48{\color{magenta}\,\text{mT}}}
    \]
  </p>

  <p>
    <strong>Answer:</strong>
<!--
    The expected magnetic flux density variation is \(\Delta B = 48\\ \text{mT}\).

REVIEW: Use a space before the unit. A double backslash starts a new equation row.
-->
    The expected magnetic flux density variation is \(\Delta B = 48{\color{magenta}\,\text{mT}}\).
  </p>

  <hr>

  <p><strong>3) Response with a stiffer elastomer membrane</strong></p>

  <p>
    Using the combined formula with the new stiffness \(K_E'\):
  </p>
  <p>
<!--
    \[
    \Delta B' = \frac{S_B}{K_E'} \cdot \Delta F = \frac{15}{5} \times 8 = \boxed{24\\ \text{mT}}
    \]

REVIEW: Use a space before the unit. A double backslash starts a new equation row.
-->
    \[
    \Delta B' = \frac{S_B}{K_E'} \cdot \Delta F = \frac{15}{5} \times 8 = \boxed{24{\color{magenta}\,\text{mT}}}
    \]
  </p>

  <p>
    <strong>Answer:</strong>
<!--
    The measured magnetic flux density change is \(\Delta B' = 24\\ \text{mT}\). Doubling the stiffness halves the sensor's variation in magnetic flux density for a given applied force.

REVIEW: Use a space before the unit. A double backslash starts a new equation row.
-->
    The measured magnetic flux density change is \(\Delta B' = 24{\color{magenta}\,\text{mT}}\). Doubling the stiffness halves the sensor's variation in magnetic flux density for a given applied force.
  </p>

  </div>
</details>

---

### Comparison of Tactile Sensing Technologies

Each tactile sensing technology comes with **trade-offs**, which must be considered for a given robotic application. The table below summarizes the **operating principles**, **measured signals**, **advantages** ($+$) and **limitations** ($-$) of the sensing technologies we have tackled on this page. Illustrations are also shown below.


<!-- Original entries:
REVIEW: Updated the comparison table consistently with Sections B
and D. Mechanically deformable capacitive sensors can detect insulating
objects. Optical sensor responses may be nonlinear, and their electronic readout can still be affected by electromagnetic interference.-->

| Technology | Operating Principle | Measured Signal | $+$ | $-$ |
| :--- | :--- | :--- | :--- | :--- |
| **Resistive** | Mechanical contact between two resistive sheets separated by spacers | $V_{x,\text{out}}$, $V_{y,\text{out}}$ | • Direct coordinate calculation of touch location<br>• Multi-strip variant enables simultaneous multi-touch detection and contact width estimation | • High wiring complexity and longer scanning times for multi-strip arrays |
| **Piezoresistive** | Mechanical deformation of the piezoresistive layer changes its electrical resistance | $\Delta R$ | • Low cost<br>• Simple readout electronics | • Hysteresis |
| **Capacitive** | Mechanical compression of the dielectric layer <span style="color: magenta;">or perturbation of the electric field</span> changes the sensor's capacitance | $\Delta C$ | • Can measure static touch and pressure<br>• Arrays enable multi-touch detection | • Susceptible to parasitic capacitance and environmental disturbances (e.g. water on surface)<br>• <span style="color: magenta;">Some touchscreen configurations require conductive objects</span> |
| **Piezoelectric** | Mechanical compression of the piezoelectric material accumulates charge on the material's surface | $V \approx \frac{d}{C} F$<br> (self-generated voltage) | • Active sensor (generates charge directly, requires no external current)<br>• Ideal for dynamic sensing: high-frequency vibrations or force onset | • Not suited for static loads |
| **Optical** | Mechanical deformation of a piston or rubber feelers changes light transmission along an optical path | • <span style="color: magenta;">$V_{\text{out}} = f(F)$</span> <br>• Scattered light spot brightness | • <span style="color: magenta;">Optical sensing path insensitive to electromagnetic interference</span> <br>• Sensitivity and force range can be modified by tuning membrane stiffness | • Can be bulky due to waveguides, light sources, or cameras<br>• Soft membranes can saturate at high loads, while stiffer membranes reduce sensitivity to light touches |
| **Magnetism-Based** | Applied force displaces permanent magnet relative to underlying Hall sensor | $\Delta B$ | • Full force vector measurement ($F_x, F_y, F_z$) using 3D Hall chips <br>• Sensitivity and force range can be modified by changing elastomer stiffness | • Susceptible to external magnetic disturbances |

<figure style="text-align: center;">
  <img src="{{ site.baseurl }}{{ '/assets/images/tactile_perception/overview1.jpg' }}"
       width="550px"
       style="display: block; margin: 0 auto 10px auto;"
       alt="Schematic illustrations of piezoresistive, capacitive and piezoelectric tactile sensing principles">
  <img src="{{ site.baseurl }}{{ '/assets/images/tactile_perception/overview2.jpg' }}"
       width="340px"
       style="display: block; margin: 0 auto;"
       alt="Schematic illustrations of magnetic and optical tactile sensing principles">
  <figcaption style="margin-top: 8px;">
    <sub><i>
      Figure 29: Schematic of the tactile sensing principles: (A) Piezoresistive, (B) Capacitive, (C) Piezoelectric, (D) Magnetic and (E) Optical 
      (<a href="https://doi.org/10.20517/ss.2022.34" target="_blank">J. Jin, S. Wang et al., Soft Sci. 2023</a>)
    </i></sub>
  </figcaption>
</figure>

There is **rarely only one** possible tactile sensing technology for a given application. To wrap up your understanding of the main tactile sensor types, try the quiz below.

<details class="quiz-details" markdown="1">
  <summary class="quiz-btn"><span class="quiz-label">Quiz 5</span></summary>
  <div class="quiz-window">

  <p>
    For each of the robotic scenarios below, decide if the given tactile sensor <strong>can be used</strong>. Pay attention to the situational constraints and recall the sensor's operating principles.
  </p>

  <!-- ===================== QUESTION 1: ===================== -->
  <div class="quiz-question-text">
    1) Scenario A:
  </div>

  <p>
    An MRI-guided surgical robot is used to palpate the patient's skin ahead of a surgical intervention. The surgial robot is working close to active MRI imaging equipment.
  </p>

  <figure style="text-align: center; margin: 12px 0;">
    <img src="{{ site.baseurl }}{{ '/assets/images/tactile_perception/mri_surgery.jpeg' }}"
         width="450px"
         alt="MRI-guided robotic surgical setup">
    <figcaption>
      <sub><i>
        Illustration of an MRI-guided robotic surgical setup 
        (<a href="https://doi.org/10.1007/s11701-025-02328-y" target="_blank">Y. Zhang, J. Yang et al., J. Robotic Surg. 2025</a>)
      </i></sub>
    </figcaption>
  </figure>

  <ul>
    <li><strong>Tactile sensor location:</strong> Mounted directly on the surgical tools.</li>
    <li><strong>Constraints:</strong> Strong magnetic fields, high electromagnetic interference.</li>
  </ul>

  <p>
    Decide if the following tactile sensors could be used in this scenario.
  </p>

  <form id="wrapup-q1">
    <p>
      <strong>Optical sensor</strong><br>
      <label><input type="radio" name="q1-s1" value="yes"> Yes</label>
      <label style="margin-left: 14px;"><input type="radio" name="q1-s1" value="no"> No</label>
    </p>
    <p id="q1-s1-feedback"></p>

    <p>
      <strong>Magnetism-based sensor</strong><br>
      <label><input type="radio" name="q1-s2" value="yes"> Yes</label>
      <label style="margin-left: 14px;"><input type="radio" name="q1-s2" value="no"> No</label>
    </p>
    <p id="q1-s2-feedback"></p>

    <p>
      <strong>Capacitive sensor</strong><br>
      <label><input type="radio" name="q1-s3" value="yes"> Yes</label>
      <label style="margin-left: 14px;"><input type="radio" name="q1-s3" value="no"> No</label>
    </p>
    <p id="q1-s3-feedback"></p>

    <button type="button" onclick="
      checkMultipleTrueFalseMapped('q1-s1', 'yes', {
        yes: ' ',
        no: 'It is immune to electromagnetic interference, so it is feasible here.'
      });
      checkMultipleTrueFalseMapped('q1-s2', 'no', {
        yes: 'It is susceptible to external magnetic disturbances.',
        no: ' '
      });
      checkMultipleTrueFalseMapped('q1-s3', 'yes', {
        yes: ' ',
        no: 'Capacitive sensors can measure touch and pressure in that scenario. Note: electromagnetic interference can affect capacitive sensors in practice, though that is not covered on this page.'
      });
    ">
      Check Answers
    </button>
  </form>

  <hr style="margin: 20px 0; border: 0; border-top: 1px solid #ccc;">

  <!-- ===================== QUESTION 2: ===================== -->
  <div class="quiz-question-text">
    2) Scenario B:
  </div>

  <p>
    An industrial gripper is used in a logistics warehouse to move around cardboard boxes. The gripper continuously monitors the steady clamping force.
  </p>

  <figure style="text-align: center; margin: 12px 0;">
    <img src="{{ site.baseurl }}{{ '/assets/images/tactile_perception/carboard_gripper.jpeg' }}"
         width="250px"
         alt="Industrial manipulator gripping a cardboard box">
    <figcaption>
      <sub><i>
        Image of an industrial gripper used to carry cardboard boxes 
        (<a href="https://www.directindustry.com/prod/dalmec/product-13956-1886326.html" target="_blank">Dalmec/DirectIndustry</a>)
      </i></sub>
    </figcaption>
  </figure>

  <ul>
    <li><strong>Tactile sensor location:</strong> Integrated onto the flat inner gripping pads of the gripper.</li>
    <li><strong>Constraints:</strong> Prolonged static loading (\(\frac{dF}{dt} = 0\)) over several minutes.</li>
  </ul>

  <p>
    Decide if the following tactile sensors could be used in this scenario.
  </p>

  <form id="wrapup-q2">
    <p>
      <strong>Piezoresistive sensor</strong><br>
      <label><input type="radio" name="q2-s1" value="yes"> Yes</label>
      <label style="margin-left: 14px;"><input type="radio" name="q2-s1" value="no"> No</label>
    </p>
    <p id="q2-s1-feedback"></p>

    <p>
      <strong>Piezoelectric sensor</strong><br>
      <label><input type="radio" name="q2-s2" value="yes"> Yes</label>
      <label style="margin-left: 14px;"><input type="radio" name="q2-s2" value="no"> No</label>
    </p>
    <p id="q2-s2-feedback"></p>

    <p>
      <strong>Capacitive sensor</strong><br>
      <label><input type="radio" name="q2-s3" value="yes"> Yes</label>
      <label style="margin-left: 14px;"><input type="radio" name="q2-s3" value="no"> No</label>
    </p>
    <p id="q2-s3-feedback"></p>

    <button type="button" onclick="
      checkMultipleTrueFalseMapped('q2-s1', 'yes', {
        yes: ' ',
        no: 'It can measure static force and pressure.'
      });
      checkMultipleTrueFalseMapped('q2-s2', 'no', {
        yes: 'It is not suited for static loads.',
        no: ' '
      });
      checkMultipleTrueFalseMapped('q2-s3', 'yes', {
        yes: ' ',
        no: 'It can measure static force and pressure.'
      });
    ">
      Check Answers
    </button>
  </form>

  <hr style="margin: 20px 0; border: 0; border-top: 1px solid #ccc;">

  <!-- ===================== QUESTION 3: ===================== -->
  <div class="quiz-question-text">
    3) Scenario C:
  </div>

  <p>
    A robotic arm is used for pick-and-place tasks. It is operated through direct human touch by drawing gestures on a tactile skin
  </p>

  <figure style="text-align: center; margin: 12px 0;">
    <img src="{{ site.baseurl }}{{ '/assets/images/tactile_perception/HRI_gesture_command.jpg' }}"
         width="360px"
         alt="Human-robot interaction using touch gestures on a tactile skin around a robotic arm">
    <figcaption>
      <sub><i>
        Human-robot interaction with tactile skin on a robotic arm 
        (<a href="https://doi.org/10.48550/arXiv.2509.25951" target="_blank">C. Lam, X. Chen et al., 2025</a>)
      </i></sub>
    </figcaption>
  </figure>

  <ul>
    <li><strong>Tactile sensor location:</strong> Mounted directly around a robot link as a thin outer sensing layer.</li>
    <li><strong>Constraints:</strong> Thin profile required.</li>
  </ul>

  <p>
    Decide if the following tactile sensors could be used in this scenario.
  </p>

  <form id="wrapup-q3">
    <p>
      <strong>Capacitive sensor</strong><br>
      <label><input type="radio" name="q3-s1" value="yes"> Yes</label>
      <label style="margin-left: 14px;"><input type="radio" name="q3-s1" value="no"> No</label>
    </p>
    <p id="q3-s1-feedback"></p>

    <p>
      <strong>Resistive sensor</strong><br>
      <label><input type="radio" name="q3-s2" value="yes"> Yes</label>
      <label style="margin-left: 14px;"><input type="radio" name="q3-s2" value="no"> No</label>
    </p>
    <p id="q3-s2-feedback"></p>

    <p>
      <strong>Optical sensor</strong><br>
      <label><input type="radio" name="q3-s3" value="yes"> Yes</label>
      <label style="margin-left: 14px;"><input type="radio" name="q3-s3" value="no"> No</label>
    </p>
    <p id="q3-s3-feedback"></p>

    <button type="button" onclick="
      checkMultipleTrueFalseMapped('q3-s1', 'yes', {
        yes: ' ',
        no: 'Capacitive tactile sensors can form thin surface layers and detect touch.'
      });
      checkMultipleTrueFalseMapped('q3-s2', 'yes', {
        yes: ' ',
        no: 'Resistive tactile sensors can be made thin and support touch localization on a surface.'
      });
      checkMultipleTrueFalseMapped('q3-s3', 'no', {
        yes: 'Optical sensors can be bulky due to waveguides, light sources or cameras. It makes them unsuitable for thin tactile skins.',
        no: ' '
      });
    ">
      Check Answers
    </button>
  </form>

  <hr style="margin: 20px 0; border: 0; border-top: 1px solid #ccc;">

  <!-- ===================== QUESTION 4: ===================== -->
  <div class="quiz-question-text">
    4) Scenario D:
  </div>

  <p>
    A robotic manipulator picks up, holds and releases mechanical parts during an assembly task.
  </p>

  <figure style="text-align: center; margin: 12px 0;">
    <img src="{{ site.baseurl }}{{ '/assets/images/tactile_perception/robotic_assembly_grip.png' }}"
         width="360px"
         alt="Robotic arm and gripper manipulating mechanical parts on an assembly table">
    <figcaption>
      <sub><i>
        Robotic gripper manipulating a mechanical part 
        (<a href="https://doi.org/10.48550/arXiv.2406.05331" target="_blank">K. Ota, D. K. Jha et al., 2024</a>)
      </i></sub>
    </figcaption>
  </figure>

  <ul>
    <li><strong>Tactile sensor location:</strong> Mounted on the inner surface of the robot gripper.</li>
    <li><strong>Constraints:</strong> Force measurement across loading and unloading cycles without hysteresis.</li>
  </ul>

  <p>
    Decide if the following tactile sensors could be used in this scenario.
  </p>

  <form id="wrapup-q4">
    <p>
      <strong>Optical sensor</strong><br>
      <label><input type="radio" name="q4-s1" value="yes"> Yes</label>
      <label style="margin-left: 14px;"><input type="radio" name="q4-s1" value="no"> No</label>
    </p>
    <p id="q4-s1-feedback"></p>

    <p>
      <strong>Piezoresistive sensor</strong><br>
      <label><input type="radio" name="q4-s2" value="yes"> Yes</label>
      <label style="margin-left: 14px;"><input type="radio" name="q4-s2" value="no"> No</label>
    </p>
    <p id="q4-s2-feedback"></p>

    <p>
      <strong>Capacitive sensor</strong><br>
      <label><input type="radio" name="q4-s3" value="yes"> Yes</label>
      <label style="margin-left: 14px;"><input type="radio" name="q4-s3" value="no"> No</label>
    </p>
    <p id="q4-s3-feedback"></p>

    <button type="button" onclick="
      checkMultipleTrueFalseMapped('q4-s1', 'yes', {
        yes: ' ',
        no: 'Optical tactile sensors measure force accurately without hysteresis.'
      });
      checkMultipleTrueFalseMapped('q4-s2', 'no', {
        yes: 'Piezoresistive sensors suffer from hysteresis, which limits repeatable force readings across loading and unloading.',
        no: ' '
      });
      checkMultipleTrueFalseMapped('q4-s3', 'yes', {
        yes: ' ',
        no: 'Capacitive tactile sensors measure force accurately without hysteresis.'
      });
    ">
      Check Answers
    </button>
  </form>

  </div>
</details>

---

### Advanced Tactile Sensing

<!-- Most tactile sensor technologies are rigid and limited to specific industrial tasks.REVIEW: Rigidity depends on the mechanical implementation and materials of the sensor. Several tactile sensing technologies can also be implemented using flexible substrates.-->
<span style="color: magenta;">Some conventional tactile sensors are integrated into rigid structures, which limits their ability to conform to curved or deformable surfaces.</span> However, there are applications where flexibility is needed, such as **soft robotics**, **human-machine interfaces** and **wearable electronics**.

In these fields, sensors must act more like biological skin: protecting internal components while providing feedback during contact with humans or fragile objects. It is important to note that these advanced sensors do not necessarily rely on new physical principles. Their transduction (capacitive, resistive, etc.) remains the same as previously discussed. But instead, the advancement lies more in **materials science**, which allows these sensing elements to be integrated into flexible or stretchable substrates.

We distinguish sensors based on how they conform to the robot's body:

- **Flexible sensors**: Designed to be **bendable**, allowing them to conform to simple curved surfaces like a robot’s forearm.
- **Stretchable sensors**: Designed to both **bend and expand**, making them useful for covering moving joints, like a robotic elbow.

The development of such sensors is in part made possible by **additive manufacturing (3D printing)**, which allows the integration of sensing elements directly into soft structures.

Below, we explore examples of how these sensors are implemented.

#### A) Flexible Capacitive Tactile Sensors

The design is based on a sandwich structure that uses common materials like paper and flexible polymers to create a capacitiv sensor capable of detecting pressure.

<h4 class="section-title">
  Multi-Layer Design and Fabrication:
</h4>

The sensor is fabricated through **all-inkjet-printing**, a manufacturing method that allows for a multi-layered structure where the sensing elements are deposited directly on the flexible substrates. The different layers are:

- **Substrate:** A thin polyethylene naphthalate (PEN) film serves as the flexible base.
- **Bottom Electrode:** A conductive ink made of **silver nanoparticles (AgNPs)** is printed directly onto the PEN to form the bottom electrode.
- **Dielectric Layer:** A layer of **Ecoflex** silicone is coated over the bottom electrode to act as the dielectric medium.
- **Spacer:** A piece of **paper** is tiled on top of the Ecoflex. It acts as a porous dielectric material that separates the electrodes and provides a stable surface for the second electrode.
- **Top Electrode:** A second layer of conductive silver nanoparticles is printed on top of the paper.
- **Encapsulation:** The entire device is sealed with another layer of Ecoflex to maintain flexibility and protect the components.

The manufacturing of these layers is shown in the figure below.

<figure style="text-align: center;">
  <img src="{{ site.baseurl }}{{ '/assets/images/tactile_perception/inkjet_printed_fabrication.png' }}"
       width="600px"
       alt="Manufacturing steps for an inkjet-printed capacitive sensor">
  <figcaption>
    <sub><i>
      Figure 23: Step-by-step fabrication of the capacitive tactile sensor via 3D printing, showing the layering of PEN, silver electrodes, Ecoflex and paper 
      (<a href="https://doi.org/10.1002/admt.201800703" target="_blank">S.Fu, J.Tao et al., Adv. Mater. Technol. 2019</a>)
    </i></sub>
  </figcaption>
</figure>

<h4 class="section-title">
  Working Principle:
</h4>

The working principle is identical to the capacitive sensors we have seen earlier. When external pressure is applied, the **dielectric layers** (Ecoflex and paper) compress, reducing the distance between the top and bottom silver electrodes. This reduction in separation leads to an **increase** in the measured **capacitance**.

As shown in the right plot of the figure below, the relative change in capacitance ($\Delta C/C_0$) is sensitive to the applied pressure. The bigger the applied pressure, the bigger the change in capacitance.

<figure style="text-align: center;">

  <div style="display: flex; justify-content: center; gap: 20px; align-items: flex-end;">
    <div style="flex: 1;">
      <img src="{{ site.baseurl }}{{ '/assets/images/tactile_perception/capacitive_pressing.png' }}"
           width="200px"
           alt="Physical pressing of the capacitive sensor">
      <figcaption>
        <sub><i>
          (a) Illustration of the sensor deformation under physical pressing
        </i></sub>
      </figcaption>
    </div>
    <div style="flex: 1;">
      <img src="{{ site.baseurl }}{{ '/assets/images/tactile_perception/capacitive_pressure_plot.png' }}"
           width="350px"
           alt="Capacitance change plot">
      <figcaption>
        <sub><i>
          (b) Relative capacitance change ($\Delta C/C_0$) as a function of applied pressure
        </i></sub>
      </figcaption>
    </div>
  </div>

  <figcaption style="margin-top: 15px;">
    <sub><i>
      Figure 24: Flexible capacitive tactile sensor in action
      (<a href="https://doi.org/10.1002/admt.201800703" target="_blank">S.Fu, J.Tao et al., Adv. Mater. Technol. 2019</a>)
    </i></sub>
  </figcaption>

</figure>

<h4 class="section-title">
  Sensing Arrays:
</h4>

These individual units can be scaled into a **flexible sensing array** using the same inkjet printing process.

An example of usage of such a flexible sensing array would be the attachment directly to human skin, such as the back of the hand, to map pressure distribution (illustrated in the figure below). This could be useful for **human-machine interaction**, allowing a user to interact with a computer or **control a robotic system** through a skin-mounted interface that identifies the position and intensity of touch across a wide area.

<figure style="text-align: center;">

  <div style="display: flex; justify-content: center; gap: 20px; align-items: flex-end;">
    <div style="flex: 1;">
      <img src="{{ site.baseurl }}{{ '/assets/images/tactile_perception/capacitive_array_design.png' }}"
           width="350px"
           alt="3D schematic of the sensing array">
      <figcaption>
        <sub><i>
          (a) Schematic of the $4 \times 4$ pixel sensing array
        </i></sub>
      </figcaption>
    </div>
    <div style="flex: 1;">
      <img src="{{ site.baseurl }}{{ '/assets/images/tactile_perception/capacitive_array_skin.png' }}"
           width="200px"
           alt="Flexible array mounted on skin">
      <figcaption>
        <sub><i>
          (b) The flexible array mounted on the back of a human hand to detect contact
        </i></sub>
      </figcaption>
    </div>
  </div>

  <figcaption style="margin-top: 15px;">
    <sub><i>
      Figure 25: Flexible capacitive tactile sensing array
      (<a href="https://doi.org/10.1002/admt.201800703" target="_blank">S.Fu, J.Tao et al., Adv. Mater. Technol. 2019</a>)
    </i></sub>
  </figcaption>

</figure>

#### B) Stretchable Resistive Tactile Sensor

Now, let's have a look at a **stretchable** resistive tactile sensor, in opposition to the flexible sensor seen above. Again, by using a multimaterial 3D printing approach, the sensing elements are directly integrated into a soft matrix that can conform to and move with human skin or soft robotic joints.

<h4 class="section-title">
  Multi-Layer Design and Fabrication:
</h4>

The layers are composed of:

- **Base and isolating layers:** These are printed using a silicone ink which provides stretchability and electrical isolation.
- **Electrodes:** The top and bottom electrodes are printed using a silver nanoparticle Ag/silicone ink. The concentration is chosen to balance electrical conductivity with mechanical stretchability.
- **Sensor layer:** It is also printed using an Ag/silicone ink, but with a different concentration. The specific silver loading is near the *percolation threshold*, making the electrical properties of the layer very sensitive to physical deformation.
- **Supporting layer:** An additional layer made of Pluronic ink is used during printing to support the top electrode and is later dissolved by immersing the sensor in water.

The structure is printed from the bottom up in **eight sequential steps**, shown below:

<figure style="text-align: center;">
  <img src="{{ site.baseurl }}{{ '/assets/images/tactile_perception/stretchable_res_fabrication.png' }}"
       width="700px"
       alt="3D printing process of the stretchable tactile sensor">
  <figcaption>
    <sub><i>
      Figure 26: 3D printing process of the stretchable resistive tactile sensor, illustrating the layering of silicone and silver electrodes
      (<a href="https://doi.org/10.1002/adma.201701218" target="_blank">S.-Z.Guo, K.Qiu et al., Adv. Mater. 2017</a>)
    </i></sub>
  </figcaption>
</figure>

<h4 class="section-title">
  Working Principle:
</h4>

The sensor layer is printed as a 3D cylinder wall that connects the top and bottom electrodes. When the structure is **compressed**, the silver nanoparticles within the sensor layer are forced to pack more closely together. This increases the electrical **conduction** pathways, leading to a **decrease** in the electrical **resistance**. As a result, when a constant voltage is applied, the measured **current increases**.

<figure style="text-align: center;">
  <img src="{{ site.baseurl }}{{ '/assets/images/tactile_perception/stretchable_res_structure.png' }}"
       width="500px"
       alt="Exploded view of the stretchable sensor structure">
  <figcaption>
    <sub><i>
      Figure 27: Schematic of the strechable resistive tactile sensor: (a) Exploded view showing the layers; (b) Side view of the completed monolithic sensor 
      (<a href="https://doi.org/10.1002/adma.201701218" target="_blank">S.-Z.Guo, K.Qiu et al., Adv. Mater. 2017</a>)
    </i></sub>
  </figcaption>
</figure>

<h4 class="section-title">
  Application:
</h4>

Here is an example of how this type of sensor can be used in **wearable electronics**. By mounting it directly onto the wrist, it can monitor a human **pulse**. The small mechanical pressure exerted by the expansion of arteries during a heartbeat is enough to deform the sensor layer and change its resistance. In the left panel of the figure below, we can see how the sensor was mounted on the wrist, whereas on the right we can see plots of current changes monitored by the sensor, first in a sedentary state, then immediately after exercise.

<figure style="text-align: center;">

  <div style="display: flex; justify-content: center; gap: 20px; align-items: flex-end;">
    <div style="flex: 1;">
      <img src="{{ site.baseurl }}{{ '/assets/images/tactile_perception/pulse_wrist.png' }}"
           width="270px"
           alt="Sensor mounted on wrist for pulse monitoring">
      <figcaption>
        <sub><i>
          (a) Tactile sensor mounted above the radial artery
        </i></sub>
      </figcaption>
    </div>
    <div style="flex: 1;">
      <img src="{{ site.baseurl }}{{ '/assets/images/tactile_perception/pulse_plot.png' }}"
           width="430px"
           alt="Current change signals of radial pulse">
      <figcaption>
        <sub><i>
          (b) Pulse signals detected under sedentary and post-exercise states
        </i></sub>
      </figcaption>
    </div>
  </div>

  <figcaption style="margin-top: 15px;">
    <sub><i>
      Figure 28: Stretchable resistive tactile sensor used for radial pulse monitoring
      (<a href="https://doi.org/10.1002/adma.201701218" target="_blank">S.-Z.Guo, K.Qiu et al., Adv. Mater. 2017</a>)
    </i></sub>
  </figcaption>
</figure>

---

### Difficulties of Tactile Sensing

When used in robotics, tactile sensors often need to cover **broad areas**. Scaling up individual sensors creates challenges in **physical integration** and in **data processing**. To cover larger areas, tactile sensor arrays are formed out of hundreds of individual sensing elements, the so-called **taxels**. A taxel is the smallest sensing unit of a tactile skin, similar to a **pixel** of a camera. Depending on the design, a taxel can be a single sensing element or a small module that combines several sensors and a microcontroller.

Below we address the main difficulties of tactile skins, such as **wiring**, **data transfer** and **power consumption**.

#### A) Wiring

The most immediate problem with scaling is the **physical connection** between the taxels and the controller. Let's consider the simplest, brute-force wiring case, where each taxel is individually connected to the controller. Assuming that each taxel needs 4 wires (for example two data lines and two power lines), a system with $n$ taxels would require **$4n$ wires**. For a robot covered in thousands of taxels, this leads to a huge amount of wiring. Thick wire bundles make the robot stiff and can be problematic in moving joints.

To reduce the number of wires, different wiring architectures have been developed:

- **Common Bus Architecture:** Multiple taxels are connected to the main controller using the same physical wires.
- **Modular Architecture:** Multiple taxels are grouped into patches to form a module with its own microcontroller. Modules are then linked to the main controller.
- **Cellular Architecture:** Each taxel has its own local microcontroller and is connected to its adjacent taxels. Data hops from taxel to taxel until reaching the main controller.

These architectures are detailed below.

<h4 class="section-title">
  Common Bus Architecture
</h4>

As mentioned, in **common bus architectures**, instead of each taxel having a direct line to the controller, multiple taxels share the same wires.

In the figure below, each **taxel** integrates a force sensor, an analog-to-digital converter (ADC) and a bus controller. All taxels are connected in parallel to shared power lines (*VDD18*, *VDD33*, *GND*) and a common *DATA* line. When an external force acts on a force sensor, the corresponding taxel transmits a **sensing data packet with an ID** to a relay node, which forwards the data to the computer (the main controller).

<figure style="text-align: center;">
  <div style="display: flex; justify-content: center; gap: 20px; align-items: flex-end;">
    <div style="flex: 1;">
      <img src="{{ site.baseurl }}{{ '/assets/images/tactile_perception/bus_architecture_a.png' }}"
           width="350px"
           alt="Circuit diagram of common bus sensor integration">
      <figcaption>
        <sub><i>
          (a) Schematic of a common bus wiring system
        </i></sub>
      </figcaption>
    </div>
    <div style="flex: 1;">
      <img src="{{ site.baseurl }}{{ '/assets/images/tactile_perception/bus_architecture_b.png' }}"
           width="300px"
           alt="Micrograph of integrated sensor bus">
      <figcaption>
        <sub><i>
          (b) Integrated taxels sharing a flexible common bus
        </i></sub>
      </figcaption>
    </div>
  </div>
  <figcaption style="margin-top: 15px;">
    <sub><i>
      Figure 29: Implementation of a common bus architecture to reduce wiring
      (<a href="https://doi.org/10.1109/Transducers.2013.6627370" target="_blank">M. Makihata, M. Muroyama et al., Transducers 2013</a>)
    </i></sub>
  </figcaption>
</figure>

The difficulty of the common bus architecture is that all taxels share the same data line: the controller has to know which taxel the data is coming from and two taxels should not send at the same time. This is why each data packet carries an ID.

<!--
To solve this problem, various **multiplexing protocols** exist, like for example:

- **Time Multiplexing:** Sensors are read one after another. The controller knows which sensor the data belongs to based on the specific time slot in which the signal arrives.

- **Frequency Multiplexing:** Each sensor is assigned a unique frequency. All sensors can send data simultaneously over the same wire, and the controller uses filters to separate the signals.
-->

<h4 class="section-title">
  Modular Architecture
</h4>

Next, in **modular architectures**, each taxel connects directly to a local sensor module that acquires and preprocesses the tactile data. These sensor modules then communicate over a bus with the **main controller**. This confines the dense wiring to each module, so the wiring to the main controller is much lighter. A further advantage is that individual modules can be swapped out easily and independently.

In the schematic below, each **sensor array** (a group of taxels) connects to a **sensor module** (the local controller). Multiple sensor modules share an **I²C bus** to the **main controller**, which forwards the data to the host computer.

<figure style="text-align: center;">
  <img src="{{ site.baseurl }}{{ '/assets/images/tactile_perception/modular_system_architecture.png' }}"
       width="480px"
       alt="Modular tactile architecture showing sensor arrays, sensor modules, I2C bus, main controller, and PC (ROS)">
  <figcaption>
    <sub><i>
      Figure 30: Schematic of a modular tactile sensor architecture 
      (<a href="https://doi.org/10.1109/IROS51168.2021.9635851" target="_blank">N. Fiedler, P. Ruppel et al., IROS 2021</a>)
    </i></sub>
  </figcaption>
</figure>

<h4 class="section-title">
  Cellular Architecture
</h4>

Lastly, in **cellular architectures**, the tactile skin is organised as a network of self-contained sensing cells. Each taxel has its own local microcontroller and is directly linked to adjacent taxels. The links carry data in both directions, as well as power.

The figure below shows such a cellular network. Each hexagon represents a taxel (*ID 1* to *ID 10*). The neighbouring IDs are written along its edges and the bold edge segments mark the active connections between neighbouring cells. The **blue lines** show how packets hop from cell to cell until they reach one of the two interfaces (*Interface 1* and *Interface 2*) connected to the main controller.

A major advantage of this architecture is that, since each cell has several connections, data can be re-routed around broken links. Each cell can also discover its neighbours automatically during a self-organisation process, instead of relying on fixed routing.

<figure style="text-align: center;">
  <img src="{{ site.baseurl }}{{ '/assets/images/tactile_perception/cellular_network_routing.png' }}"
       width="360px"
       alt="Cellular network of hexagonal sensor cells routing data to Interface 1 and Interface 2">
  <figcaption style="margin-top: 15px;">
    <sub><i>
      Figure 31: Schematic of a cellular tactile sensing network
      (<a href="https://doi.org/10.1080/01691864.2014.952493" target="_blank">P. Mittendorfer et al., Advanced Robotics 2015</a>)
    </i></sub>
  </figcaption>
</figure>

In practice, tactile systems often combine the different wiring architectures.

#### B) Data Transfer

As the number of taxels in an array increases, the volume of generated information increases as well and affects the robot's ability to interact with its environment in **real-time**.

A primary cause of this problem is how data is acquired and transmitted. If tactile arrays are read sequentially with scanning algorithms, a significant **time latency** is introduced between the first and last taxel measurement. In sequential scanning, every taxel is read out, even when most of the tactile skin is untouched. This is were event-driven sensing comes in, in oppositon to clock-driven sensing.

<!--
Here are some solutions to address the data problem:

- **Event-Driven Sensing:** This method replaces continuous scanning with *send-on-delta* logic. Sensors only transmit data when a significant change is detected, such as a new contact. This keeps the communication network quiet when there is no interaction and reduces the amount of data.

- **Edge Computing** Instead of sending all raw data to the central controller, data processing is distributed to local microcontrollers. By filtering noise and only sending essential tactile features, the amount of data traveling through the main bus is minimized.

- **Machine Learning Methods:** It is also possible to enhance tactile perception using AI algorithms, without needing additional tactile sensors. By combining strategically placed sensors with machine learning, the system can predict high-resolution tactile maps from a smaller amount of data.
-->

<h4 class="section-title">
  Event-Driven Sensing
</h4>

**Event-driven sensing** reduces unnecessary data traffic by transmitting information only when meaningful changes occur, rather than sending data at a fixed clock rate. Because tactile contact is sparse in time and space, most taxels experience little or no change during long periods.

A simple way to implement event-driven sensing is the **send-on-delta** principle: a taxel checks locally the difference between its current reading $x(t_k)$ and the last value it transmitted to the main controller, $x(t_{K_{i-1}})$. An **event** is generated and the current tactile value is sent only when the difference reaches or exceeds a threshold $\delta$:

$$\delta \le \lvert x(t_k) - x(t_{K_{i-1}}) \rvert$$

where $t_k = k\,T_s$ is the time of the $k$-th sample ($T_s$ the sampling period of the taxel), $x(t_k)$ is the current reading, $t_{K_{i-1}}$ is the time of the last event, $x(t_{K_{i-1}})$ is the last transmitted value and $\delta$ is the threshold.

The figure below shows this principle on a robot arm covered with hexagonal skin cells, each one acting as a taxel. Most of the skin is not touched: only the cells under the hands are stimulated, and they light up in red and blue while the others stay green. Only these cells generate events, which are sent towards the main controller. The zoomed cell shows the send-on-delta rule that triggers such an event.

<figure style="text-align: center;">
  <img src="{{ site.baseurl }}{{ '/assets/images/tactile_perception/event_driven_skin.png' }}"
       width="500px"
       alt="Event-driven robot skin generating discrete events above a delta threshold and sending them over UART">
  <figcaption>
    <sub><i>
      Figure 32: Event-driven tactile sensing using the send-on-delta principle
      (<a href="https://doi.org/10.1109/JPROC.2019.2933348" target="_blank">G. Cheng et al., Proceedings of the IEEE 2019</a>)
    </i></sub>
  </figcaption>
</figure>

Event-driven sensing keeps the data bus quiet **during static or idle periods** and reduces the processing load of the main controller. The downside is a **lower temporal precision**, which is limited by the sampling rate of the taxel. There is also a varying load on the main controller when many events occur at once.

#### C) Power Consumption

A final challenge is the **power consumption** of large tactile arrays, which is a problem for battery-powered systems such as humanoids or prosthetics. Batteries require frequent recharging, which reduces the overall autonomy of the device.

To get an order of magnitude, let's have a look at the capacitive skin developed for the humanoid **iCub** by <a href="https://doi.org/10.1109/TRO.2011.2132930" target="_blank">A. Schmitz et al.</a> The figure below shows the hand and forearm of the robot covered with this tactile skin.

<figure style="text-align: center;">
  <img src="{{ site.baseurl }}{{ '/assets/images/tactile_perception/icub_skin_hand.png' }}"
       width="360px"
       alt="Hand and forearm of the iCub robot covered with capacitive tactile skin">
  <figcaption>
    <sub><i>
      Figure 33: Hand and forearm of the humanoid iCub covered with tactile skin
      (<a href="https://doi.org/10.1109/TRO.2011.2132930" target="_blank">A. Schmitz et al., IEEE Trans. Robot. 2011</a>)
    </i></sub>
  </figcaption>
</figure>

The skin is made of **triangular modules**, each carrying **12 capacitive sensors**. The next figure shows how the skin is built. First the **support** shaped to fit the body part, then the **triangular tactile network** covering it and finally the triangles bonded to the support and covered with a layer of silicone foam.

<figure style="text-align: center;">
  <img src="{{ site.baseurl }}{{ '/assets/images/tactile_perception/icub_skin_forearm_modules.png' }}"
       width="640px"
       alt="Construction steps of the iCub skin: support, mesh of triangular modules, and silicone foam cover">
  <figcaption>
    <sub><i>
      Figure 34: Construction of the iCub tactile skin on the forearm. From left to right: support, triangular network, and assembly covered with silicone foam
      (<a href="https://doi.org/10.1109/TRO.2011.2132930" target="_blank">A. Schmitz et al., IEEE Trans. Robot. 2011</a>)
    </i></sub>
  </figcaption>
</figure>

The power consumption of this tactile skin is given below.

| **Power consumption per square meter** | $\approx 5\ \text{W/m}^2$ |

The capacitive sensing element itself draws almost no current. The power is mainly consumed by the **electronics** that read it. Each module carries a ADC and a **microcontroller** board collects the data of several modules. These electronics work continuously, whether the skin is touched or not.

<!--
Here are some paths that address these energy constraints:

* **Energy-Autonomous Skin:** The idea is to integrate energy-harvesting materials directly into the sensor array. This includes using *tactile solar patches* that charge from light or *triboelectric nanogenerators* that convert the robot's own mechanical movements into electricity.
* **Low-Power Sensors:** The idea is to develop new sensing materials that allow sensors to consume almost no power when they are not in active use.
-->

Let's see what this number means for a robot, with the following exercises.

---

<div class="quiz-question-text">
  Exercise 4: Compare the tactile skin with human skin
</div>

<!--
Consider the iCub tactile skin described above: triangular modules with sides of $30\ \text{mm}$ and a height of $26\ \text{mm}$, $12$ sensors per module and a power consumption of $5\ \text{W/m}^2$.

REVIEW: Use explicit thin spaces so the units stay on the same line as the values.
-->
Consider the iCub tactile skin described above: triangular modules with sides of $30{\color{magenta}\,\text{mm}}$ and a height of $26{\color{magenta}\,\text{mm}}$, $12$ sensors per module and a power consumption of $5{\color{magenta}\,\text{W/m}}^2$.

<!--
Moreover, consider that human skin has around $45\,000$ mechanoreceptors over about $1.5\ \text{m}^2$.

REVIEW: Use a published estimate for tactile afferent fibres. This is a different quantity from the number of receptor endings.
-->
<span style="color: magenta;">For comparison, Corniani and Saal estimate that approximately $230\,000$ tactile afferent nerve fibres supply the skin of a young adult. Assume a total skin area of $1.5\,\text{m}^2$ for this exercise. <a style="color: magenta;" href="https://doi.org/10.1152/jn.00313.2020">Corniani and Saal (2020)</a>.</span>

*Note*: Assume that the modules cover the surface without gaps.

<div style="margin-left: 1.2em;">
  <p>
<!--
    <strong>1)</strong> Compute the sensor density (in $\text{sensors/cm}^2$) and the power consumed by one sensor.

REVIEW: The power density includes shared electronics.
-->
    <strong>1)</strong> Compute the sensor density (in $\text{sensors/cm}^2$) and <span style="color: magenta;">the average power per sensor, including its share of the readout electronics</span>.
  </p>
<!--
  <p>
    <strong>2)</strong> How many sensors are needed to cover $1.5\ \text{m}^2$ at this density?
  </p>
  <p>
    <strong>3)</strong> Compute the power needed by this skin over the $1.5\ \text{m}^2$. Assume a portable device has a battery of $20\ \text{Wh}$, how long does it last if it only powers the skin?
  </p>

REVIEW: Use explicit thin spaces so the units stay on the same line as the values.
-->
  <p>
    <strong>2)</strong> How many sensors are needed to cover $1.5{\color{magenta}\,\text{m}}^2$ at this density?
  </p>
  <p>
    <strong>3)</strong> Compute the power needed by this skin over the $1.5{\color{magenta}\,\text{m}}^2$. Assume a portable device has a battery of $20{\color{magenta}\,\text{Wh}}$, how long does it last if it only powers the skin?
  </p>
  <p>
    <em>Hint:</em> A device that draws a constant power $P$ (in W) empties a battery after a time $t = E / P$ (in h), with $E$ the battery capacity.
  </p>
</div>

<details class="solution-details" markdown="1">
  <summary class="solution-btn">
    <span class="solution-label">Solution</span>
  </summary>
  <div class="solution-window">
  <!-- ===================== PART 1 ===================== -->
  <p><strong>1)</strong></p>
  <p>
    The surface of the module is a triangle.
  </p>
<!--
  <p>
    With $30\ \text{mm} = 3\ \text{cm}$ and $26\ \text{mm} = 2.6\ \text{cm}$, we have:
  </p>
  <p>
    \[
    A_{module} = \frac{1}{2} \cdot 3 \cdot 2.6 = \boxed{3.9\ \text{cm}^2}
    \]
  </p>

REVIEW: Use explicit thin spaces so the units stay on the same line as the values.
-->
  <p>
    With $30{\color{magenta}\,\text{mm}} = 3{\color{magenta}\,\text{cm}}$ and $26{\color{magenta}\,\text{mm}} = 2.6{\color{magenta}\,\text{cm}}$, we have:
  </p>
  <p>
    \[
    A_{module} = \frac{1}{2} \cdot 3 \cdot 2.6 = \boxed{3.9{\color{magenta}\,\text{cm}}^2}
    \]
  </p>
  <p>
    The sensor density is
  </p>
  <p>
<!--
    \[
    \rho_{sensor} = \frac{12}{3.9\ \text{cm}^2} \approx \boxed{3.08\\ \text{sensors/cm}^2}
    \]

REVIEW: Use a space before the unit. A double backslash starts a new equation row.
-->
    \[
    \rho_{sensor} = \frac{12}{3.9{\color{magenta}\,\text{cm}}^2} \approx \boxed{3.08{\color{magenta}\,\text{sensors/cm}}^2}
    \]
  </p>
<!--
  <p>
    The power density is $5\ \text{W/m}^2 = 0.5\ \text{mW/cm}^2$.
  </p>
  <p>
    Therefore:
  </p>
  <p>
    \[
    P_{module} = 0.5\ \text{mW/cm}^2 \times 3.9\ \text{cm}^2 = 1.95\ \text{mW}
    \]
    \[
    p_{sensor} = \frac{P_{module}}{12} = 0.1625\ \text{mW} \approx \boxed{0.163\ \text{mW}}
    \]

REVIEW: Use explicit thin spaces so the units stay on the same line as the values.
-->
  <p>
    The power density is $5{\color{magenta}\,\text{W/m}}^2 = 0.5{\color{magenta}\,\text{mW/cm}}^2$.
  </p>
  <p>
    Therefore:
  </p>
  <p>
    \[
    P_{module} = 0.5{\color{magenta}\,\text{mW/cm}}^2 \times 3.9{\color{magenta}\,\text{cm}}^2 = 1.95{\color{magenta}\,\text{mW}}
    \]
    \[
    p_{sensor} = \frac{P_{module}}{12} = 0.1625{\color{magenta}\,\text{mW}} \approx \boxed{0.163{\color{magenta}\,\text{mW}}}
    \]
  </p>
  <hr>
  <!-- ===================== PART 2 ===================== -->
  <p><strong>2)</strong></p>
  <p>
<!--
    The area is $1.5\ \text{m}^2 = 15\,000\ \text{cm}^2$. Using the density of $3.08\\ \text{sensors/cm}^2$, we have:

REVIEW: Use a space before the unit. A double backslash starts a new equation row.
-->
    The area is $1.5{\color{magenta}\,\text{m}}^2 = 15\,000{\color{magenta}\,\text{cm}}^2$. Using the density of $3.08{\color{magenta}\,\text{sensors/cm}}^2$, we have:
  </p>
  <p>
<!--
    \[
    N = 15\,000 \times 3.08 \approx \boxed{46\,200\\ \text{sensors}}
    \]

REVIEW: Use a space before the unit. A double backslash starts a new equation row.
-->
    \[
    N = 15\,000 \times 3.08 \approx \boxed{46\,200{\color{magenta}\,\text{sensors}}}
    \]
  </p>
  <p>
    <strong>Note:</strong>
<!--
    this is almost exactly the $45\,000$ mechanoreceptors of human skin. The iCub skin has about the same density of sensing points as the average human skin.

REVIEW: A whole-body average does not describe regional innervation or establish equivalent tactile acuity.
-->
    <span style="color: magenta;">The estimated average is $230\,000/15\,000 \approx 15.3$ tactile afferent fibres per cm², compared with $3.08$ electronic sensors per cm². Innervation density varies across body regions, and one fibre can receive input from several receptor endings. These counts alone do not determine spatial resolution.</span>
  </p>
  <hr>
  <!-- ===================== PART 3 ===================== -->
  <p><strong>3)</strong></p>
  <p>
    Needed power:
  </p>
  <p>
<!--
    \[
    P = 5\ \text{W/m}^2 \times 1.5\ \text{m}^2 = \boxed{7.5\ \text{W}}
    \]
  </p>
  <p>
    Time until emptied battery:
  </p>
  <p>
    \[
    t = \frac{E}{P} = \frac{20\ \text{Wh}}{7.5\ \text{W}} = 2.67\ \text{h} = \boxed{2\ \text{h}\ 40\ \text{min}}
    \]

REVIEW: Use explicit thin spaces so the units stay on the same line as the values.
-->
    \[
    P = 5{\color{magenta}\,\text{W/m}}^2 \times 1.5{\color{magenta}\,\text{m}}^2 = \boxed{7.5{\color{magenta}\,\text{W}}}
    \]
  </p>
  <p>
    Time until emptied battery:
  </p>
  <p>
    \[
    t = \frac{E}{P} = \frac{20{\color{magenta}\,\text{Wh}}}{7.5{\color{magenta}\,\text{W}}} = 2.67{\color{magenta}\,\text{h}} = \boxed{2{\color{magenta}\,\text{h}}\,40{\color{magenta}\,\text{min}}}
    \]
  </p>
  <p>
    <strong>Note:</strong>
<!--
    The tactile skin of a robot the size of a human needs about $7.5\ \text{W}$, even though each sensor consumes only $0.163\ \text{mW}$. On a small battery, the tactile skin alone would empty it in less than three hours, before considering motors.

REVIEW: The per-sensor number is a system average.
-->
    The tactile skin of a robot the size of a human needs about $7.5{\color{magenta}\,\text{W}}$, even though <span style="color: magenta;">the average power per sensor is only</span> $0.163{\color{magenta}\,\text{mW}}$. On a small battery, the tactile skin alone would empty it in less than three hours, before considering motors.
  </p>
  </div>
</details>

---

<div class="quiz-question-text">
  Exercise 5: Reducing the power
</div>

<!--
Still consider the iCub tactile skin ($5\ \text{W/m}^2$). A humanoid robot has two arms, each modeled as a **cylinder** of diameter $d = 8\ \text{cm}$ and length $L = 30\ \text{cm}$. Only the two arms are covered with this skin.

REVIEW: Use explicit thin spaces so the units stay on the same line as the values.
-->
Still consider the iCub tactile skin ($5{\color{magenta}\,\text{W/m}}^2$). A humanoid robot has two arms, each modeled as a **cylinder** of diameter $d = 8{\color{magenta}\,\text{cm}}$ and length $L = 30{\color{magenta}\,\text{cm}}$. Only the two arms are covered with this skin.

<div style="margin-left: 1.2em;">
  <p>
    <strong>1)</strong> Compute the skin area of one arm (lateral surface of the cylinder), the number of sensors (use the sensor density of Exercise 4) and the power needed.
  </p>
  <p>
<!--
    <strong>2)</strong> The robot lifts a box with both arms. Only $10\%$ of the sensors are in contact with the box. To save energy, the sensors that are not in contact switch to an idle mode. Assume that they consume $75\%$ less power than an active sensor. Compute the power needed by the skin of the two arms and the battery life with a $20\ \text{Wh}$ battery, (a) with all sensors active and (b) with the idle mode.

REVIEW: The energy saving is an idealised estimate. Shared electronics may still consume power in idle mode.
-->
    <strong>2)</strong> The robot lifts a box with both arms. Only $10\%$ of the sensors are in contact with the box. To save energy, the sensors that are not in contact switch to an idle mode. <span style="color: magenta;">Assume the allocated power per idle sensor, including its share of the electronics, is $75\%$ lower than the corresponding power per active sensor.</span> Compute the power needed by the skin of the two arms and the battery life with a $20{\color{magenta}\,\text{Wh}}$ battery <span style="color: magenta;">powering only the skin,</span> (a) with all sensors active and (b) with the idle mode.
  </p>
</div>

<details class="solution-details" markdown="1">
  <summary class="solution-btn">
    <span class="solution-label">Solution</span>
  </summary>
  <div class="solution-window">
  <!-- ===================== PART 1 ===================== -->
  <p><strong>1)</strong></p>
  <p>
    The lateral surface of a cylinder is:
  </p>
<!--
  <p>
    \[
    A = \pi \, d \, L = \pi \cdot 8 \cdot 30 = \boxed{754\ \text{cm}^2} = 0.0754\ \text{m}^2
    \]
  </p>

REVIEW: Use explicit thin spaces so the units stay on the same line as the values.
-->
  <p>
    \[
    A = \pi \, d \, L = \pi \cdot 8 \cdot 30 = \boxed{754{\color{magenta}\,\text{cm}}^2} = 0.0754{\color{magenta}\,\text{m}}^2
    \]
  </p>
  <p>
<!--
    From Exercise 4 we know that the iCub sensor density is $12 / 3.9 = 3.08\\ \text{sensors/cm}^2$.

REVIEW: Use a space before the unit. A double backslash starts a new equation row.
-->
    From Exercise 4 we know that the iCub sensor density is $12 / 3.9 {\color{magenta}\approx} 3.08{\color{magenta}\,\text{sensors/cm}}^2$.
  </p>
  <p>
<!--
    \[
    N = 754 \times 3.08 \approx \boxed{2\,320\\ \text{sensors}}
    \]

REVIEW: Use a space before the unit. A double backslash starts a new equation row.
-->
    \[
    N = 754 \times 3.08 \approx \boxed{2\,320{\color{magenta}\,\text{sensors}}}
    \]
<!--
    \[
    P = 5\ \text{W/m}^2 \times 0.0754\ \text{m}^2 = \boxed{0.377\ \text{W}}
    \]

REVIEW: Use explicit thin spaces so the units stay on the same line as the values.
-->
    \[
    P = 5{\color{magenta}\,\text{W/m}}^2 \times 0.0754{\color{magenta}\,\text{m}}^2 = \boxed{0.377{\color{magenta}\,\text{W}}}
    \]
  </p>
  <hr>
  <!-- ===================== PART 2 ===================== -->
  <p><strong>2)</strong></p>
  <p>
    If all sensors are active, the two arms together consume:
  </p>
<!--
  <p>
    \[
    P_{all} = 2 \times 0.377\ \text{W} = 0.754\ \text{W}
    \]
  </p>
  <p>
    (a) All sensors active:
  </p>
  <p>
    \[
    P_a = \boxed{0.754\ \text{W}}, \qquad
    t_a = \frac{20\ \text{Wh}}{0.754\ \text{W}} = \boxed{26.5\ \text{h}}
    \]

REVIEW: Use explicit thin spaces so the units stay on the same line as the values.
-->
  <p>
    \[
    P_{all} = 2 \times 0.377{\color{magenta}\,\text{W}} = 0.754{\color{magenta}\,\text{W}}
    \]
  </p>
  <p>
    (a) All sensors active:
  </p>
  <p>
    \[
    P_a = \boxed{0.754{\color{magenta}\,\text{W}}}, \qquad
    t_a = \frac{20{\color{magenta}\,\text{Wh}}}{0.754{\color{magenta}\,\text{W}}} = \boxed{26.5{\color{magenta}\,\text{h}}}
    \]
  </p>
  <p>
    (b) With the idle mode, $10\%$ of the sensors are active and consume:
  </p>
  <p>
<!--
    \[
    P_{active} = 0.10 \times 0.754\ \text{W} = 0.0754\ \text{W}
    \]
  </p>
  <p>
    The other $90\%$ of the sensors are in idle mode, where they each consume $25\%$ of the power of an active sensor:
  </p>
  <p>
    \[
    P_{idle} = 0.90 \times 0.25 \times 0.754\ \text{W} = 0.170\ \text{W}
    \]
  </p>
  <p>
    Therefore:
  </p>
  <p>
    \[
    P_b = P_{active} + P_{idle} = \boxed{0.245\ \text{W}}, \qquad
    t_b = \frac{20\ \text{Wh}}{0.245\ \text{W}} = \boxed{81.6\ \text{h}}
    \]

REVIEW: Use explicit thin spaces so the units stay on the same line as the values.
-->
    \[
    P_{active} = 0.10 \times 0.754{\color{magenta}\,\text{W}} = 0.0754{\color{magenta}\,\text{W}}
    \]
  </p>
  <p>
    The other $90\%$ of the sensors are in idle mode, where they each consume $25\%$ of the power of an active sensor:
  </p>
  <p>
    \[
    P_{idle} = 0.90 \times 0.25 \times 0.754{\color{magenta}\,\text{W}} = 0.170{\color{magenta}\,\text{W}}
    \]
  </p>
  <p>
    Therefore:
  </p>
  <p>
    \[
    P_b = P_{active} + P_{idle} = \boxed{0.245{\color{magenta}\,\text{W}}}, \qquad
    t_b = \frac{20{\color{magenta}\,\text{Wh}}}{0.245{\color{magenta}\,\text{W}}} = \boxed{81.6{\color{magenta}\,\text{h}}}
    \]
  </p>
  <p>
<!--
    <strong>Answer:</strong>
    The idle mode divides the power by about $3$ ($0.754\ \text{W} \to 0.245\ \text{W}$) and extends the battery life from about one day ($26.5\ \text{h}$) to about three and a half days ($81.6\ \text{h}$).
  </p>

REVIEW: Use explicit thin spaces so the units stay on the same line as the values.
-->
    <strong>Answer:</strong>
    The idle mode divides the power by about $3$ ($0.754{\color{magenta}\,\text{W}} \to 0.245{\color{magenta}\,\text{W}}$) and extends the battery life from about one day ($26.5{\color{magenta}\,\text{h}}$) to about three and a half days ($81.6{\color{magenta}\,\text{h}}$).
  </p>
  </div>
</details>

This concludes the tactile perception page.

---

## Credits

This page was created by Mael Studer, under the supervision of Prof. Aude Billard and Prof. Ravinder Dahiya.

The following resources were used:

<!-- List all the sources that you used to create the page   -->

- [Tactile Sensing Technologies, Springer](https://link.springer.com/chapter/10.1007/978-94-007-0579-1_5)

- [Design and Fabrication of a Low Cost Optical Tactile Sensor](https://doi.org/10.1109/ICRoM48714.2019.9071868) (L. Hajshahvaladi, A. Amralizadeh et al., ICRoM 2019)

- [A robotic finger equipped with an optical three-axis tactile sensor](https://doi.org/10.1109/ROBOT.2008.4543734) (M. Ohka, N. Morisawa et al., ICRA 2008)

- [Design Methodology for Magnetic Field-Based Soft Tri-Axis Tactile Sensors](https://doi.org/10.3390/s16091356) (H. Wang, G. De Boer et al., Sensors 2016)

- [Fabrication of Large-Area Bimodal Sensors by All-Inkjet-Printing](https://doi.org/10.1002/admt.201800703) (S. Fu, J. Tao et al., Adv. Mater. Technol. 2019)

- [3D Printed Stretchable Tactile Sensors](https://doi.org/10.1002/adma.201701218) (S.-Z. Guo, K. Qiu et al., Adv. Mater. 2017)

- [Scalable Tactile Sensing Skins: Wiring and Data Management](https://doi.org/10.1109/JPROC.2026.3660184) (A. Slepyan, J. Chen and N. Thakor, Proceedings of the IEEE 2025)

- [Large-Area Soft e-Skin: The Challenges Beyond Sensor Designs](https://doi.org/10.1109/JPROC.2019.2941366) (R. Dahiya et al., Proceedings of the IEEE 2019)

- [Progress on flexible tactile sensors in robotic applications on objects properties recognition, manipulation and human-machine interactions](https://doi.org/10.20517/ss.2022.34) (J. Jin et al., Soft Science 2023)

- [A review of image guidance and localization methods for liver puncture robots](https://doi.org/10.1007/s11701-025-02328-y) (Y. Zhang, J. Yang et al., Journal of Robotic Surgery 2025)

- [Methods and Technologies for the Implementation of Large-Scale Robot Tactile Sensors](https://doi.org/10.1109/TRO.2011.2132930) (A. Schmitz, P. Maiolino et al., IEEE Trans. Robot. 2011)

- [A Comprehensive Realization of Robot Skin: Sensors, Sensing, Control, and Applications](https://doi.org/10.1109/JPROC.2019.2933348) (G. Cheng, E. Dean-Leon et al., Proceedings of the IEEE 2019)

- [A 1.7 mm3 MEMS-on-CMOS tactile sensor using human-inspired autonomous common bus communication](https://doi.org/10.1109/Transducers.2013.6627370) (M. Makihata, M. Muroyama et al., Transducers 2013)

- [A Low-Cost Modular System of Customizable, Versatile, and Flexible Tactile Sensor Arrays](https://doi.org/10.1109/IROS51168.2021.9635851) (N. Fiedler, P. Ruppel et al., IROS 2021)

- [Realizing whole-body tactile interactions with a self-organizing, multi-modal artificial skin on a humanoid robot](https://doi.org/10.1080/01691864.2014.952493) (P. Mittendorfer, E. Yoshida and G. Cheng, Advanced Robotics 2015)

### Additional Resources
<!-- List all the sources that could be relevant to a reader who would like to know more, including the page on haptics under Human-Robot Interaction chapter -->

- [Measurement Methods for Capacitances in the Range of 1 pF–1 nF: A Review](https://doi.org/10.1016/j.measurement.2022.111067) (O. Kanoun, A. Kallel et al., Measurement 2022)

- [A Review of Printable Flexible and Stretchable Tactile Sensors](https://doi.org/10.34133/2019/3018568) (K. Kumar, P.-Y. Chen and H. Ren, Research 2019)

[Back to Top](#start)