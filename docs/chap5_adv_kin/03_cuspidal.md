---
title: 5.3 Cuspidal Robots
parent: "Chapter 5: Advanced Kinematics"
has_children: false
nav_order: 3
layout: numbered
math: mathjax
chapter: 5
section: 3
publish: false
nav_exclude: true
---

<link rel="stylesheet" href="{{ '/docs/chap5_adv_kin/cuspidal_assets/labs.css' | relative_url }}">

<div class="cusp-chapter" markdown="1">
<a id="top"></a>
<a href="#top" id="back-to-top" title="Back to Top">↑</a>

# Cuspidal serial robots
{: .no_toc }

*Can a robot bring its tool back to the same place, end in a different inverse kinematic solution, and remain nonsingular throughout?*

<details markdown="1">
<summary>Contents and research map</summary>

- Table of Contents
{:toc}

</details>

<h2>Before we begin</h2>

This is a self-paced chapter. Follow the eight parts in order on a first reading; return to the derivations and research discussions when you want to implement the methods. Each demonstration has a prediction to make before you use its controls.

You should be comfortable with forward and inverse kinematics, revolute joints, matrix rank, and the relation between joint velocity and tool velocity. The preceding lectures on [screw theory]({{ '/docs/chap5_adv_kin/01_screw_theory.html' | relative_url }}) and [singularity analysis]({{ '/docs/chap5_adv_kin/02_singularity_analysis.html' | relative_url }}) supply the local tools. Here we investigate what those local tools tell us—and what additional information is needed—over a complete motion.

By the end, you should be able to:

- Define cuspidality through a continuous joint path and through the forward map on an aspect.
- Explain why a nonsingular Jacobian gives a local inverse without guaranteeing a single inverse over an entire aspect.
- Distinguish singular configurations, critical values, and their regular preimages.
- Derive an inverse polynomial for a 3R example and interpret double and triple roots.
- State the scope of the generic 3R theorem, numerical 6R identification methods, and the 2025 classification of special 7R robots.
- Choose and validate an IKS along a prescribed tool path, including repeated cycles.

Throughout, **IKS** means **inverse kinematic solution**. A configuration is a complete vector of joint values; it is an IKS *of a specified task target* when its forward kinematics equals that target. Two joint vectors differing only by complete turns represent the same configuration for ideal unlimited revolute joints. Physical joint limits and cable winding require keeping track of those turns.

The historical thread follows [Wenger and Chablat's review](https://doi.org/10.1115/1.4055677) and [Salunkhe's doctoral thesis](https://theses.hal.science/tel-04520763). Original papers are linked beside their contributions. The local demonstrations adapt the 3R model, singular-curve construction, and periodic path search used in [ENG-654](https://epfl-lasa.github.io/eng-654/lectures_main/).

## Motivation: the tool comes back; does the robot?

### A familiar task with an unfamiliar ending

Imagine teaching a robot to inspect a closed seam. The tool must follow a loop, keep its required orientation, and return to its starting pose. At the first pose, an inverse kinematics solver offers several joint configurations. You select one and move the tool a little. At each subsequent pose, the controller selects a nearby IKS.

The motion is smooth. No singularity alarm appears. The tool finishes exactly where it started.

Must the joints also return to their starting configuration?

Many engineers expect the answer to be yes. Their experience comes from arms whose IKS can be classified using familiar shoulder, elbow, and wrist choices. Moving between those choices requires crossing a singularity. If the motion avoided all singularities, the reasoning goes, it must have kept the same IKS choice.

That reasoning is valid for particular architectures. **It is not a general property of serial robots.**

<div class="cusp-callout cusp-question" markdown="1">
**Make a prediction.** Suppose two distinct joint configurations reach exactly the same tool pose. Can a continuous joint motion join them while the Jacobian keeps full rank? Keep your answer in mind: this is the question that overturned the early intuition.
</div>

### Why the planar arm taught us a convincing rule

Start with a planar arm with two revolute joints and a task consisting of the tool's two position coordinates. Its link lengths are $l_1,l_2>0$, and its joint angles are $q_1,q_2$:

$$
x=l_1\cos q_1+l_2\cos(q_1+q_2),\qquad
y=l_1\sin q_1+l_2\sin(q_1+q_2).
$$

Differentiate with respect to the two joint angles:

$$
J=
\begin{bmatrix}
-l_1\sin q_1-l_2\sin(q_1+q_2)&-l_2\sin(q_1+q_2)\\
l_1\cos q_1+l_2\cos(q_1+q_2)&l_2\cos(q_1+q_2)
\end{bmatrix}.
$$

Expanding the determinant and using the sine subtraction identity gives

$$
\det J=l_1l_2\sin q_2.
$$

At a regular target with two IKS, the two values of $q_2$ have opposite signs of $\sin q_2$. Any continuous path between them must make $\sin q_2$ vanish, either with the arm straight or folded. The intermediate value theorem supplies the barrier.

**Here the familiar rule is a theorem.** The mistake would be to transfer that theorem to every spatial arm without checking the geometry.

<div id="cusp-2r" class="cusp-lab">
<p><strong>Explore: why the 2R arm cannot change IKS nonsingularly.</strong> Move the second joint from positive to negative angles. Identify the instant when the two IKS merge. The determinant is zero there.</p>
</div>

### Why this matters for modern arms

Modern robot designs often depart from the classical arrangement of a positioning arm followed by three intersecting wrist axes. Offsets can reduce the volume swept by links, improve access around a workpiece, or accommodate compact joint modules. Those changes also modify how the inverse solutions connect.

Several commercial examples studied in the literature—including the nonspherical-wrist Kinova JACO Gen 2, FANUC CRX examples, and ABB GoFa—are cuspidal. UR5 provides a valuable noncuspidal comparison. These are findings about the specified kinematic models, not classifications obtained from the word “cobot.” See the [ICRA 2023 study](https://salunkhedurgesh.com/projects/main/resources/papers/icra23_salunkhe.pdf), the [IJRR study published online in 2024](https://doi.org/10.1177/02783649241293481), and [Elias and Wen's 2025 work](https://arxiv.org/abs/2501.18505).

For a robot user, the consequences are concrete:

- **Initial IKS matters.** One initial solution may follow a complete tool path while another reaches a singularity or a joint limit.
- **Reachability does not establish path feasibility.** Every target along a curve may have an IKS without those IKS forming a continuous executable motion.
- **A closed tool path need not close in joint space.** Returning the tool to its starting pose does not establish that the next cycle can repeat the previous joint motion.
- **Singularity avoidance alone does not identify the IKS.** Several IKS can belong to the same connected nonsingular part of joint space.

There is also an opportunity: a deliberate nonsingular change of IKS can connect useful configurations while avoiding singularities. Exploiting it requires understanding the complete path and its constraints.

### From “exotic” examples to general geometry

Cuspidality once seemed exotic because the standard examples had been chosen for geometric simplifications and easy inverse kinematics. The [Wenger–Chablat review](https://doi.org/10.1115/1.4055677) explains why those industrial designs are poor representatives of unrestricted serial geometry.

The useful change of viewpoint is this: **cuspidality should be expected and checked when studying general spatial designs.** It should not be treated as a curiosity that can be ignored until a controller fails.

We need some precision about “generic,” however. The technical definition for 3R robots concerns their singularities; it does **not** imply that every generic 3R robot is cuspidal. The IJRR parameter study gives strong evidence of the prevalence of cuspidality in the 6R family it examines; it is not a proof that cuspidality is an open dense property of every imaginable serial architecture. Nor do the cited studies constitute a census of all cobots.

<div class="cusp-callout cusp-result" markdown="1">
**The practical lesson.** Many studied modern cobot architectures are cuspidal, and small changes to a familiar architecture can alter its inverse-solution connectivity. Classify the geometry and plan with that information.
</div>

## History: a rule, counterexamples, and a new problem

### The counterexamples came before the name

The story begins with a plausible inference: singularities divide joint space into regions, so perhaps each region contains at most one IKS for any target. Borrel and Liégeois's 1986 work even offered an argument supporting that conclusion. The flaw was the step from a local inverse to a global uniqueness claim.

In **1988**, Innocenti and Parenti-Castelli reported 6R counterexamples that could change IKS without crossing a singularity. Burdick's work around **1989–1991** provided 3R examples and a systematic study of regional manipulator geometry. The discovery was therefore not originally restricted to 3R arms; 3R models subsequently made the phenomenon easier to see and analyze. This chronology is documented in the [review](https://arxiv.org/abs/2210.05204).

In **1992**, Philippe Wenger introduced a general formalism using **characteristic surfaces** to refine the partition of joint space. Singularities alone could not delimit regions of unique inversion. This was a change in the mathematical question: instead of asking only where the Jacobian fails, one had to ask where the forward map ceases to be one-to-one over an entire region. See [Wenger, ICRA 1992](https://doi.org/10.1109/ROBOT.1992.220300).

### Why a cusp became the organizing idea

Jaoud El Omri and Philippe Wenger connected nonsingular changes of IKS to **cusp points** in the workspace singularity curves in **1995**, with further geometric explanations in **1996**. At a cusp, three inverse solutions coincide. The term *cuspidal* grew from this connection.

A picture of a cusp was a powerful diagnostic, but several questions remained. Could one classify designs by counting cusps? Could a robot be cuspidal without any cusp? Could the same analysis be carried over to 6R arms? The early geometric criterion, its later proof, and the extent of its applicability must be kept separate. See [El Omri and Wenger's 1996 contribution](https://salunkhedurgesh.com/projects/icra23/details.html) and the [generic 3R theorem](https://arxiv.org/abs/2202.08686).

### An industrial reminder: the spherical wrist was not enough

The ABB IRB 6400C, introduced in 1998, supplied an early commercial example. Its positioning chain exchanged the first two axis roles relative to the familiar anthropomorphic arrangement, giving an orthogonal geometry that was cuspidal for its chosen dimensions. It still had a spherical wrist. Thus a spherical wrist alone never guaranteed a noncuspidal complete arm: the positioning geometry mattered too. Baili, Wenger, and Chablat describe this example in their [ICRA 2004 paper](https://hal.science/hal-00163907).

This episode connects the early counterexamples to today's design problem. A mechanically useful change of axis arrangement can change global inverse-solution connectivity even when much of the arm still looks familiar.

### A map of the research

| Period | Step in the story | What it made possible |
|:--|:--|:--|
| 1988–1991 | Innocenti–Parenti-Castelli and Burdick: counterexamples | Reject the universal singularity-crossing rule |
| 1992 | Wenger: characteristic surfaces | Separate local regularity from global uniqueness |
| 1995–1998 | El Omri and Wenger: cusps, IKS changes, design classification | Relate workspace geometry to solution connectivity |
| 2002–2005 | Corvez–Rouillier; Baili–Wenger–Chablat; Corvez's thesis | Use real algebra to classify orthogonal 3R families |
| 2004 | Wenger: uniqueness domains and feasible-path regions | Connect global kinematics to tool-path planning |
| 2006–2007 | Zein–Wenger–Chablat: simplified orthogonal families | Turn classification into design choices |
| 2014–2016 | Federico Thomas: distance geometry | Analyze cusps and nodes through geometric invariants |
| 2020 | Capco–Safey El Din–Schicho: UR family | Compute and prove nonsingular connectivity properties |
| 2022 | Salunkhe and collaborators: generic 3R theorem; Chablat and collaborators: certified decision algorithm | Establish necessity of cusps for generic 3R; formulate a general algebraic decision problem |
| 2023–2024 | Salunkhe's thesis, ICRA and IJRR studies | Analyze commercial 6R arms, path feasibility, repetition, and practical identification |
| 2025 | Elias–Wen; Salunkhe–Gupta–Billard | Optimize 6R tool paths and classify special redundant 7R architectures |

The original contributions in the lower rows are developed in Parts 4–8. This is a history of progressively stronger tools, not a single theorem repeatedly rediscovered.

### What is established, and what remains difficult?

For the positioning task of **generic 3R robots**, existence of a cusp is now a necessary and sufficient condition for cuspidality. Detailed parameter classifications exist for important orthogonal families. A complete classification of every nonorthogonal 3R geometry is a different, harder task.

For **6R pose tasks**, constructive nonsingular connections establish many examples. Algebraic decision procedures exist under stated hypotheses, but their cost can be substantial. Practical numerical searches are useful, with an essential distinction between finding a connection and failing to find one.

For **7R robots**, regular IKS sets are generally curves rather than isolated points. A definition must account for this before a classification is meaningful.

These distinctions will guide the mathematics. The goal is to understand exactly what a picture, a calculation, or a theorem establishes.

## Mathematical background: from local inversion to complete motions

### Keep the notation small

We will reuse six objects:

| Symbol | Meaning |
|:--|:--|
| $q$ | Joint configuration |
| $x$ | Task target: a position for our 3R example, a position and orientation for a 6R arm |
| $f$ | Forward kinematic map, so $x=f(q)$ |
| $J(q)$ | Jacobian of that task at $q$ |
| $S$ | Set of singular configurations |
| $A$ | One aspect: a maximal connected region of nonsingular configurations |

The joint domain is denoted $Q$ when needed. For ideal unlimited $n$R joints it is a product of $n$ circles, often written $\mathbb T^n$. A square plot of two angles has opposite edges identified; crossing an edge of that plot is not crossing a physical boundary.

The **task matters**. A 3R arm is nonredundant for a three-dimensional position task. A 6R arm is nonredundant for a six-dimensional pose task. A 7R arm is redundant for that same pose task. Merely counting joints without specifying the task is insufficient.

For pose tasks, $x$ belongs to the rigid-motion space $SE(3)$. A geometric Jacobian relates joint rates to a six-component twist. We keep the preceding chapter's angular-first ordering when using screws. Rank loss is intrinsic; an Euler-angle coordinate singularity is a separate issue.

### Singular configurations and critical values live in different spaces

For the nonredundant tasks under discussion,

$$
S=\{q\in Q:\operatorname{rank}J(q)<n\}.
$$

For a square $n\times n$ Jacobian this is equivalent to $\det J(q)=0$.

A configuration in $S$ is a **critical point** of the forward map. Its image $f(q)$ is a **critical value**. The set of critical values is therefore $f(S)$.

This difference is crucial. A single target can have a singular IKS and another IKS whose Jacobian has full rank. A tool arriving at a critical value is not enough to conclude that the actual robot configuration is singular.

<div class="cusp-callout" markdown="1">
**Which object becomes singular?** The Jacobian is evaluated at the robot's joint configuration. A workspace plot combines information from many configurations. A black curve in that plot may describe a different IKS from the one being followed.
</div>

### The inverse function theorem is local

If $q$ is nonsingular, a sufficiently small neighborhood of $q$ maps one-to-one onto a sufficiently small neighborhood of $f(q)$. In that neighborhood, a local inverse exists, and the joint velocity satisfies

$$
\dot q=J(q)^{-1}\dot x,
$$

with $\dot x$ interpreted as the appropriate task velocity.

Nothing in this statement says that the forward map is one-to-one over a large connected region. A path can leave the first neighborhood, pass through many other neighborhoods, and arrive at another configuration with the same image.

An everyday geometric analogy is a winding ramp. Each short segment has an unambiguous local description; that description alone cannot tell you whether a complete walk returns above the starting location on a different level. The robot problem is encoded by its actual forward map, but the logical distinction is the same.

### Aspects: regions in which singularities can be avoided

An **aspect** is a connected component of $Q\setminus S$. Because this is an open region of a smooth configuration space, two points in the same aspect can be joined by a path lying in that aspect.

The determinant has constant sign on an aspect. Otherwise continuity would force it through zero.

The converse does not follow: two configurations can have determinants of the same sign and still lie in different aspects. The zero-offset 3R example below illustrates this explicitly.

Joint limits or collision constraints restrict the domain further. For a theoretical classification, we first state whether joints are unlimited and collisions ignored. For execution, the whole connecting path must lie inside the admissible domain.

### A precise definition of cuspidality

<div class="cusp-callout" markdown="1">
**Definition—nonredundant serial robot.** The robot is cuspidal if there are two distinct regular IKS of the same task target that belong to one aspect.
</div>

Equivalently, there is a continuous joint path $q(s)$, with $0\leq s\leq1$, such that

$$
\begin{aligned}
&f(q(0))=f(q(1)),\qquad q(0)\neq q(1),\\
&\det J(q(s))\neq0\quad\text{for every }s\in[0,1].
\end{aligned}
$$

The endpoint inequality is understood on the chosen configuration space; adding a complete turn alone is not a change to a distinct IKS of an ideal revolute robot.

Why are these definitions equivalent? A path avoiding $S$ stays in one connected component of $Q\setminus S$. Conversely, two points in one aspect can be connected within it.

Thus a nonredundant robot is **noncuspidal exactly when the forward map is injective on every aspect**: each target has at most one IKS in each aspect. This makes the relationship to global uniqueness explicit. See [Wenger's work on uniqueness domains](https://doi.org/10.1109/TRO.2004.829467).

Notice what the definition permits. The tool may move during the IKS change. Its path closes because the endpoints have the same target. Requiring the tool to remain fixed at every instant would ask for a continuous self-motion, a different property.

<div class="cusp-quiz" data-answer="b" data-explanation="The endpoints must be distinct IKS of the same target, and a continuous connecting joint path must stay nonsingular." data-hint="Check both the common task target and the whole connecting path.">
<p><strong>Checkpoint: which observation establishes cuspidality for a nonredundant robot?</strong></p>
<label><input type="radio" value="a"> Two arbitrary configurations have determinants of the same sign.</label>
<label><input type="radio" value="b"> Distinct IKS of one target are joined by a continuous nonsingular joint path.</label>
<label><input type="radio" value="c"> One pose has four IKS.</label>
<button type="button">Check answer</button><output aria-live="polite"></output>
</div>

### A lift: the joint motion behind the tool motion

Given a task-space curve $x(s)$, a **lift** is a continuous joint curve satisfying

$$
f(q(s))=x(s)\qquad\text{for every }s.
$$

If the initial IKS is fixed and the lift stays regular, local inversion determines its continuation locally. At a later point, choosing another distant root of the inverse problem is a discontinuous jump, even if both roots are valid IKS of that target.

For a closed task path, distinguish three questions:

1. **Feasibility:** does a continuous admissible lift exist from the chosen initial IKS?
2. **Closure after one traversal:** does that lift satisfy $q(1)=q(0)$?
3. **Repetition:** from the terminal IKS, can the identical tool loop be followed again, and can this process continue?

A joint path closing after one traversal gives the most direct repeating cycle. A different terminal IKS requires further analysis. In 6R robots, successive traversals can sometimes cycle through several IKS and eventually close. Other paths can be followed once but cannot be repeated nonsingularly. The [IJRR paper](https://doi.org/10.1177/02783649241293481) distinguishes these behaviors.

Do not assume a permutation of *all* initial IKS unless continuation exists for each of them. Some lifts can terminate at a singularity while others continue. This is why endpoint matching and feasibility must be checked together.

### A fold explains the familiar merging of two roots

Near a simple fold, a useful local model is

$$
(u,v)\longmapsto(u,v^2).
$$

For a target $(u,w)$, the inverse equation is $v^2=w$. There are two real roots for $w>0$, one double root for $w=0$, and no real roots for $w<0$.

The determinant is $2v$. The two roots lie on opposite sides of the singular line $v=0$. This reproduces the mechanism seen in the planar 2R arm.

### A cusp introduces three coincident roots

The local cusp model is

$$
(u,v)\longmapsto(u,w),\qquad w=v^3+uv.
$$

Here $u,v$ are dimensionless local source coordinates; they are not additional robot joints. The inverse equation for a given $(u,w)$ is

$$
P(v)=v^3+uv-w=0.
$$

Its Jacobian determinant is

$$
3v^2+u.
$$

The critical points satisfy $u=-3v^2$. Substituting this into the forward map gives the critical-value curve:

$$
u=-3v^2,\qquad w=-2v^3.
$$

Eliminating $v$ yields

$$
4u^3+27w^2=0.
$$

At $(u,w)=(0,0)$, the inverse equation is $v^3=0$: three roots coincide. Between the two branches of the cusp, the cubic has three distinct real roots; outside, it has one.

This is the local model used in Corvez's thesis. Her Theorem 3 establishes a **local equivalence**: under its differential-stability hypothesis, a nonsingular change of IKS possible in arbitrarily small neighborhoods of a workspace point corresponds to a Whitney cusp and a triple inverse root. This gives sufficiency for cuspidality as defined in this chapter. Proving that every nonsingular IKS change of a generic 3R robot requires a cusp, even when the connecting path is not local, is a further global result. See [Corvez, 2005, §1.3.5, Theorem 3, pp. 35–36](https://theses.fr/2005REN10020), and [Salunkhe et al., 2022](https://arxiv.org/abs/2202.08686).

### Construct a nonsingular change instead of merely drawing one

At the target $(u,w)=(-1,0)$, the three IKS are $v=-1,0,1$. The two outer roots have determinant $2$.

Can we connect the outer roots while preserving a nonzero determinant? Consider

$$
u(s)=-1+2\sin(\pi s),\qquad v(s)=-\cos(\pi s).
$$

Compute the task coordinate from the forward map:

$$
w(s)=v(s)^3+u(s)v(s).
$$

At $s=0$ and $s=1$, the task target is $(-1,0)$, while $v$ changes from $-1$ to $+1$.

To check the entire path, put $t=\sin(\pi s)$, so $0\leq t\leq1$. Then

$$
3v(s)^2+u(s)=2+2t-3t^2\geq1.
$$

The inequality follows because this quadratic is concave and its endpoint values on $[0,1]$ are $2$ and $1$. We have an analytical nonsingularity certificate for this dimensionless example.

<div id="cusp-normal-form" class="cusp-lab">
<p><strong>Predict, then play.</strong> Follow the outer root from −1 to +1. Will the followed root become singular when the total number of real roots changes? Compare its derivative with the merging of the other roots.</p>
</div>

The tool loop crosses the critical-value curve. At either crossing, **other** inverse roots merge or split. The root we follow remains regular throughout.

<div class="cusp-callout cusp-result" markdown="1">
**The apparent paradox is resolved.** A critical-value curve records that *some* IKS is singular. Crossing it does not require the IKS actually being followed to be singular.
</div>

### Root multiplicity: folds, cusps, and nodes

For a valid one-variable inverse polynomial, a simple root satisfies $P=0$ with $P'\neq0$. A root of multiplicity exactly two satisfies

$$
P=P'=0,\qquad P''\neq0.
$$

A root of multiplicity exactly three satisfies

$$
P=P'=P''=0,\qquad P'''\neq0.
$$

At a generic 3R cusp, the three coincident roots correspond to three coincident IKS. At a **node** of the workspace critical-value curve, two different pairs of IKS merge at two different singular configurations. In a quartic description, this corresponds to two distinct double roots. A node is not a triple root.

Multiplicity must be interpreted after checking that the inverse polynomial faithfully represents the robot. Elimination can introduce extraneous roots or repeated factors; a tangent half-angle coordinate omits an angle; a quadruple root has a different degeneracy. Recover the complete joint configuration and validate the original forward equations.

<details markdown="1">
<summary>Corvez's nongeneric warning: a triple root need not be a cusp</summary>

In §1.3.6, Corvez examines unstable local models that fall outside her theorem's hypothesis. One example, in our coordinate order, is

$$
(u,v)\longmapsto(u,w),\qquad w=v^3+u^2v.
$$

At the target $(0,0)$, the inverse equation is $v^3=0$, so it has a triple root. Yet for every fixed real $u$, the function $v\mapsto v^3+u^2v$ is strictly increasing. Each target has only one real inverse solution. There are no two distinct IKS to connect.

Its Jacobian determinant is $3v^2+u^2$, which vanishes only at the origin. This is not the stable Whitney cusp used above. It is a local-map example, not the kinematic model of a specific robot.

The example shows why “find a triple root” must be accompanied by the appropriate geometric and genericity hypotheses. See [Corvez, 2005, §1.3.6, pp. 36–39](https://theses.fr/2005REN10020).
</details>

### Regular preimages and characteristic surfaces

The set

$$
f^{-1}(f(S))\setminus S
$$

consists of regular configurations whose task targets also have a singular IKS. In the 3R literature these are called **pseudosingularity curves** after the two-angle reduction. Their name does not make the configurations singular.

We can compute this set explicitly for the cusp model. Substitute $w=v^3+uv$ into its critical-value equation:

$$
4u^3+27(v^3+uv)^2=(u+3v^2)^2(4u+3v^2)=0.
$$

The first factor gives the singular curve $u=-3v^2$. The other gives the regular preimages

$$
u=-\frac34v^2,\qquad v\neq0.
$$

On that second curve, the Jacobian determinant is $\frac94v^2>0$. Its points are regular even though their images are critical values. The closure of this curve meets the singular curve tangentially at the origin. This makes visible another of Corvez's equivalent cusp criteria in [Theorem 3, pp. 35–36](https://theses.fr/2005REN10020).

Wenger's characteristic surfaces refine an aspect using regular preimages of the image of its boundary:

$$
A\cap f^{-1}\bigl(f(\partial A)\bigr),
$$

where $\partial A$ denotes that aspect's boundary in the stated joint domain. This aspect-specific construction and the preimage of the full critical-value set are closely related; their definitions should not be silently interchanged.

Removing the relevant curves partitions the aspect into smaller regions. In the generic 3R setting, proving that the resulting **reduced aspects** support unique inversion is a substantive theorem. Connectivity after cutting a region is not, by itself, a universal proof of injectivity.

A **uniqueness domain** is a connected region on which the forward map is one-to-one. For a suitable open uniqueness domain, a prescribed tool curve inside its image has a continuous inverse on that branch. Different domains may map onto overlapping workspace regions.

This is the bridge to Wenger's **regions of feasible paths**: planning needs the images of appropriate inverse domains and their connections, not only the set of reachable tool positions. See [Wenger, 1992](https://doi.org/10.1109/ROBOT.1992.220300) and [Wenger, 2004](https://doi.org/10.1109/TRO.2004.829467).

<details markdown="1">
<summary>Pause and reconstruct the argument</summary>

Explain the following chain in your own words:

1. A regular Jacobian gives a local inverse.
2. An aspect permits nonsingular motion.
3. A cuspidal robot has multiple IKS of one target in an aspect.
4. A nonsingular path between them projects to a closed tool path.
5. The tool path may cross critical values through regular preimages.

The fifth step is the one most likely to be missed when interpreting a workspace picture.
</details>

## The 3R research program: making the geometry visible

### Why three joints were enough to expose the difficulty

For an ideal 3R positioning arm, rotating the first joint rotates the workspace about its axis. The singularity condition is independent of that angle. We can therefore study a two-angle joint plot $(q_2,q_3)$ and a workspace half-section

$$
\rho=\sqrt{x^2+y^2},\qquad z.
$$

This reduction uses unlimited first-joint rotation. Joint limits can destroy the rotational symmetry. The coordinate $\rho=0$ also needs separate treatment because azimuth is undefined there.

Each point $(\rho,z)$ represents a circle in the full workspace. When we display the target $(x,y,z)=(\rho,0,z)$, we recover a suitable $q_1$ for every IKS. We do not force all IKS to have $q_1=0$.

### One robot family for the whole discussion

Use standard Denavit–Hartenberg transformations

$$
R_z(q_i)\,T_z(d_i)\,T_x(a_i)\,R_x(\alpha_i).
$$

The geometric parameters of our teaching family are:

| Joint $i$ | $a_i$ [m] | $d_i$ [m] | $\alpha_i$ |
|:--|:--|:--|:--|
| 1 | $a_1$ | $0$ | $\pi/2$ |
| 2 | $2$ | $1$ | $\pi/2$ |
| 3 | $1.5$ | $0$ | $0$ |

We compare $a_1=0$ and $a_1=1$ m. The two adjacent axis-direction pairs are orthogonal; this does not mean that all three moving axes are pairwise perpendicular at every configuration.

This is the ENG-654 orthogonal example with its constant base-height translation removed. A fixed translation cannot alter IKS connectivity or Jacobian rank. Other references use different D–H conventions and signs, so compare the geometry and transformation convention before copying parameter symbols.

For compact intermediate calculations only, set

$$
h=2+1.5\cos q_3,\qquad b=1+1.5\sin q_3.
$$

Multiplying the three transformations gives

$$
\begin{aligned}
x&=(a_1+h\cos q_2)\cos q_1+b\sin q_1,\\
y&=(a_1+h\cos q_2)\sin q_1-b\cos q_1,\\
z&=h\sin q_2.
\end{aligned}
$$

Squaring the first two expressions cancels $q_1$:

$$
\rho^2=(a_1+h\cos q_2)^2+b^2.
$$

We have now reduced the inverse problem to finding $q_2,q_3$ from $\rho,z$.

### Derive the singularity condition

For a revolute joint, the position-Jacobian column is its current unit axis direction crossed with the vector from that axis to the endpoint. Alternatively, differentiate the three forward equations directly. Both calculations give

$$
\det J=
\frac34(3\cos q_3+4)
\left[\cos q_2(\cos q_3-2\sin q_3)-a_1\sin q_3\right].
$$

The first factor never vanishes because $3\cos q_3+4\geq1$. Thus only the bracket determines singularity in this family.

When $a_1=0$, that bracket separates into

$$
\cos q_2\,(\cos q_3-2\sin q_3).
$$

Two independent sign choices produce four connected nonsingular regions on the two-angle torus. In the inverse solution below, one factor distinguishes the two $q_3$ choices, and the other distinguishes the two $q_2$ choices. Distinct IKS are separated by these singular barriers.

With $a_1=1$, the extra term couples the angles. The singular curves change shape and the inverse solutions can share an aspect. This is something we will demonstrate by constructing a path, not infer merely from the absence of factorization.

<details markdown="1">
<summary>Derivation of the determinant without expanding a 3 × 3 matrix</summary>

At $q_1=0$, write $r=a_1+h\cos q_2$, so the endpoint is $(r,-b,z)$. The first Jacobian column is $(b,r,0)^T$, since the first joint rotates around the vertical axis.

The remaining columns, obtained by differentiation, are

$$
\begin{bmatrix}
-h\sin q_2\\0\\h\cos q_2
\end{bmatrix},
\qquad
\begin{bmatrix}
-1.5\sin q_3\cos q_2\\
-1.5\cos q_3\\
-1.5\sin q_3\sin q_2
\end{bmatrix}.
$$

The scalar triple product gives

$$
\det J=1.5h\left[
b\cos q_2\cos q_3-r\sin q_3
\right].
$$

Substitute $b=1+1.5\sin q_3$, $r=a_1+(2+1.5\cos q_3)\cos q_2$, and cancel the mixed terms. The result is the factored expression above. Rotating by $q_1$ preserves the determinant because that rotation has determinant one.
</details>

### Derive the inverse polynomial

Add $z^2$ to $\rho^2$. Since $\cos^2q_2+\sin^2q_2=1$,

$$
\rho^2+z^2=a_1^2+h^2+b^2+2a_1h\cos q_2.
$$

The other two squared terms simplify to

$$
h^2+b^2=7.25+6\cos q_3+3\sin q_3.
$$

Let $k=\rho^2+z^2-a_1^2-7.25$ for this calculation. Then

$$
k-6\cos q_3-3\sin q_3=2a_1h\cos q_2,
\qquad z=h\sin q_2.
$$

Square the first relation, multiply the second by $2a_1$ and square it, then add:

$$
\left(k-6\cos q_3-3\sin q_3\right)^2
+4a_1^2z^2
-4a_1^2(2+1.5\cos q_3)^2=0.
$$

Now introduce one inverse variable,

$$
t=\tan(q_3/2),\qquad
\cos q_3=\frac{1-t^2}{1+t^2},\qquad
\sin q_3=\frac{2t}{1+t^2}.
$$

Multiplying by $(1+t^2)^2$ yields a quartic:

$$
\boxed{
P(t)=
\left[(k-6)-6t+(k+6)t^2\right]^2
+4a_1^2z^2(1+t^2)^2
-4a_1^2(3.5+0.5t^2)^2.
}
$$

For $a_1>0$, each valid real root determines

$$
q_3=2\arctan t,\qquad
q_2=\operatorname{atan2}\left(
\frac{z}{h},
\frac{k-6\cos q_3-3\sin q_3}{2a_1h}
\right).
$$

For the target $(\rho,0,z)$, recover

$$
q_1=\operatorname{atan2}\left(b,a_1+h\cos q_2\right).
$$

For a target at a different azimuth, add $\operatorname{atan2}(y,x)$ to that $q_1$. Validate every recovered solution in the original forward equations.

There are two necessary special cases:

- **$q_3=\pi$:** the half-angle variable is infinite. Check this physical angle explicitly or use a second chart.
- **$a_1=0$:** do not divide by $a_1$. Use $\rho^2+z^2=7.25+6\cos q_3+3\sin q_3$, recover the two possible $q_3$ values, then the possible $q_2$ values from $z=h\sin q_2$.

In the second case, the squared eliminated equation has repeated factors even at regular configurations. Its algebraic multiplicity is therefore not a direct cusp test. This is a concrete reason to audit an inverse polynomial before interpreting its roots.

### Explore the same target in both geometries

Use $(\rho,z)=(2.5,0.5)$ m. Both geometries have four IKS at this target. Four solutions alone therefore cannot distinguish cuspidal from noncuspidal behavior.

For the offset geometry, two of the IKS are approximately

$$
\begin{aligned}
q^{(a)}&=(0.863402,\;0.675023,\;2.497971),\\
q^{(b)}&=(2.885205,\;2.996350,\;-0.246509),
\end{aligned}
$$

in radians. Their determinants are approximately $-2.594$ and $-6.210$ m$^3$. Equal signs pass a necessary check; a nonsingular connection still has to be found.

<div id="cusp-3r-atlas" class="cusp-lab">
<p><strong>Explore the two geometries.</strong> Start with the default target. Inspect all four IKS, then search for a nonsingular connection. Switch to the intersecting-axis geometry and repeat. Compare the joint-space barriers and their workspace images.</p>
</div>

<noscript><p>The interactive laboratories require JavaScript. The D–H table, forward equations, inverse polynomial, endpoint examples and search algorithm are supplied in the text for independent implementation.</p></noscript>

The maps and 3D schematic use the same forward equations. The path search works on a periodic grid in $(q_2,q_3)$, reconstructs $q_1$ continuously, and checks sampled determinant clearance. Its failure is not a global infeasibility certificate. The analytical singular barriers establish the zero-offset case separately.

### El Omri: recognize the mechanism

El Omri's work with Wenger made the geometry of nonsingular IKS changes understandable: follow the inverse solutions as the tool travels around a cusp, and distinguish the followed solution from other solutions that merge at internal boundaries. His 1996 thesis, *Analyse géométrique et cinématique des mécanismes de type manipulateurs*, developed the kinematic analysis behind this picture.

The contribution to remember is the shift from counting solutions at one target to understanding **how solutions connect during motion**. The early papers linked the cusp criterion to design; later work supplied broader proofs and classifications. See the [1995–1996 papers collected on the research page](https://salunkhedurgesh.com/projects/icra23/details.html) and [Wenger's 2007 account](https://arxiv.org/abs/1002.1773).

### Corvez and Rouillier: turn the picture into a real-algebra problem

For a robot geometry to possess an ordinary cusp, one searches for real task coordinates and a real inverse variable satisfying

$$
P=P_t=P_{tt}=0,\qquad P_{ttt}\neq0,
$$

with the original kinematic constraints and nondegeneracy conditions enforced.

Corvez and Rouillier used elimination and real-algebraic tools to classify an orthogonal 3R family by its cusp counts. Their **2002 INRIA report**, followed by the **2004 ADG chapter**, demonstrated that the design space could be partitioned into cells with invariant real-solution behavior. The algebraic cells should not be confused with the smaller number of mechanically distinct workspace types. See [the report](https://inria.hal.science/inria-00071932) and [the chapter](https://doi.org/10.1007/978-3-540-24616-9_3).

Solen Corvez's **2005 thesis**, *Étude de systèmes polynomiaux : contributions à la classification d'une famille de manipulateurs et au calcul des intersections de courbes A-splines*, goes further than the earlier report. Part I develops the local geometric criterion, a classification without last-joint axial offset, and a general algebraic method that treats the nonzero-offset case. The robot discussion is independent of Part II's work on A-splines. See [the thesis](https://theses.fr/2005REN10020), Part I, pp. 15–108.

#### A local theorem with a precise meaning of genericity

Corvez defines a generic manipulator through **differential stability of its reduced kinematic map**: sufficiently small perturbations leave that map equivalent through smooth changes of source and target coordinates. Under this hypothesis, Theorem 3 relates five descriptions of the same local mechanism:

- A nonsingular change of IKS in arbitrarily small neighborhoods of a workspace point.
- A Whitney cusp normal form.
- A cusp in the critical-value curve.
- Tangency of the critical-point curve with the closure of its other inverse images.
- A triple root of the inverse polynomial.

This is a local necessary-and-sufficient result, not merely an observation that a cusp is sufficient. It does not exclude a hypothetical global IKS change far from any cusp. That is the distinction needed when reading the later generic 3R theorem. See [§§1.3.4–1.3.5, pp. 33–36](https://theses.fr/2005REN10020).

In §1.4, p. 40, she also gives a geometric way to locate cusp candidates: the tangent to the critical-point curve lies in the null space of the reduced map's differential. In other words, the image of that curve momentarily stops moving to first order. The stable normal-form conditions distinguish an ordinary cusp from a more degenerate candidate.

#### From zero offset to a genuinely larger classification

The thesis describes several parameter-space decompositions, with different purposes:

| Construction | Reported decomposition | What stays unchanged inside a cell |
|:--|:--|:--|
| Earlier algebraic analysis without last-joint axial offset | 105 cells of full dimension | Cusp behavior |
| Geometric analysis without that offset, in collaboration with Michel Coste | 9 cells of full dimension | Workspace topology |
| General algebraic method with nonzero last-joint axial offset | 47,985 cells of full dimension in the studied positive parameter domain | Cusp count |

These are counts of cells in particular decompositions. They are not counts of distinct robot architectures, and the first two decompositions must not be equated just because they study the same family. The introduction, pp. 3–4, explains their relationship to Baili's workspace classification.

For the nonzero-offset orthogonal family, the analysis establishes that, **outside the computed discriminant variety**, the workspace can contain **0, 2, 4, 6, or 8 cusps**. This extends the simpler examples with at most four cusps. Parameter values on the excluded variety need their own analysis. See [§2.8, pp. 98–106, and the conclusion, pp. 107–108](https://theses.fr/2005REN10020).

The method organizes the triple-root equations as a polynomial system depending on robot dimensions. A discriminant variety isolates parameter values where the inverse system's behavior can change. A generic CAD then partitions its complement; exact real solving at a suitable test point determines the cusp count for each cell. Corvez uses rational univariate representations, which express a finite solution set through roots of one univariate polynomial and associated rational functions.

The larger message is that introducing an offset enlarges both the possible geometry and the algebraic task. A numerical workspace picture is useful for understanding one design; a parameter-space classification requires controlling how the real solutions vary across an entire family.

<details markdown="1">
<summary>What do the computer-algebra tools actually do?</summary>

**Elimination** removes variables that are not needed in the final question. For example, eliminating the inverse variable and task coordinates can produce equations in the robot's geometric parameters.

A **Gröbner basis** is an alternative generating set for a polynomial ideal, arranged to support operations such as elimination. Its algebraic equations include complex solutions; additional real analysis is needed for a robot.

**Cylindrical algebraic decomposition**, or CAD, partitions a real parameter space into cells on which specified polynomial signs are invariant. This supports counting real solutions and deciding quantified conditions.

A **discriminant variety** marks parameter values where the number or nature of solutions can change. One studies the regions on either side and the boundary cases themselves.

The engineering question remains simple: “For which dimensions does an admissible cusp exist?” The difficulty is ensuring that the answer includes every real case and excludes algebraic artifacts.
</details>

### Baili: classify workspace topology

Maher Baili, Philippe Wenger, and Damien Chablat refined the classification using the numbers of **cusps and nodes** in the workspace half-section. Their ICRA 2004 study of the orthogonal family with zero last-joint offset identifies nine workspace topologies and explicit separating surfaces in the geometric parameters. Baili's 2004 thesis develops the classification in depth. See [the ICRA paper](https://hal.science/hal-00163907) and [the thesis](https://theses.hal.science/tel-00011685).

The design lesson is that an architecture name is insufficient. Link lengths and offsets determine which side of a transition surface the robot occupies. Two orthogonal robots can therefore have different cusp counts and different path-planning properties.

Counting aspects is also insufficient for classifying workspace topology. Different singularity-curve arrangements in the workspace can occur without changing the broad homotopy class of the joint-space singular curves.

### Zein: ask which classified designs are useful

Mazen Zein, Philippe Wenger, and Damien Chablat studied orthogonal 3R families with geometric simplifications. Their design-oriented work compares workspace connectivity, regions with different IKS counts, and practical geometric properties. The useful question becomes: can a designer obtain a convenient workspace while retaining a desired inverse-solution structure? See [their 2007 study](https://arxiv.org/abs/0707.2238).

Zein also worked on cuspidal parallel mechanisms. There the changing solution belongs to the **direct** kinematics, so that contribution should not be confused with serial-robot IKS changes.

### Federico Thomas: change the mathematical representation

The same physical geometry can generate very different symbolic workloads depending on its representation.

Federico Thomas developed a **distance-geometry** formulation in which the 3R singularity problem becomes an analysis of two coplanar ellipses and determinant invariants formed from squared distances. In that representation, cusp computation can be reduced to intersections of quartic curves, providing an alternative to differentiating a large D–H inverse polynomial. Nodes receive a geometric interpretation as well. See [Thomas's original paper](https://www.iri.upc.edu/files/scidoc/1605-A-Distance-Geometry-Approach-to-the-Singularity-Analysis-of-3R-Robots.pdf).

The broader lesson is valuable beyond cuspidality: choosing invariant geometric quantities can reveal structure that is hidden in a direct trigonometric expansion.

<div class="cusp-quiz" data-answer="c" data-explanation="A node contains two distinct double roots. A cusp contains a triple root representing three coincident IKS." data-hint="Ask whether one configuration contains three coincident solutions, or two different configurations each contain a pair.">
<p><strong>Checkpoint: what distinguishes a node from an ordinary cusp in a faithful quartic description?</strong></p>
<label><input type="radio" value="a"> A node has no singular IKS.</label>
<label><input type="radio" value="b"> A node and a cusp are both one triple root.</label>
<label><input type="radio" value="c"> A node has two distinct double roots; a cusp has a triple root.</label>
<button type="button">Check answer</button><output aria-live="polite"></output>
</div>

## Salunkhe's 3R results: when the cusp criterion became a theorem

### The gap between a useful criterion and a complete criterion

Finding a cusp gives a local mechanism for a nonsingular IKS change. Earlier classifications established the equivalence for orthogonal families. But what about a nonorthogonal generic 3R robot? Could it connect two IKS through a more global motion without any cusp?

Corvez's local equivalence establishes necessity for a change confined to arbitrarily small neighborhoods. It does not settle whether a wider excursion could connect two IKS without any cusp. This is the global question addressed here.

This was the unresolved direction:

$$
\text{cuspidal}\quad\Longrightarrow\quad\text{a cusp exists}.
$$

Salunkhe, Christoforos Spartalis, Jose Capco, Damien Chablat, and Philippe Wenger proved this implication for **generic 3R positioning robots** in their 2022 *Mechanism and Machine Theory* paper. Combined with sufficiency, it gives the equivalence. See [the paper](https://doi.org/10.1016/j.mechmachtheory.2022.104729).

### State the hypotheses before using the theorem

In this work, a **generic 3R robot** has only rank-two singularities, with the regular singularity-locus structure specified in the paper; self-intersections and isolated singular points of the critical-point locus are excluded. Its joints are ideal and unlimited.

This definition permits orthogonal robots. It is not synonymous with “no right angles” or “random dimensions,” and it is not a definition of cuspidality.

<div class="cusp-callout cusp-result" markdown="1">
**Generic 3R theorem.** Under the paper's hypotheses for the three-dimensional positioning task, a 3R serial robot is cuspidal if and only if its workspace contains a cusp point.
</div>

The result does not assert that every generic 3R robot contains a cusp. It does not automatically extend to arbitrary 6R pose maps, all redundant arms, or parallel mechanisms.

### The geometric route through the inverse problem

The proof uses an interpretation of 3R inverse kinematics as the intersection of a unit circle with a conic in the plane of $\cos q_3,\sin q_3$.

Why is a circle present? Because those two trigonometric quantities satisfy

$$
(\cos q_3)^2+(\sin q_3)^2=1.
$$

Eliminating the other joint variables produces a second quadratic relation in them: the conic. Depending on the robot geometry, that conic can be an ellipse, parabola, or hyperbola.

This gives a concrete interpretation of the algebra:

| Intersection behavior | Inverse-kinematic meaning |
|:--|:--|
| Transverse intersection | Simple inverse root |
| Ordinary tangency | Two coincident IKS |
| Higher contact producing a triple root | Cusp |
| Two distinct tangencies | Node |

In the teaching example, the equation before the half-angle substitution is already quadratic in $\cos q_3,\sin q_3$. It provides a direct way to reconstruct this picture independently.

### What the proof adds

The paper establishes the existence and uniqueness properties of reduced aspects and tracks how conic–circle intersections can evolve during a nonsingular IKS change. Those restrictions rule out a cusp-free global exchange of the relevant inverse solutions. This closes the necessity argument.

That is the proof strategy, not a replacement for the full proof. In particular, “I can draw a loop around a cusp” proves the constructive direction; it does not establish that every admissible exchange must encounter cusp-organized geometry.

The 3R result and related geometric studies are developed in [Chapter 2 of Salunkhe's thesis](https://theses.hal.science/tel-04520763). The thesis also investigates singularity topology and aspect counts. Its conjectures and geometric investigations should be distinguished from its proved necessary-and-sufficient criterion.

### A practical 3R analysis procedure

```text
Input: a 3R positioning geometry and a clearly stated joint domain.

1. Derive the forward map and its position Jacobian.
2. Check whether the generic-3R theorem's hypotheses apply.
3. Obtain an inverse equation with a faithful reconstruction of all joints.
4. Search for real ordinary triple roots:
       P = Pt = Ptt = 0, Pttt ≠ 0.
5. Recover the joint configuration and validate the original kinematics.
6. Treat omitted half-angle charts and degenerate parameter cases.
7. Use the theorem only within its hypotheses.
8. For an application, also construct and validate a connecting path
   against joint limits, collisions, and the required task.
```

A symbolic or certified real-root analysis can establish absence. A finite numerical search that returns no cusp cannot establish absence by itself.

### Guided exercise: derive before computing

For the offset teaching robot:

1. Reproduce the inverse quartic from the forward equations.
2. At $(\rho,z)=(2.5,0.5)$, find all real roots, reconstruct the joints, and check the forward residual.
3. Locate the IKS in the joint-space map. Compare their determinant signs.
4. Construct a path between two IKS in one aspect. Explain why its tool path closes.
5. Along that tool path, identify where the total number of IKS changes and which IKS merge.
6. Repeat with $a_1=0$. Explain why the four IKS do not establish cuspidality and why equal determinant signs do not establish connectivity.

For a fuller guided environment, use [ENG-654 Lecture 06](https://epfl-lasa.github.io/eng-654/lectures_main/lectures/lecture_06.html) and [Exercise 03](https://epfl-lasa.github.io/eng-654/lectures_main/exercises/exercise_03.html), which develop joint-space singularities, workspace critical values, and inverse-solution transitions.

## Six revolute joints: from reduced models to commercial arms

### What changes when the task includes orientation?

A general 6R arm maps six joint angles to a tool pose. Its inverse problem can have up to sixteen isolated solutions. The singular set usually requires more than a two-angle plot to describe, and an arbitrary two-dimensional workspace slice can hide connections outside that slice.

The definition of cuspidality does not change: distinct IKS of the same pose must be joined through regular configurations. What changes is the cost of finding all the IKS and answering the connectivity query.

For a robot with a spherical wrist, positioning and orientation can be separated. Its 3R positioning geometry becomes the natural first place to study cuspidality, with a compatible regular wrist branch maintained during the motion. A wrist offset generally couples those parts again.

### Capco and collaborators: UR5 is an instructive exception

Jose Capco, Mohab Safey El Din, and Josef Schicho studied the UR family using symbolic computation and real-algebraic connectivity methods. Their 2020 work proves that the nonsingular configuration set has **eight connected components** for UR5 and a generic parameter subset of the specified UR family. It also constructs connecting paths within components. See [the paper](https://arxiv.org/abs/2008.13392).

UR5's noncuspidality belongs to this special geometry and its inverse-kinematic structure. The component count alone is not a universal injectivity test: one must also establish how the IKS are distributed among those components. The analysis and the UR inverse structure support the noncuspidal classification reported in the later [IJRR study](https://doi.org/10.1177/02783649241293481).

Two useful conclusions follow:

- An offset wrist does not by itself imply cuspidality.
- Three parallel axes do not, by themselves, prove noncuspidality for every 6R robot. Elias and Wen later supplied counterexamples to that broader inference.

UR5 is therefore a comparison geometry to understand, not a reason to classify all cobots alike.

### JACO Gen 2: a planning issue on a commercial robot

Salunkhe, Chablat, and Wenger's **ICRA 2023** paper studies the **Kinova JACO Gen 2 version with a nonspherical wrist** and the consequences of its cuspidality for trajectory planning. The version qualification matters: a product name alone does not specify a kinematic architecture. See [the paper and its examples](https://salunkhedurgesh.com/projects/main/resources/papers/icra23_salunkhe.pdf).

The central planning experiment is easy to state. Prescribe a closed tool path and enumerate its initial IKS. Continue each one along the same path. Some lifts can finish in a different IKS; others can encounter a singularity. Returning to the initial tool pose therefore does not establish the feasibility of the next traversal.

This gives a practical explanation for a difficult commissioning experience: the tool curve looks unchanged, but the initial joint configuration has changed. A path that worked before can now have a different continuation.

### The IJRR contribution: a framework for deciding and planning

Salunkhe, Tobias Marauli, Andreas Müller, Chablat, and Wenger's *Kinematic issues in 6R cuspidal robots, guidelines for path planning and deciding cuspidality* was published online in **2024**, with its journal issue in **2025**. It connects IKS identification, path feasibility, cyclic behavior, and practical cuspidality searches. See [the journal article](https://doi.org/10.1177/02783649241293481).

Its computational investigation samples a three-parameter family related to FANUC CRX geometry and reports cuspidality for the studied interior designs, alongside special noncuspidal boundary families. This supports the importance of checking general geometry; it is evidence within that family rather than an unrestricted classification theorem.

The paper also discusses cases where repeated tool loops cycle through different IKS. Thus **different initial and terminal IKS does not, by itself, imply that a loop cannot be repeated**. The terminal solution must be continued and its subsequent behavior examined.

### Constructive identification: search for a witness

The numerical connectivity problem is:

> Find a continuous path between distinct IKS of one pose, keeping a positive margin from singularity and respecting the chosen constraints.

Let $\sigma$ be the sign of the initial determinant. A useful optimization objective is

$$
\max_{q(\cdot)}\;\min_{s\in[0,1]}\sigma\,\det J(q(s)),
$$

subject to the endpoint IKS, admissible joint values, and any additional path constraints. A strictly positive lower bound along the whole path establishes nonsingularity.

Determinant clearance depends on units and scaling. It is useful for the connectivity test in a fixed model; it is not automatically a physical distance from singularity or a complete measure of tracking performance.

```text
Constructive numerical search for a nonredundant robot

For selected reachable tool poses:
    Enumerate distinct real IKS and validate them with forward kinematics.
    For each pair of regular IKS of the same pose:
        Reject pairs with opposite determinant signs.
        Search for a continuous joint path with positive signed clearance.
        Check the complete candidate path and the application constraints.
        If a valid connection is established:
            Return a cuspidality witness.

If all attempted searches fail:
    Return "inconclusive at the tested poses and search settings."
```

This is the logic behind the practical search, not a claim that finite sampling supplies a continuous proof. A certificate can come from an analytic bound, interval validation, or another rigorous verification of the candidate. A positive determinant only at endpoints is insufficient.

### General algorithms and their different guarantees

Three activities should be distinguished:

| Activity | What it establishes | Limitation |
|:--|:--|:--|
| Apply a proved architecture-specific result | Classification under its hypotheses | Geometry and parameter conditions must match |
| Find and validate a nonsingular connection | Cuspidality through a witness | Search failure does not prove noncuspidality |
| Use a complete certified algebraic decision procedure | A decision under the procedure's hypotheses | Algebraic modeling and computation can be demanding |

Chablat, Rémi Prébet, Mohab Safey El Din, Salunkhe, and Wenger's **2022** work formulates a certified decision procedure using real algebraic geometry. Its strategy samples appropriate task-space regions, finds inverse fibers, and answers connectivity queries in the regular configuration set. This is a different guarantee from a practical optimization search. See [the original algorithm paper](https://arxiv.org/abs/2203.04578).

An exact algebraic formulation can replace trigonometric functions by sine and cosine variables with their circle constraints. Alternatively, tangent half-angle charts require explicit treatment of omitted angles. These are modeling choices that affect completeness.

### Planning a prescribed 6R path

The cuspidality search is allowed to choose the tool's intermediate motion. A prescribed-tool-path planner has an additional equality constraint:

$$
f(q(s))=x(s)\quad\text{along the supplied curve}.
$$

An arbitrary joint-space connection between endpoint IKS generally does not satisfy that constraint.

For a supplied path, enumerate candidate IKS at successive targets, connect them using validated continuation, and retain feasible complete lifts. For a loop, also connect each terminal IKS to the corresponding possibilities at the start and analyze further traversals.

If a lift fails from one initial IKS, try another. If all validated lifts fail for the given tool path, changing the initial IKS cannot solve that particular path under those constraints. Changing the tool path or its placement may.

### ENG-654 exploration: compare 3R and 6R planning

Open [Lecture 07: Workspace Path Planning](https://epfl-lasa.github.io/eng-654/lectures_main/lectures/lecture_07.html). Work through the custom 3R example before the ABB GoFa CRB 15000 examples.

1. Keep the task-space curve fixed and change only the initial IKS.
2. Compare the resulting joint paths and where continuation stops.
3. Inspect joint limits in addition to singularity clearance.
4. For a closed curve, record the terminal IKS and test the next cycle.
5. Explain which claims concern ideal robot geometry and which concern the constrained operating domain.

The local laboratory in Part 4 supplies a compact connectivity experiment. ENG-654 supplies the fuller commercial-robot path-planning environments.

## Alexander Elias and John Wen: identify, plan, and optimize

### Identification without assuming traditional labels

Alexander J. Elias and John T. Wen's **2025** work uses complete-solution inverse-kinematics methods, including IK-Geo, to investigate cuspidal 6R arms. It supplies ABB GoFa examples and counterexamples showing that a three-parallel-axis condition alone does not establish noncuspidality. It also develops a graph planner and workpiece-placement optimization. See [the paper](https://arxiv.org/abs/2501.18505) and [the authors' implementation](https://github.com/rpiRobotics/cuspidal-path-planning).

The constructive idea is straightforward: find two IKS of one pose, then test a connecting joint motion. A simple joint interpolation sometimes supplies a witness. If it fails, that particular interpolation has failed; another path may exist.

### Replace an IKS label with a graph of continuations

Sample the prescribed tool path at successive values of a path parameter. Each sampled target has a finite set of candidate IKS.

Create one graph layer per target and one vertex per IKS. Connect vertices in neighboring layers when the corresponding configurations can be continued into one another along that part of the tool path. Attach a cost to each accepted connection.

The shortest graph path then selects an entire sequence of IKS rather than making independent choices at each pose.

<svg class="cusp-diagram" viewBox="0 0 760 265" role="img" aria-labelledby="cusp-graph-title cusp-graph-desc">
<title id="cusp-graph-title">Reachable points do not guarantee a complete lift</title>
<desc id="cusp-graph-desc">Four task samples each have two inverse solutions. The upper initial solution ends after the second sample. The lower initial solution connects through all four layers.</desc>
<rect x="1" y="1" width="758" height="263" rx="8" fill="#f7fafc" stroke="#cbd5e1"/>
<g font-family="sans-serif" font-size="17" fill="#23384f" text-anchor="middle">
<text x="100" y="35">Target 0</text><text x="285" y="35">Target 1</text><text x="470" y="35">Target 2</text><text x="655" y="35">Target 3</text>
</g>
<g stroke="#9ca9b8" stroke-width="3"><path d="M100 90 L285 90"/><path d="M470 90 L655 90"/></g>
<path d="M100 170 L285 170 L470 170 L655 170" fill="none" stroke="#277448" stroke-width="5"/>
<g fill="#245e96" stroke="white" stroke-width="2">
<circle cx="100" cy="90" r="10"/><circle cx="285" cy="90" r="10"/><circle cx="470" cy="90" r="10"/><circle cx="655" cy="90" r="10"/>
</g>
<g fill="#277448" stroke="white" stroke-width="2">
<circle cx="100" cy="170" r="10"/><circle cx="285" cy="170" r="10"/><circle cx="470" cy="170" r="10"/><circle cx="655" cy="170" r="10"/>
</g>
<g font-family="sans-serif" font-size="15" fill="#23384f" text-anchor="middle">
<text x="285" y="69">this lift stops</text><text x="375" y="224">All targets are reachable; only the lower start has a complete lift.</text>
<text x="375" y="246">Schematic graph: edges represent checked continuation, not proximity alone.</text>
</g>
</svg>

This diagram is a conceptual graph, not a computed inverse-solution map of a particular 6R robot.

### Derive a useful edge cost

For two successive configurations separated by a parameter step $\Delta s$, approximate

$$
\frac{dq}{ds}\approx\frac{\Delta q}{\Delta s}.
$$

The corresponding contribution to the integral of squared joint motion is

$$
c=\frac{\|\Delta q\|^2}{\Delta s}.
$$

Summing accepted edge costs approximates

$$
\int\left\|\frac{dq}{ds}\right\|^2\,ds.
$$

For ideal unlimited joints, use the appropriate periodic angular differences. For limited joints, track actual turns and admissible intervals. A short modular difference is invalid if it crosses a hard stop.

Other costs can penalize poor manipulability, proximity to limits, or execution time. Once timing is assigned, velocity and acceleration constraints must be checked in physical time.

### Continuity checks are part of the algorithm

A small angular distance between adjacent IKS is useful evidence of a connection at a sufficiently fine path sampling. It is not a general continuous certificate. In particular:

- Equal determinant signs at two vertices do not exclude an intervening zero.
- Linear interpolation in joint space does not generally reproduce the prescribed Cartesian segment.
- A solver that misses an IKS can create an artificial break in the graph.
- Very coarse sampling can connect different branches incorrectly.

A robust implementation refines ambiguous intervals, uses predictor–corrector continuation, checks forward residuals along the intended tool curve, and validates singularity and application constraints between samples.

The authors discuss bridging missed IK samples and allowing smooth singular passages when those are intended. Such options must have explicit task-error and constraint checks. A planner permitting singular passages solves a different problem from a strictly nonsingular planner.

### Optimize the workpiece placement

A seam can have the same shape relative to a workpiece while occupying very different parts of the robot workspace.

Let $H_{\mathrm{work}}$ be the rigid transform locating the workpiece in the robot base frame and $H_{\mathrm{tool}}(s)$ the tool path relative to the workpiece. The commanded base-frame pose is

$$
H(s)=H_{\mathrm{work}}\,H_{\mathrm{tool}}(s).
$$

Changing $H_{\mathrm{work}}$ changes the IKS, the graph connections, and their costs. An outer optimizer can therefore choose the placement, with an inner graph search evaluating whether the complete tool path has a feasible lift and how costly that lift is.

The graph may change when roots appear, disappear, or violate constraints. The optimization is consequently not a simple globally smooth problem. Report the best feasible result obtained and validate the final continuous motion.

<div class="cusp-callout cusp-question" markdown="1">
**Design exercise.** A loop fails from every available initial IKS at one workpiece location. Explain how moving the workpiece could help. Then explain why translating every joint configuration by a constant angle is not an equivalent operation.
</div>

Use the examples in the [code repository](https://github.com/rpiRobotics/cuspidal-path-planning) and the corresponding GoFa and custom-3R demonstrations in [ENG-654 Lecture 07](https://epfl-lasa.github.io/eng-654/lectures_main/lectures/lecture_07.html) to connect this graph interpretation to actual arms.

## Redundant robots: are 7R arms cuspidal?

### First resolve a problem with the question

For a 7R arm performing a six-dimensional pose task, the Jacobian is $6\times7$. At a regular configuration it has rank six. The local inverse set then has dimension

$$
7-6=1.
$$

There are generally infinitely many IKS along one-dimensional curves. A continuous motion along such a curve keeps the tool fixed and is called a **self-motion**.

If we simply reused “two different IKS connected nonsingularly” without qualification, ordinary self-motion would satisfy it immediately. That would erase the distinction we wanted to study.

**A meaningful redundant-robot classification must specify how it organizes the infinite inverse family.**

### A parameterized nonredundant problem

One approach chooses a redundancy parameter $r$, such as a joint angle or an arm-angle coordinate. Fixing that parameter, where the construction is regular, gives a six-variable inverse problem:

$$
f(q)=x,\qquad r(q)=r_0.
$$

At fixed $r_0$, the relevant IKS can again be isolated. Varying $r_0$ organizes those solutions into families.

The parameter is not automatically a globally valid coordinate. The analysis must cover values where the parameterization fails, and distinguish those failures from physical robot singularities.

### Physical rank loss and parameterization failure are different

The full robot is physically singular for the pose task when

$$
\operatorname{rank}J(q)<6.
$$

The augmented task-plus-parameter Jacobian is

$$
\begin{bmatrix}
J(q)\\
dr/dq
\end{bmatrix},
$$

a $7\times7$ matrix. It can lose rank while the original $J$ still has rank six.

To see why, take a nonzero null vector of $J$ describing an instantaneous self-motion. If that motion also leaves $r$ unchanged to first order, the extra row does not remove the null direction. The chosen parameter fails to distinguish nearby inverse solutions even though the tool retains all six instantaneous motion directions.

For a fixed joint angle, the analogous test is the rank of the $6\times6$ matrix formed by the remaining columns. Its rank loss can be caused by the imposed fixing condition.

This is why a singularity in a reduced model or an arm-angle description must be interpreted before declaring the complete 7R arm singular.

### Salunkhe, Gupta, and Billard: special classes of 7R robots

The **RA-L 2025** paper *Cuspidal redundant robots: classification of infinitely many IKS of special classes of 7R robots* studies architectures with three consecutive axes intersecting at a common point, at the end or at the beginning of the chain. The latter can be treated through the inverted-chain construction. See [the paper](https://doi.org/10.1109/LRA.2025.3623011) and [the author manuscript](https://salunkhedurgesh.com/projects/main/resources/papers/ral25_salunkhe.pdf).

The construction separates an orientation subchain from a redundant 4R positioning chain, then reduces that positioning problem to a **parameterized equivalent 3R geometry**. The equivalent parameters vary with the selected redundant angle. This permits reuse of established 3R cuspidality results.

<div class="cusp-callout" markdown="1">
**Use the paper's definition precisely.** Within the studied class, the paper calls a 7R robot cuspidal when its corresponding fixed-parameter 6R robot is cuspidal for **almost all** values of the specified redundant angle. “Almost all” excludes finite exceptional values in the stated angular range.
</div>

This is stronger than finding one cuspidal slice. It is also a classification relative to the paper's reduction and hypotheses, rather than a blanket definition assigning every possible 7R geometry to one class.

The reported examples include **KUKA LWR iiwa as noncuspidal** and **Franka Research 3 as cuspidal** within that framework. The paper also distinguishes actual commercial geometries from modified examples with added offsets. For instance, an offset-modified Motoman example illustrates a change of class; it must not be reported as the classification of the unmodified model.

### How to read the reduction

The sequence of questions is:

```text
7R pose task
    ↓ verify the intersecting-axis partition
4R redundant positioning task + orientation subproblem
    ↓ choose the redundant parameter and its regular domain
Family of equivalent 3R positioning geometries
    ↓ apply valid 3R criteria and examine exceptional values
Classification under the stated redundant-robot definition
    ↓ return to the complete model
Validate full-rank motion, IKS-family transitions, and constraints
```

Some exceptional angles make the chosen equivalent-geometry formulas singular; the paper provides separate treatment for such cases. Excluding them from a generic formula does not permit ignoring them during execution.

There is also a separate intrinsic question: are different **connected components of one full inverse fiber** reachable from one another by nonsingular motions whose tool path closes? That question is not answered by observing two points on the same self-motion curve. Parameterized slices and connected components of the complete fiber must not be confused.

### What redundancy changes for the planner

Redundancy supplies extra choices. It can help avoid joint limits, improve clearance, or keep the arm away from a singular configuration. Those choices still need a coherent description over the entire motion.

A commonly used local controller writes

$$
\dot q=J^\dagger\dot x+
(I-J^\dagger J)v,
$$

where $J^\dagger$ is a pseudoinverse and $v$ is a chosen joint-velocity preference. The second term lies in the Jacobian null space and can move the arm without changing the instantaneous tool velocity.

This is a local velocity construction. It does not enumerate all inverse families, classify their connectivity, or establish that a desired loop remains feasible over repeated cycles. Those are global planning questions.

<div class="cusp-quiz" data-answer="b" data-explanation="The full 6 × 7 Jacobian determines physical singularity for the pose task. Fixing a redundancy parameter can introduce an additional rank loss in the reduced problem." data-hint="Compare the full task Jacobian with the augmented task-plus-parameter Jacobian.">
<p><strong>Checkpoint: a fixed-parameter 6R reduction is singular. Must the complete 7R robot be physically singular?</strong></p>
<label><input type="radio" value="a"> Yes; fixing a parameter cannot change the rank question.</label>
<label><input type="radio" value="b"> No; check the rank of the full 6 × 7 task Jacobian.</label>
<label><input type="radio" value="c"> Every 7R configuration is singular because the Jacobian is rectangular.</label>
<button type="button">Check answer</button><output aria-live="polite"></output>
</div>

### ENG-654 exploration: follow the inverse family

Open [Lecture 08](https://epfl-lasa.github.io/eng-654/lectures_main/lectures/lecture_08.html) and the redundant-arm material in [Exercise 04](https://epfl-lasa.github.io/eng-654/lectures_main/exercises/exercise_04.html).

1. Hold the tool pose fixed and vary the selected redundancy parameter.
2. Record continuous self-motion and distinguish it from a transition between separately identified inverse branches.
3. Compare full-Jacobian rank with the singularities introduced by a chosen fixing condition.
4. Identify whether each boundary arises from a physical singularity, a parameterization, a joint limit, or a numerical failure.
5. Explain why the RA-L classification cannot be extended to a geometry outside its partitioned class by copying a product label.

### A final problem to solve

Return to the inspection seam at the start of this chapter. You are given a new arm and a closed tool path.

Prepare an analysis that specifies the task, robot geometry, joint domain, and inverse solver. Enumerate the available initial IKS, construct complete lifts, record their terminal configurations, and investigate subsequent cycles. State which conclusions follow from a theorem, which have a continuous certificate, and which remain numerical observations.

For a redundant arm, also state how the infinite inverse family is represented and where that representation can fail.

The useful output is more than a yes-or-no label for the robot: it is an explanation of **which motions the particular task and geometry allow, from which initial IKS, under which constraints**.

## Reading and source guide

Use the review for the historical overview and the thesis for the connection between theory, algorithms, and commercial examples. Read the original contribution when applying a criterion.

| Source | Read it for |
|:--|:--|
| [Wenger and Chablat, *A Review of Cuspidal Serial and Parallel Manipulators*](https://doi.org/10.1115/1.4055677); [open preprint, 2022](https://arxiv.org/abs/2210.05204) | Historical thread; definitions; 3R classifications; serial and parallel distinctions. Journal volume 15, issue 4, 2023. |
| [Wenger, ICRA 1992](https://doi.org/10.1109/ROBOT.1992.220300) | Characteristic surfaces and global uniqueness |
| [El Omri and Wenger, 1995–1996 research collection](https://salunkhedurgesh.com/projects/icra23/details.html) | Geometric interpretation of cusps and nonsingular IKS changes; historical paper labels are abbreviated here |
| [Corvez and Rouillier, INRIA RR-4653, 2002](https://inria.hal.science/inria-00071932); [ADG chapter, 2004](https://doi.org/10.1007/978-3-540-24616-9_3) | Real-algebraic classification of an orthogonal 3R family |
| [Solen Corvez, doctoral thesis, Rennes 1, 2005](https://theses.fr/2005REN10020) | Part I: §1.3.5, Theorem 3, pp. 35–36: local equivalence; §1.3.6, pp. 36–39: nongeneric examples; §1.4, p. 40: geometric cusp criterion; §2.8, pp. 98–106: nonzero-offset classification |
| [Baili, Wenger, and Chablat, ICRA 2004](https://hal.science/hal-00163907); [Baili's thesis, 2004](https://theses.hal.science/tel-00011685) | Workspace topology, cusp and node counts, and transition surfaces |
| [Wenger, *Uniqueness Domains and Regions of Feasible Paths for Cuspidal Manipulators*, 2004](https://doi.org/10.1109/TRO.2004.829467) | Turning the inverse-domain structure into path-planning information |
| [Zein, Wenger, and Chablat, *A design oriented study for 3R Orthogonal Manipulators With Geometric Simplifications*, 2007](https://arxiv.org/abs/0707.2238) | Design-oriented comparison of simplified families |
| [Thomas, *A Distance Geometry Approach to the Singularity Analysis of 3R Robots*](https://www.iri.upc.edu/files/scidoc/1605-A-Distance-Geometry-Approach-to-the-Singularity-Analysis-of-3R-Robots.pdf) | Coordinate-independent geometric representation; cusps and nodes. Published online in 2015, journal volume 8 in 2016. |
| [Salunkhe, Spartalis, Capco, Chablat, and Wenger, MMT 171, 104729, 2022](https://doi.org/10.1016/j.mechmachtheory.2022.104729); [open preprint](https://arxiv.org/abs/2202.08686) | Necessary and sufficient cusp criterion for generic 3R positioning robots |
| [Capco, Safey El Din, and Schicho, *Robots, computer algebra and eight connected components*, 2020](https://arxiv.org/abs/2008.13392) | UR-family nonsingular connectivity and computer-aided proofs |
| [Chablat, Prébet, Safey El Din, Salunkhe, and Wenger, *Deciding Cuspidality of Manipulators through Computer Algebra and Algorithms in Real Algebraic Geometry*, 2022](https://arxiv.org/abs/2203.04578) | Certified algebraic decision procedure |
| [Salunkhe, doctoral thesis, École Centrale de Nantes, 2023](https://theses.hal.science/tel-04520763); [author PDF](https://salunkhedurgesh.com/projects/main/resources/papers/thesis23_salunkhe.pdf) | Chapter 1: history and background; Chapter 2: 3R theory; Chapters 3–4: 6R methods and examples |
| [Salunkhe, Chablat, and Wenger, *Trajectory planning issues in cuspidal commercial robots*, ICRA 2023](https://salunkhedurgesh.com/projects/main/resources/papers/icra23_salunkhe.pdf) | Nonspherical-wrist JACO Gen 2 and repeated tool paths |
| [Salunkhe, Marauli, Müller, Chablat, and Wenger, IJRR, online 2024](https://doi.org/10.1177/02783649241293481); [author manuscript](https://salunkhedurgesh.com/projects/main/resources/papers/ijrr24_salunkhe.pdf) | 6R path types, planning, numerical identification, and design families. Journal issue: 2025. |
| [Elias and Wen, *Path Planning and Optimization for Cuspidal 6R Manipulators*, 2025](https://arxiv.org/abs/2501.18505); [code](https://github.com/rpiRobotics/cuspidal-path-planning) | GoFa, three-parallel-axis counterexamples, graph planning, and workpiece placement |
| [Salunkhe, Gupta, and Billard, RA-L 2025](https://doi.org/10.1109/LRA.2025.3623011); [author manuscript](https://salunkhedurgesh.com/projects/main/resources/papers/ral25_salunkhe.pdf) | Classification of special 7R architectures through parameterized reduction |
| [ENG-654 lecture library](https://epfl-lasa.github.io/eng-654/lectures_main/) | Interactive lectures 06–08 and exercises 03–04 |

## Demonstration provenance

The chapter uses an original planar 2R laboratory, an analytically checked cusp-normal-form path, and a 3R atlas adapted from the supplied ENG-654 source. The 3R atlas uses the stated D–H convention throughout; its inverse solver reconstructs complete joint vectors and validates the forward equations. The connecting-path search adapts ENG-654's periodic A* implementation. The 3D schematic uses locally stored Three.js and its standard OrbitControls.

The diagrams and derivations are teaching constructions, not reproduced paper figures. Numerical path searches report their resolution and sampling limits. Source details and verification commands are recorded in the [asset notes]({{ '/docs/chap5_adv_kin/cuspidal_assets/README.html' | relative_url }}).

[Back to top](#top)

</div>

<script type="importmap">
{
  "imports": {
    "three": "{{ '/docs/chap5_adv_kin/cuspidal_assets/vendor/three/three.module.js' | relative_url }}",
    "three/addons/controls/OrbitControls.js": "{{ '/docs/chap5_adv_kin/cuspidal_assets/vendor/three/OrbitControls.js' | relative_url }}"
  }
}
</script>
<script type="module" src="{{ '/docs/chap5_adv_kin/cuspidal_assets/labs.mjs' | relative_url }}"></script>
