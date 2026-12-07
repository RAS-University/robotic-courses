---
title: 12.8 Neural Networks for Robotics
parent: "Chapter 12: Robot Learning"
has_children: false
nav_order: 2
layout: numbered
math: mathjax
chapter: 12
section: 8
publish: true
nav_exclude: true
---

<style>
/* RAS U callout palette, scoped to this lesson. */
.nn-lesson .nn-callout {
  border-left: 4px solid #0ea5e9;
  background: #f0f7ff;
  padding: 0.9rem 1.1rem;
  margin: 1.4rem 0;
  border-radius: 0 6px 6px 0;
  color: #27262b;
  overflow-wrap: break-word;
}
.nn-lesson .nn-example { border-left-color: #a855f7; background: #faf5ff; }
.nn-lesson .nn-practice { border-left-color: #16a34a; background: #ecfdf5; }
.nn-lesson .nn-note { border-left-color: #e9620e; background: #fff7ed; }
.nn-lesson .nn-callout > :first-child { margin-top: 0; }
.nn-lesson .nn-callout > :last-child { margin-bottom: 0; }
.nn-lesson .nn-details {
  border: 1px solid #d8dce5;
  border-radius: 6px;
  padding: 0.8rem 1rem;
  margin: 1.2rem 0;
}
.nn-lesson .nn-details > summary { cursor: pointer; font-weight: 600; }
.nn-lesson .nn-details > summary:focus-visible { outline: 2px solid #0053d9; outline-offset: 4px; }
.nn-lesson .nn-details[open] > summary { margin-bottom: 1rem; }
.nn-lesson figure { margin: 1.5rem 0; text-align: center; }
.nn-lesson figure img { display: block; max-width: 100%; height: auto; margin: 0 auto; }
.nn-lesson figcaption { margin-top: 0.6rem; font-size: 0.9em; text-align: left; }
.nn-lesson video { max-width: 100%; height: auto; }
.nn-lesson iframe.youtube-trim { width: 100%; height: auto; aspect-ratio: 16 / 9; }
.nn-lesson #markdown-toc ul ul { display: none; }
.nn-lesson h2 { margin-top: 2.5rem; padding-top: 0.5rem; border-top: 1px solid #e5e7eb; }
.nn-lesson h2, .nn-lesson h3, .nn-lesson h4 { scroll-margin-top: 1.5rem; }
@media (max-width: 600px) {
  .nn-lesson .nn-callout, .nn-lesson .nn-details { padding: 0.75rem; }
}
.nn-lesson [data-nn-perceptron] label { display: block; margin: 0.6rem 0; }
.nn-lesson button { padding: 0.45rem 0.75rem; border: 1px solid #6b7280; border-radius: 4px; background: white; color: #27262b; cursor: pointer; margin: 0.25rem 0.2rem 0.25rem 0; }
.nn-lesson button:focus-visible, .nn-lesson input:focus-visible, .nn-lesson select:focus-visible { outline: 3px solid #0053d9; outline-offset: 2px; }
.nn-lesson [data-result="correct"] { color: #14532d; }
.nn-lesson [data-result="incorrect"] { color: #9a3412; }
.nn-lesson .nn-pixel-grid { display: grid; grid-template-columns: repeat(5, 2.2rem); gap: 3px; margin: 1rem 0; }
.nn-lesson .nn-pixel-grid button { width: 2.2rem; height: 2.2rem; padding: 0; margin: 0; border-radius: 2px; background: white; }
.nn-lesson .nn-pixel-grid .nn-pixel-on { background: #5b21b6; }
.nn-lesson input[type="range"] { max-width: 100%; vertical-align: middle; }
.nn-lesson .nn-flow { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 0.6rem; margin: 1rem 0; }
.nn-lesson .nn-flow span { padding: 0.75rem; background: #f0f7ff; border: 1px solid #0ea5e9; border-radius: 5px; }
@media (max-width: 480px) { .nn-lesson .nn-flow { grid-template-columns: 1fr; } }
.nn-lesson .nn-quiz fieldset { border: 0; padding: 0; margin: 0 0 0.8rem; min-width: 0; }
.nn-lesson .nn-quiz legend { font-weight: 600; padding: 0; margin-bottom: 0.6rem; }
.nn-lesson .nn-quiz label { display: block; margin: 0.6rem 0; }
.nn-lesson .nn-quiz input { margin-right: 0.5rem; }
</style>

<link rel="stylesheet" href="{{ '/assets/css/NN/anti-hebbian.css' | relative_url }}">
<script defer src="{{ '/assets/js/NN/anti-hebbian.js' | relative_url }}"></script>
<script defer src="{{ '/assets/js/NN/lesson-interactions.js' | relative_url }}"></script>
<script defer src="{{ '/assets/js/NN/youtube-trimmer.js' | relative_url }}"></script>

<div class="nn-lesson" markdown="1">

<a href="#top" id="back-to-top" title="Back to Top" aria-label="Back to top">↑</a>

# Neural Networks for Robotics
{: .no_toc }

How can a robot learn to move its gripper toward an object, anticipate a person's motion, or predict the forces acting on its hand? This lesson connects the basic computations of a neural network to these robotics problems.

- On this page
{:toc}

## Overview

<div class="nn-callout nn-note" markdown="1">

**Prerequisites**

You will use vectors and matrix multiplication, derivatives and the chain rule, and basic ideas about datasets and prediction error. Eigenvectors and covariance matrices are useful for the optional PCA proof.
</div>

<div class="nn-callout nn-example" markdown="1">

**Motivation**

Robots operating in real-world environments must interpret complex sensory information and respond to changing conditions. Traditional methods rely on explicit models and predefined rules, which become difficult to design when tasks involve uncertain measurements, changing contacts, and nonlinear interactions. Neural networks provide a way to learn useful relationships directly from data, supporting perception, decision-making, and control without requiring every situation to be programmed individually.

<figure>
<iframe class="youtube-trim" data-start="32" data-end="69" data-loop="false" width="735" height="413" src="https://www.youtube.com/embed/nM_ZHzp8nQA?start=32&amp;end=69&amp;enablejsapi=1&amp;playsinline=1&amp;rel=0" title="Dynamic Whole-Body Manipulation with Spot — excerpt 0:32 to 1:09" loading="lazy" frameborder="0" allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>
<figcaption><strong>Video 1.</strong> <em>Dynamic Whole-Body Manipulation with Spot</em>, RAI Institute.</figcaption>
</figure>

</div>

## From a Neuron to a Network

### Biological Inspiration

The human brain can be viewed as a highly sophisticated biological information-processing system. It receives sensory inputs such as vision, sound, and touch, processes this information, makes decisions, and produces actions. These are exactly the types of capabilities required in robotics and intelligent systems. This idea motivated researchers to ask:
> What if we could mimic the structure and functioning of the brain using computers?

Artificial Neural Networks (ANNs) are simplified mathematical models inspired by how the brain works.

**How does the brain process information?**
First, let us introduce the simplest fundamental unit of the brain: **the neuron**. A neuron can be viewed as a tiny processing unit. It receives signals from other neurons, processes the incoming information, makes a decision based on the received signals, and then sends an output signal to other neurons. 

Biological brains contain massive interconnected networks of neurons that continuously communicate with one another.
An individual neuron can perform only a very simple computation. However, when millions or billions of neurons are interconnected, they can collectively perform extremely complex tasks. Intelligence emerges from the cooperation of many simple processing units working in parallel.

The connections between neurons are called **synapses**. Learning in the brain occurs by changing the strength of these synaptic connections. Stronger or weaker connections influence how information flows through the neural network, enabling the brain to adapt, learn from experience, and improve performance over time.

### The Artificial Neuron

A real neuron in the brain receives signals from many other neurons and processes them. Some signals are more important than others, so they have a stronger influence on the neuron's decision. The neuron combines all the incoming signals and evaluates the overall result. If the combined signal is strong enough, the neuron "fires" and sends a signal to other neurons. If the signal is not strong enough, the neuron remains inactive.

We can model this behavior mathematically using an artificial neuron.

An artificial neuron receives multiple inputs, just as a biological neuron receives signals from other neurons. Each input is assigned a weight, which represents its importance. The neuron multiplies each input by its corresponding weight and computes a weighted sum of all inputs. It then uses this combined signal to decide whether, and how strongly, it should "fire".

Mathematically, an artificial neuron is represented as:

$$y = f\left(\sum_{i} w_i x_i + b\right)$$

Don't worry if the equation looks intimidating at first, we will break down each part step by step: 
- $x_i$ are the **inputs**: the information the neuron receives.
- $w_i$ are the **weights**: numbers that tell the neuron how important each input is.
- $b$ is the **bias**: an extra value that helps adjust how easily the neuron activates.
- $f$ is the **activation function**: a function that takes the combined signal and decides the neuron's final output.

So far, we have introduced two new concepts: the **bias** and the **activation function**. 
Before discussing the bias and activation function, let's first look at the term $\sum_i w_i x_i.$ This expression is called a **linear combination** of the inputs. It takes each input, multiplies it by its corresponding weight, and adds the results together. Geometrically, a linear combination defines a linear function. In two dimensions, this corresponds to a line. In higher dimensions, it corresponds to a plane or, more generally, a hyperplane. But, why do we care about lines? Suppose we have two classes of data, $C_A$ and $C_B$, as shown below. Our goal is to distinguish between the two groups.

<figure style="text-align: center;">
<img src="{{ '/assets/images/NN/ANN_ex_1.png' | relative_url }}" alt="Example of Linear classification" width="600">
<figcaption><strong>Figure 1.</strong> Example of Linear classification.</figcaption>
</figure>

A line can be used as a decision boundary. Points on one side of the line are classified as belonging to class $C_A$, while points on the other side are classified as belonging to class $C_B$. If we can find a line that separates the two classes well, then we can classify new data points simply by checking on which side of the line they lie. This is exactly what a neuron tries to learn. The weights determine the orientation of the decision boundary, allowing the neuron to separate different classes of data.

However, there is a limitation. The expression $\sum_i w_i x_i$ always produces a decision boundary that passes through the origin. In many real-world problems, the best separating line does not pass through the origin. To overcome this limitation, we introduce a bias term:

$$
\sum_i w_i x_i + b
$$

The bias allows us to position the decision boundary wherever we want. However, there is still one problem.

The expression $z = \sum_i w_i x_i + b$ produces a numerical value. While this value tells us on which side of the decision boundary a data point lies, it does not directly provide a classification. It just produces some number based on the weighted sum. What do these numbers mean? How can we automatically convert them into a meaningful output?

In our classification example, we would like the neuron to output:
- $0$ for class $C_A$
- $1$ for class $C_B$

To achieve this, we need a mechanism that converts the neuron's score into a final decision. This is the role of the **activation function**. An activation function takes the value $z = \sum_i w_i x_i + b$ and transforms it into the neuron's final output: $y = f(z).$

One of the simplest activation functions is the **step function**:

$$
f(z)=
\begin{cases}
1, & z \ge 0 \\
0, & z < 0
\end{cases}
$$

With this activation function, the neuron outputs $1$ when the point lies on one side of the decision boundary and $0$ when it lies on the other.

In other words, the activation function converts the neuron's score into a decision. It determines whether the neuron should "fire" and what output it should produce.

The step function closely resembles the behavior of a biological neuron: it either fires or it does not. However, modern neural networks typically use continuous or piecewise-linear activation functions, such as Sigmoid, Tanh, and ReLU, which make learning more effective. 

<form class="nn-callout nn-practice nn-quiz" data-nn-quiz data-answer="0" data-explanation="The bias shifts the decision boundary without adding inputs or layers." data-hint="Think about the constant term in the weighted sum.">
<fieldset><legend>Quiz 1: What does changing the bias of a threshold neuron do?</legend>
<label><input type="radio" name="nn-quiz-1" value="0"> Changes its decision threshold</label>
<label><input type="radio" name="nn-quiz-1" value="1"> Adds another hidden layer</label>
<label><input type="radio" name="nn-quiz-1" value="2"> Supplies a target label</label>
</fieldset>
<button type="submit">Check answer</button> <button type="reset">Reset</button>
<p role="status" aria-live="polite"></p>
<noscript>Interactive feedback needs JavaScript. Use the explanation below to check your reasoning.</noscript>
<details><summary>Answer and explanation</summary><p>Changes its decision threshold. The bias shifts the decision boundary without adding inputs or layers.</p></details>
</form>

<div class="nn-callout nn-practice" markdown="1">



**Exercise 1: AND, OR, NAND, and NOR**

or binary inputs $x_1,x_2\in\{0,1\}$, use $y=f(w_1x_1+w_2x_2+b)$ with $f(z)=1$ for $z\geq0$ and $f(z)=0$ otherwise.

Choose weights and a bias implementing each of AND, OR, NAND, and NOR. Check every input pair. Then explain why one perceptron with these original inputs cannot implement XOR.

<details class="nn-details" markdown="1">
<summary>Show worked solution</summary>

One valid choice for each gate is:

| Gate | $w_1$ | $w_2$ | $b$ |
|:--|--:|--:|--:|
| AND | 1 | 1 | −1.5 |
| OR | 1 | 1 | −0.5 |
| NAND | −1 | −1 | 1.5 |
| NOR | −1 | −1 | 0.5 |

With the threshold convention above, these give:

| $x_1$ | $x_2$ | AND | OR | NAND | NOR |
|--:|--:|--:|--:|--:|--:|
| 0 | 0 | 0 | 0 | 1 | 1 |
| 0 | 1 | 0 | 1 | 1 | 0 |
| 1 | 0 | 0 | 1 | 1 | 0 |
| 1 | 1 | 1 | 1 | 0 | 0 |

XOR labels $(1,0)$ and $(0,1)$ as 1, and $(0,0)$ and $(1,1)$ as 0. A single line cannot separate those two groups. The weight choices are not unique; verify the inequalities rather than memorizing one vector.

</details>

</div>

### Building a Network

So far, we have seen how a single artificial neuron works. A neuron can make only a simple decision, such as separating two classes with a linear decision boundary. While this is useful, many real-world problems are far more complex and cannot be solved by a single neuron alone.

To tackle more complex tasks, we connect many neurons together to form a **neural network**. The output of one neuron becomes the input to other neurons, allowing the network to learn increasingly sophisticated patterns.

A useful analogy is building with LEGO bricks. A single brick is simple and limited, but by combining many bricks, we can construct complex structures. Similarly, each neuron performs a simple computation, but when thousands or millions of neurons work together, they can solve challenging problems such as image recognition, speech understanding, and robot control.

One of the most remarkable results in machine learning is that neural networks can approximate a very wide range of functions when they have enough neurons, enough training data, and are trained appropriately. In other words, by combining many simple neurons, we can build systems capable of learning highly complex behaviors.

<figure style="text-align: center;">
<img src="{{ '/assets/images/NN/NN_layers.png' | relative_url }}" alt="Multi layer neural network" width="600">
<figcaption><strong>Figure 2.</strong> Multi layer neural network.</figcaption>
</figure>

A neural network is typically organized into layers, as shown in the figure above.

The first layer is called the **input layer**. Its role is to receive the input data and pass it to the rest of the network. Each neuron in the input layer usually represents one feature of the input. For example, in a robot navigation task, the inputs could be sensor readings such as distance measurements, speed, or camera features.

The middle layers are called **hidden layers**. These neurons perform most of the computation in the network. Each hidden neuron receives inputs from the previous layer, computes a weighted sum, applies an activation function, and passes the result to the next layer. By combining many neurons across multiple layers, the network can learn increasingly complex patterns in the data.

The final layer is called the **output layer**. It produces the network's prediction or decision.

Information flows through the network from left to right. Each neuron processes the information it receives and passes its output to neurons in the next layer. This process is known as **forward propagation**.


<div class="nn-callout nn-practice" markdown="1">


**Exercise 2: Construct an XOR network**

Add two hidden threshold units and one output threshold unit. **Include a bias at every hidden and output unit**, as stated in the exercise sheet. Use the $z\geq0$ activation from Exercise 1.

<figure>
<img src="{{ '/assets/images/NN/exercise-viii-xor.png' | relative_url }}" alt="Two-input feedforward network with two hidden units and one output" width="650">
<figcaption><strong>Figure 3.</strong> Network from Exercise VIII, page 5. Bias terms are included explicitly in the equations below.</figcaption>
</figure>

Choose weights and biases such that the final output implements XOR. Verify all four input pairs. Hint: combine the OR and NAND gates from Exercise 1, then apply AND.

<details class="nn-details" markdown="1">
<summary>Show worked solution</summary>

Use

$$
h_1=f(x_1+x_2-0.5),\qquad h_2=f(-x_1-x_2+1.5),
$$

$$
y=f(h_1+h_2-1.5).
$$

Thus the hidden units implement OR and NAND, while the output implements AND.

| $x_1$ | $x_2$ | $h_1$ (OR) | $h_2$ (NAND) | $y$ (XOR) |
|--:|--:|--:|--:|--:|
| 0 | 0 | 0 | 1 | 0 |
| 0 | 1 | 1 | 1 | 1 |
| 1 | 0 | 1 | 1 | 1 |
| 1 | 1 | 1 | 0 | 0 |

The output weights are **positive** and its bias is negative; this is an AND gate. This corrects the inconsistent output-weight signs in the supplied solution PDF. The example constructs weights manually using threshold units; a differentiable MLP can be trained with backpropagation.

</details>

</div>

### Learning Paradigms

We have seen how a neural network is structured and how information flows through it via forward propagation. However, a network with randomly initialized weights is not very useful. At first, its predictions are essentially random.

The goal of learning is to adjust the network's weights so that it produces the desired outputs. In other words, learning is the process of finding the right values for the weights and biases.

But how can the network know whether its outputs are correct?

The answer depends on the type of information available during training. Sometimes the network is given the correct answer for every example. Other times, it receives only raw data and must discover patterns on its own.

Two learning paradigms used in this lesson are:

**Supervised Learning:**

In supervised learning, the network is trained using examples that include both the input and the correct output. You can think of this as learning with a teacher.

For example, suppose we want to train a robot to recognize different objects. During training, we show the network many images of objects from different viewpoints along with their correct labels, such as *cup*, *bottle*, or *tool*. The network makes a prediction, compares it to the correct label, measures the error, and then adjusts its weights to reduce that error. By repeating this process over many training examples, the network gradually learns to classify objects accurately.

**Unsupervised Learning:**

In unsupervised learning, the network is given only the inputs and no correct answers. There is no teacher telling the network what the output should be.

For example, suppose a robot observes thousands of objects but is not told their names or categories. By analyzing the visual similarities between the objects, the network may automatically group them into clusters. Objects with similar shapes, colors, or textures may end up in the same group, even though no labels were provided.

Other paradigms include reinforcement learning, where an agent learns from rewards during interaction with an environment. See the [Reinforcement Learning lesson]({{ '/docs/chap12_learning/RL.html' | relative_url }}) for that setting.

## Unsupervised Learning

### Hebbian Learning

Imagine you're learning to catch a ball. Every time you see the ball flying toward you, one group of neurons processes its position and motion. At the same time, another group of neurons controls the movements of your arm and hand as you reach to catch it. If this happens over and over again, your brain gradually strengthens the connections between these groups of neurons. Eventually, your eyes and hands work together almost automatically, allowing you to catch the ball quickly and accurately without consciously thinking about every movement.

This is exactly Hebbian's idea:
> **If two neurons are often active at the same time, the connection between them should become stronger.**

This idea is commonly summarized as:
> **"Neurons that fire together, wire together."**

If one neuron consistently becomes active whenever another neuron is active, over time, the connection (the weight) between them is strengthened. Under this simple rule, inactivity does not by itself weaken a connection; repeatedly co-active pairs receive larger positive updates. 

Unlike supervised learning, no teacher provides the correct answer. The network learns by observing patterns in its inputs and strengthening connections between neurons that frequently activate together.

Mathematically, Hebbian learning updates the connection between two neurons as:

$$
\Delta w_{ij} = \eta x_i x_j
$$

where:
- $\Delta w_{ij}$ is the change in the connection strength between neuron $i$ and neuron $j$,
- $x_i$ and $x_j$ are the activity levels of the two neurons,
- $\eta$ is the learning rate, which controls how quickly learning occurs.

The equation simply states that the stronger the simultaneous activity of two neurons, the stronger their connection becomes. So that, they will have more influence on each other.

<div class="nn-callout nn-example" markdown="1">

**Robotics example: Sound-Guided Robot Navigation (Phonotaxis)**

Phonotaxis is a biologically inspired behavior in which a robot navigates toward a sound source, mimicking how female crickets locate males by detecting their songs. In robotics, this behavior can be achieved through **sensorimotor coupling**, where auditory signals from microphones are processed to determine the direction of a sound source and guide the robot's movements.

Hebbian learning provides a mechanism for developing such sensorimotor associations by strengthening connections between sensory and motor neurons that are repeatedly activated together. Through this process, a neural network can learn associations between sensory inputs and corresponding motor responses. Although the phonotaxis examples presented here rely on predefined sensorimotor connections rather than online Hebbian learning, they illustrate how neural associations can support sound-guided navigation.

The following videos demonstrate phonotaxis in a biologically inspired Whegs robot. The robot uses auditory information to guide its locomotion toward a sound source, illustrating the relationship between sensory perception and motor control.


<figure>
  <video controls preload="metadata" playsinline
    style="width: 100%; height: auto;">
    <source src="{{ '/assets/videos/NN/lecture-whegs-phonotaxis.mp4' | relative_url }}" type="video/mp4">
    Your browser does not support embedded video.
  </video>
  <figcaption><strong>Video 2.</strong> Sound-guided navigation of a Whegs robot demonstrating phonotaxis.</figcaption>
</figure>

<figure>
  <video controls preload="metadata" playsinline
    poster="{{ '/assets/images/NN/lecture-whegs-phonotaxis-closeup.jpg' | relative_url }}"
    style="width: 100%; height: auto;">
    <source src="{{ '/assets/videos/NN/lecture-whegs-phonotaxis-closeup.mp4' | relative_url }}" type="video/mp4">
    Your browser does not support embedded video.
  </video>
  <figcaption><strong>Video 3.</strong> Close-up view of the Whegs robot during sound-guided locomotion.</figcaption>
</figure>


</div>

<div class="nn-callout nn-example" markdown="1">

**Robotics example: Associative Learning in Humanoid Robots (Robota)**

Hebbian learning can be applied to humanoid robots to establish associations between different sensory modalities, such as speech, vision, and proprioception. An example is **Robota**, a small humanoid robot designed to learn associations between spoken words and body movements through human-robot interaction.

In this application, Robota receives auditory inputs from speech recognition and proprioceptive inputs from joint position sensors (potentiometers). During interaction, a human demonstrates movements while providing corresponding verbal instructions, such as "left," "right," or "arm." Using **Hebbian learning**, connections between simultaneously activated auditory and motor-related representations are strengthened, allowing the robot to associate spoken words with corresponding body movements.

This demonstrates how Hebbian learning supports **cross-modal associative learning**, enabling robots to connect information from different sensory sources. Such associations provide a foundation for imitation learning and more intuitive human-robot interaction.

The following video illustrates an interaction with Robota, demonstrating the association between spoken instructions and body movements.

<figure>
  <video controls preload="metadata" playsinline
    style="width: 100%; height: auto;">
    <source src="{{ '/assets/videos/NN/lecture-robota-association.mp4' | relative_url }}" type="video/mp4">
    Your browser does not support embedded video.
  </video>
  <figcaption><strong>Video 4.</strong> Associative learning in the Robota humanoid robot, illustrating the connection between auditory inputs and body movements during human-robot interaction.</figcaption>
</figure>


</div>

<div class="nn-callout nn-example" markdown="1">

**Application: Principal Component Analysis (PCA)**

A more mathematical application of Hebbian learning is its connection to **Principal Component Analysis (PCA)**. PCA is a technique for finding the directions along which a dataset varies the most. These directions are called **principal components**, and they can be used to represent high-dimensional data using a smaller number of informative features.

To understand the connection with Hebbian learning, consider a single linear neuron receiving an input vector $x$:

$$
y = \mathbf{w}^T\mathbf{x}
$$

The weight vector $w$ determines the direction in the input space that the neuron is looking at, while the output ($y$) tells us how strongly the current input lies along that direction.

Now recall the Hebbian learning rule:

$$
\Delta \mathbf{w} = \alpha y\mathbf{x}
$$

Whenever an input pattern produces a large output, the neuron strengthens its weights in the direction of that input. Therefore, directions that occur repeatedly and produce large activations reinforce themselves more strongly.

For a centered input distribution with a unique leading covariance eigenvalue, and an initial weight component along its leading eigenvector, the directions that repeatedly produce the largest activations are precisely the directions along which the data have the largest variance. As a result, repeated Hebbian updates gradually rotate the weight vector toward the **first principal component** of the dataset.

This gives an interesting interpretation of PCA:

> Instead of explicitly computing the covariance matrix and performing an eigendecomposition, a Hebbian neuron can gradually **learn the dominant principal direction from streaming data**.

This is particularly interesting because classical PCA is typically computed from a complete dataset, whereas Hebbian learning can update the principal direction incrementally as new observations arrive.

<details class="nn-details" markdown="1">
<summary>Optional proof: Hebbian learning, PCA, and Oja’s rule</summary>

**Step 1: Discrete Hebbian Update & Linear Output**

Consider a linear neuron with input vector \\(\mathbf{x} = [x_1, x_2, \dots, x_n]^T\\) and weight vector \\(\mathbf{w} = [w_1, w_2, \dots, w_n]^T\\). The output activation \\(y\\) is computed as the inner product:
\\[y = \sum_{k=1}^n w_k x_k = \mathbf{w}^T \mathbf{x}\\]

According to the classical Hebbian learning rule, the discrete weight update \\(\Delta w_i\\) is proportional to the simultaneous co-activation of input \\(x_i\\) and output \\(y\\):
\\[\Delta w_i = \alpha \cdot x_i \cdot y\\]

Substituting the linear output \\(y = \sum_k w_k x_k\\) directly into the update rule yields:
\\[\Delta w_i = \alpha \cdot x_i \left( \sum_{k=1}^n w_k x_k \right) = \alpha \sum_{k=1}^n w_k x_i x_k\\]

**Step 2: Continuous Time Limit (\\(\Delta t \to 0\\)) & Ensemble Correlation Matrix**

To transition from discrete pattern updates to a continuous dynamical system, set the learning rate proportional to a small time step (\\(\alpha = \Delta t\\)). Dividing by \\(\Delta t\\) gives the rate of change per time interval:
\\[\frac{\Delta w_i}{\Delta t} = \sum_{k=1}^n w_k x_i x_k\\]

Taking the continuous limit as \\(\Delta t \to 0\\) converts the discrete difference ratio into a continuous derivative \\(\frac{dw_i}{dt}\\):
\\[\frac{dw_i}{dt} \propto \sum_{k=1}^n w_k x_i x_k\\]

When the network processes a continuous stream of zero-mean input patterns over time, we take the ensemble expectation \\(E[x_i x_k]\\) across all patterns. This defines the **input correlation/covariance matrix** \\(\mathbf{C} = E[\mathbf{x} \mathbf{x}^T]\\).

Writing this system of differential equations in full matrix form yields:
\\[\frac{d}{dt}\mathbf{w}(t) \propto \mathbf{C} \mathbf{w}(t)\\]

**Step 3: Eigen-Decomposition of the Correlation Matrix \\(\mathbf{C}\\)**

Because the correlation matrix \\(\mathbf{C}\\) is real and symmetric, linear algebra guarantees that it possesses an orthonormal set of **eigenvectors** \\(\{\mathbf{v}_1, \mathbf{v}_2, \dots, \mathbf{v}_n\}\\) and associated real **eigenvalues** \\(\lambda_1 \ge \lambda_2 \ge \dots \ge \lambda_n \ge 0\\), satisfying:
\\[\mathbf{C} \mathbf{v}_k = \lambda_k \mathbf{v}_k\\]

Because these eigenvectors form a complete coordinate basis for the input space, any weight vector \\(\mathbf{w}(t)\\) at time \\(t\\) can be expressed as a linear combination of these eigenvectors:
\\[\mathbf{w}(t) = \sum_{k=1}^n a_k(t) \mathbf{v}_k\\]

where \\(a_k(t)\\) represents the scalar projection (coordinate) of the weight vector along eigenvector direction \\(\mathbf{v}_k\\).

**Step 4: Matrix Scaling & Isolating Eigenvector Coordinates**

Substituting the eigenvector expansion \\(\mathbf{w}(t) = \sum_k a_k(t) \mathbf{v}_k\\) into the matrix differential equation \\(\frac{d}{dt}\mathbf{w}(t) = c \mathbf{C} \mathbf{w}(t)\\) (where \\(c > 0\\) is a positive constant incorporating learning rate) gives:
\\[\sum_{k=1}^n \frac{d a_k(t)}{dt} \mathbf{v}_k = c \mathbf{C} \left( \sum_{k=1}^n a_k(t) \mathbf{v}_k \right)\\]

Distributing matrix \\(\mathbf{C}\\) inside the sum and applying the identity \\(\mathbf{C} \mathbf{v}_k = \lambda_k \mathbf{v}_k\\):
\\[\sum_{k=1}^n \frac{d a_k(t)}{dt} \mathbf{v}_k = c \sum_{k=1}^n a_k(t) \lambda_k \mathbf{v}_k\\]

Since the eigenvectors \\(\mathbf{v}_k\\) are linearly independent basis vectors, we can equate coefficients along each individual direction \\(\mathbf{v}_k\\):
\\[\frac{d a_k(t)}{dt} = c \lambda_k a_k(t)\\]

**Step 5: Solving the Calculus Differential Equation**

The isolated coordinate equation \\(\frac{d a_k(t)}{dt} = c \lambda_k a_k(t)\\) is a first-order linear ordinary differential equation. We solve it via **separation of variables**:

1. **Separate variables**:
   \\[\frac{1}{a_k(t)} \, d a_k(t) = c \lambda_k \, dt\\]

2. **Integrate both sides**:
   \\[\int \frac{1}{a_k(t)} \, d a_k(t) = \int c \lambda_k \, dt \implies \ln|a_k(t)| = c \lambda_k t + K\\]

3. **Exponentiate both sides**:
   \\[a_k(t) = e^{c \lambda_k t + K} = e^K \cdot e^{c \lambda_k t}\\]

4. **Apply initial condition \\(a_k(0)\\) at \\(t = 0\\)**:
   \\[a_k(t) = a_k(0) e^{c \lambda_k t}\\]

**Step 6: The Exponential "Drowning Out" Effect (1st Principal Component)**

To observe which direction dominates over time, examine the ratio between the coordinate \\(a_1(t)\\) along the largest eigenvalue \\(\lambda_1\\) and any coordinate \\(a_k(t)\\) along a smaller eigenvalue \\(\lambda_k\\) (where \\(\lambda_1 > \lambda_k\\)):
\\[\frac{a_1(t)}{a_k(t)} = \frac{a_1(0) e^{c \lambda_1 t}}{a_k(0) e^{c \lambda_k t}} = \frac{a_1(0)}{a_k(0)} e^{c (\lambda_1 - \lambda_k) t}\\]

Because \\(\lambda_1 > \lambda_k\\), the term \\((\lambda_1 - \lambda_k)\\) is strictly positive. As \\(t \to \infty\\):
\\[\lim_{t \to \infty} e^{c (\lambda_1 - \lambda_k) t} = \infty \implies \frac{a_1(t)}{a_k(t)} \to \infty\\]

The exponential growth along \\(\lambda_1\\) outpaces all other components, **drowning out** the secondary directions. Consequently, assuming that the initial weight vector has a non-zero component along \\(\mathbf{v}_1\\), the **direction** of the Hebbian weight vector becomes increasingly dominated by \\(\mathbf{v}_1\\).

Because \\(\mathbf{v}_1\\) is the eigenvector associated with the largest eigenvalue \\(\lambda_1\\), it corresponds to the direction of maximum variance in the input data. Therefore, \\(\mathbf{v}_1\\) is the **1st Principal Component**.

However, although the direction of the weight vector approaches the 1st Principal Component, its magnitude continues to grow without bound. Therefore, classical Hebbian learning can identify the principal direction, but it does not produce stable weights. A normalization or weight-decay mechanism is required to prevent unlimited weight growth.


**Step 7: Stabilizing Norm Growth via Oja’s Rule**

To prevent unbounded weight explosion while preserving alignment with the 1st Principal Component, Erkki Oja formulated a rule that maximizes variance \\(J(\mathbf{w}) = \mathbf{w}^T \mathbf{C} \mathbf{w}\\) subject to a unit length constraint \\(\mathbf{w}^T \mathbf{w} = 1\\).

Oja's discrete weight update includes a subtractive weight decay term \\(-y^2 w_i\\):
\\[\Delta w_i = \alpha \left( x_i y - y^2 w_i \right)\\]

Taking the continuous limit across input ensemble expectations yields the continuous matrix differential equation:
\\[\frac{d}{dt} \mathbf{w}(t) = \mathbf{C} \mathbf{w}(t) - \left( \mathbf{w}(t)^T \mathbf{C} \mathbf{w}(t) \right) \mathbf{w}(t)\\]

Decomposing \\(\mathbf{w}(t) = \sum_k a_k(t) \mathbf{v}_k\\) into eigenvector coordinates isolates the modified rate of change for each coordinate \\(a_k(t)\\):
\\[\frac{d a_k(t)}{dt} = \lambda_k a_k(t) - \left( \sum_{m=1}^n \lambda_m a_m(t)^2 \right) a_k(t)\\]

1. Equilibrium of the 1st Principal Component (\\(a_1\\))
As \\(a_1(t)\\) drowns out secondary components (\\(a_m(t) \approx 0\\) for \\(m \ge 2\\)), the feedback sum simplifies to \\(\sum_m \lambda_m a_m^2 \approx \lambda_1 a_1^2\\). Setting \\(\frac{d a_1(t)}{dt} = 0\\) at steady state:
\\[\lambda_1 a_1 - \lambda_1 a_1^3 = 0 \implies \lambda_1 a_1 (1 - a_1^2) = 0\\]

For non-zero weights and positive variance (\\(\lambda_1 > 0\\)), the steady-state coordinate settles at:
\\[a_1 = \pm 1\\]

2. Suppression of Secondary Components (\\(a_k\\) for \\(k \ge 2\\))
Once \\(a_1^2 = 1\\), the feedback sum equals \\(\lambda_1\\). Substituting this into the differential equation for secondary components \\(a_k(t)\\) (\\(k \ge 2\\)) gives:
\\[\frac{d a_k(t)}{dt} = \lambda_k a_k(t) - \lambda_1 a_k(t) = (\lambda_k - \lambda_1) a_k(t)\\]

Since \\(\lambda_1 > \lambda_k\\), the term \\((\lambda_k - \lambda_1)\\) is strictly negative, forcing every secondary component \\(a_k(t)\\) to **decay exponentially to \\(0\\)**.

3. Convergence Result
At stability, the weight vector coordinate representation simplifies to:
\\[\mathbf{w} = 1 \cdot \mathbf{v}_1 + 0 \cdot \mathbf{v}_2 + \dots + 0 \cdot \mathbf{v}_n = \mathbf{v}_1\\]

The negative direction is an equivalent solution because the sign of a principal component is arbitrary. This argument assumes a unique largest eigenvalue and a nonzero initial component in its direction.

Under these assumptions, the continuous, averaged dynamics of Oja's rule approach a **unit-norm** weight vector aligned with the **first principal component**. For discrete stochastic updates, convergence also depends on the learning-rate schedule and sampling assumptions.

</details>

We found that after convergence, the learned weight vector becomes aligned with the first principal component:

$$
\mathbf{w} \approx \mathbf{v}_1
$$

Therefore, for a new centered input $\mathbf{x}$, the output of the learned neuron is

$$
y = \mathbf{w}^T\mathbf{x}
$$

and, since $\mathbf{w} \approx \mathbf{v}_1$,

$$
y \approx \mathbf{v}_1^T\mathbf{x}.
$$

This is exactly the **projection of the input onto the first principal component**.

In other words, the **weight vector learns the principal direction**, while the **neuron output gives the coordinate of the input along that direction**. Therefore, the neuron is not only discovering the first principal component; it is also transforming each high-dimensional input into a **one-dimensional feature** that represents its position along the direction of greatest variation.

For example, imagine that each input contains measurements from $n$ correlated sensors:

$$
\mathbf{x} = [x_1,x_2,\dots,x_n]^T.
$$

Instead of keeping all $n$ sensor measurements, the neuron can represent them using a single value:

$$
y = \mathbf{w}^T\mathbf{x}.
$$

This value preserves the variation of the data along its most important direction. In this way, the original $n$-dimensional input is reduced to a **one-dimensional representation**.

This is the basic idea behind **dimensionality reduction using PCA**.

</div>

<div class="nn-callout nn-example" markdown="1">

**Application: Auto-Associative Memories**

In many applications, we would like a system to store patterns and retrieve them later. There are two fundamentally different ways in which information can be retrieved from memory: address-based retrieval and content-addressable retrieval.

In conventional computer memory, information is stored at a specific numerical address. To retrieve the information, the system must know the correct address. For example, if a piece of information is stored at memory location 10110, the computer retrieves it by explicitly accessing that location. If the address is incorrect, a completely different piece of information may be returned.

An auto-associative memory, on the other hand, does not require an explicit address. Instead, the content of the input itself acts as the cue for retrieval. The system compares the presented input implicitly with the patterns stored in its connections and tries to recover the stored pattern that best matches it. This makes auto-associative memories especially useful for pattern completion and noise removal. A stored pattern does not need to be presented perfectly. Even if part of the pattern is missing or corrupted by noise, the network may still recover the original pattern.

For example, as shown in Figure 4, the network first learns and stores patterns representing different digits, such as 1 and 2. Later, the network may receive an incomplete or noisy version of one of these digits. The initial input does not need to be exactly the same as the stored pattern.

The network then repeatedly updates its internal state. Because the stored patterns correspond to stable states of the network, the noisy input gradually moves toward the stored pattern that it most closely resembles.

<figure>
<img src="{{ '/assets/images/NN/auto-associative-mems.png' | relative_url }}" alt="Auto-associative memory and pattern retrieval" width="700">
<figcaption><strong>Figure 4.</strong> Auto-associative memory and pattern retrieval.</figcaption>
</figure>

The **Hopfield network** is a recurrent artificial neural network designed to function as an **auto-associative memory**. It uses ideas from **Hebbian learning** to store patterns in the strengths of the connections between neurons.

- A Hopfield network consists of simple **binary or bipolar neurons**, typically with states $ x_i \in \{-1,+1\}.$

- The neurons are connected through **symmetric bidirectional weights**, meaning that the connection from neuron $i$ to neuron $j$ has the same strength as the connection from neuron $j$ to neuron $i$ ($w_{ij}=w_{ji}.$) 

- The network also has **no self-connections**, so a neuron does not directly feed its own state back to itself ($w_{ii}=0.$)

- Typically, a Hopfield network is **fully connected**, meaning that every neuron is connected to every other neuron. Therefore, for a network with $K$ neurons, the weight matrix has size $ K \times K.$ However, because $w_{ij}=w_{ji}$ and $w_{ii}=0$, the network does **not** have $K^2$ independent connection weights. The number of unique connections is $\frac{K(K-1)}{2}.$


**Learning Phase**

The first step in using a Hopfield network as an auto-associative memory is to **store the desired patterns in the network weights**.

During learning, each pattern is presented to the network, and the connections between neurons are updated according to a Hebbian learning rule. Neurons that have the same activity reinforce their connection, while neurons with opposite activities weaken their connection.

The following animation illustrates how the weights of a Hopfield network are updated as different patterns are presented to the network.


<div style="text-align: center;">
    <video controls preload="metadata" playsinline style="width: 100%; max-width: 850px; height: auto;">
        <source src="{{ '/assets/videos/NN/Hopfield_learning_example.mp4' | relative_url }}" type="video/mp4">
        Your browser does not support the video tag.
    </video>
    <p><strong>Video 5.</strong> Learning phase of a Hopfield network. As each pattern is presented, the pairwise connections between neurons are updated according to the Hebbian learning rule. By combining the contributions of all training patterns, the final weight matrix stores the patterns as stable states of the network.</p>
</div>

**Retrieval Phase**

After the patterns have been stored in the network weights, the Hopfield network can be used to **retrieve a stored pattern from a noisy or incomplete input**.

During retrieval, the noisy input is used as the initial state of the network. The neurons then repeatedly update their states based on the states of the other neurons and the learned connection weights. Ideally, these updates gradually transform the noisy input into one of the patterns stored during the learning phase.

<div style="text-align: center;">
    <video controls preload="metadata" playsinline style="width: 100%; max-width: 850px; height: auto;">
        <source src="{{ '/assets/videos/NN/Hopfield_retrieval_example.m4v' | relative_url }}" type="video/mp4">
        Your browser does not support the video tag. <a href="{{ '/assets/videos/NN/Hopfield_retrieval_example.m4v' | relative_url }}">Download the retrieval example</a>.
    </video>
    <p><strong>Video 6.</strong> Retrieval phase of a Hopfield network. Starting from a noisy input, the network updates its neuron states to recover a stored pattern.</p>
</div>

But why should these repeated updates move the network toward a stored pattern rather than changing its state forever?

To understand this, it is useful to think about the Hopfield network in terms of an **energy landscape**.

A Hopfield network assigns an **energy** to every possible state of the network. For a network with symmetric weights and no self-connections, the energy of a state $\mathbf{x}$ can be written as

$$
E(\mathbf{x})
=
-\frac{1}{2}
\sum_i
\sum_j
w_{ij}x_i x_j.
$$

Each possible configuration of the neurons corresponds to a point in this energy landscape.

During learning, we would like the stored patterns to become **low-energy stable states**, or local minima of the energy function.

<figure>
<img src="{{ '/assets/images/NN/hopfield-energy-landscape.png' | relative_url }}" alt="Energy landscape of a Hopfield network" width="700">
<figcaption><strong>Figure 5.</strong> Energy landscape of a Hopfield network. Stored patterns correspond to local minima of the energy function, and during retrieval the network state evolves toward one of these stable memories.</figcaption>
</figure>

In the figure above, the two stored patterns $\boldsymbol{\xi}^1$ and $\boldsymbol{\xi}^2$ are represented by two valleys in the energy landscape. These valleys correspond to **memories stored by the network**.

Suppose we initialize the network with a noisy version of $\boldsymbol{\xi}^1$. The initial state will usually not lie exactly at the bottom of the valley. With asynchronous single-neuron sign updates, preserving the current state when the local field is zero, the energy cannot increase and the state moves down the energy landscape:

$$
\tilde{\mathbf{x}}
\rightarrow
\mathbf{x}(1)
\rightarrow
\mathbf{x}(2)
\rightarrow
\cdots
\rightarrow
\boldsymbol{\xi}^1.
$$

Eventually, the network reaches a local minimum where changing a neuron no longer decreases the energy. At this point, the network has reached a **stable state**.

Therefore, we can think of retrieval as allowing the network state to **settle into an accessible energy valley; the final attractor need not be the closest pattern under pixel distance**.

</div>

<form class="nn-callout nn-practice nn-quiz" data-nn-quiz data-answer="1" data-explanation="Oja’s rule adds a stabilizing term to the co-activity update." data-hint="Consider repeatedly presenting an input that produces a positive output.">
<fieldset><legend>Quiz 2: Does plain Hebbian learning guarantee bounded weights?</legend>
<label><input type="radio" name="nn-quiz-2" value="0"> Yes, correlation automatically bounds every weight</label>
<label><input type="radio" name="nn-quiz-2" value="1"> No; normalization or a stabilizing rule may be needed</label>
</fieldset>
<button type="submit">Check answer</button> <button type="reset">Reset</button>
<p role="status" aria-live="polite"></p>
<noscript>Interactive feedback needs JavaScript. Use the explanation below to check your reasoning.</noscript>
<details><summary>Answer and explanation</summary><p>No; normalization or a stabilizing rule may be needed. Oja’s rule adds a stabilizing term to the co-activity update.</p></details>
</form>

Anti-Hebbian Learning
Why is Hebbian learning alone not enough?
In the previous section, we saw how Hebbian learning can help a neuron discover meaningful patterns in its inputs. In particular, using Oja's rule, a single neuron can learn the first principal component of a dataset.

But what happens if we use several neurons instead of just one? Will each neuron automatically learn a different feature of the data?

Imagine a robot using a camera to understand the shape of an object before grasping it. Ideally, some neurons would respond to horizontal edges, others to vertical edges, and others to different visual features. Together, these neurons could provide the robot with a richer representation of the object.

However, if all the neurons learn independently from the same inputs, they may all discover the same dominant pattern. Just as several independently trained Oja neurons may converge to the first principal component, several visual feature detectors may end up responding to the same feature. We would then have multiple neurons providing largely the same information.

This raises an interesting question:
How can we encourage different neurons to learn different features without explicitly telling them what each neuron should learn?

One possible solution is to introduce competition between neurons. Instead of allowing every neuron to respond strongly to the same pattern, we allow neurons to influence each other's activity. When two neurons repeatedly respond to the same input, we would like them to become less likely to respond together in the future.

This is the idea behind using anti-Hebbian learning to reduce redundancy in a neural representation.
How does the rule work?
Recall the fundamental idea behind Hebbian learning: when two neurons are active together, the connection between them is strengthened. Anti-Hebbian learning reverses the sign of this update.

Suppose two output neurons, $i$ and $j$, receive information from the same sensory inputs. In addition to their input connections, the neurons have connections to each other, known as lateral connections. We can use these connections to discourage redundant responses.

Mathematically, a simple anti-Hebbian learning rule for a signed lateral weight from neuron $j$ to neuron $i$ is:
\[
\Delta w_{ij}=-\eta y_i y_j,\qquad i\ne j,
\]
where:
- $y_i$ and $y_j$ are the activity levels of the two output neurons,
- $w_{ij}$ is the signed lateral weight from neuron $j$ to neuron $i$,
- $\eta>0$ is the learning rate, which controls how quickly the connection changes.
What does the negative sign actually do? Suppose both neurons respond strongly to the same input, so that both activities are positive. Their weight update is negative. For an inhibitory connection, this makes the weight more negative and strengthens its inhibitory effect.

The next time a similar input is presented, the activity of one neuron can suppress the response of the other. Over repeated presentations, this interaction can encourage the neurons to develop different feature preferences rather than responding identically to every input.

We can therefore combine two complementary learning mechanisms in the same network:
<figure>
<img src="{{ '/assets/images/NN/anti-hebbian-network.svg' | relative_url }}" alt="Sensory inputs connect to two feature units through Hebbian feedforward connections. Adaptive inhibitory lateral connections join the two output units." width="800" loading="lazy">
<figcaption>Two sets of connections serve different roles: feedforward learning detects input patterns; lateral learning discourages redundant responses between outputs.</figcaption>
</figure>
As illustrated in the figure, Hebbian-type feedforward learning helps neurons discover patterns in the sensory inputs, while anti-Hebbian lateral learning can help prevent different neurons from repeatedly discovering and responding to the same patterns. No target feature needs to be assigned to an individual neuron.

So far, we have considered how the connection changes in response to a single input. However, learning occurs over many input patterns. To understand the long-term effect of anti-Hebbian learning, we can examine the average weight update across these patterns.
\[
\Delta w_{ij}=-\eta\langle y_i y_j\rangle.
\]
For centered outputs, $\langle y_i y_j\rangle$ is their covariance. This provides a connection between anti-Hebbian learning and decorrelation: reducing redundant linear relationships between output activities.

It is important to distinguish the two concepts. Lateral inhibition describes how one neuron suppresses another's activity, whereas anti-Hebbian learning describes how a connection adapts over time. A fixed inhibitory connection is not itself a learning rule.
<div class="nn-callout nn-note" markdown="1">
Reducing redundancy is not the only goal.

If inhibition becomes too strong, the neurons may simply stop responding. Although this would eliminate co-activity, the network would no longer provide a useful representation of its inputs. A successful feature-learning network must balance competition with mechanisms that keep neurons active and weights bounded. We will see an example of this balance in the following experiment.
</div>Try it: learning features from camera patches
<div class="nn-callout nn-example" markdown="1">Can four units discover four different line features?

Let us return to our robot's camera. To keep the problem simple, suppose that the camera observes small synthetic $4\times4$ image patches containing horizontal and vertical bars. There are four possible bar features: two horizontal and two vertical. Each bar appears independently with probability $0.2$, so several bars can be present in the same image.

Our goal is to see whether four neurons can discover these four features without being told which feature each neuron should detect.

We will compare two networks that receive exactly the same images and start with identical weights:
- Network 1: Hebbian-type feedforward learning, without lateral learning.
- Network 2: The same feedforward learning, with anti-Hebbian lateral learning.
Both networks regulate the activity of their neurons. The difference is that the second network also learns inhibitory connections between its output units.

Before starting the experiment, try to predict what will happen. Will the four neurons learn distinct features in both networks, or will some of them learn redundant representations?
<div data-nn-anti-hebbian>
  <div class="nn-ah-comparison" data-ah-comparison>
    <img src="{{ '/assets/images/NN/anti-hebbian-training.svg' | relative_url }}" alt="Computed outcome after 4000 patches: Hebbian-only units learn similar filters, with mean absolute output correlation 1.0000. With anti-Hebbian lateral learning, four distinct bar filters emerge and correlation is approximately 0.0040." width="800" loading="lazy">
  </div>
  <div data-ah-controls hidden>
    <div class="nn-ah-training">
      <div data-ah-input></div>
      <p>Latest patch<br><span data-ah-count>0 / 4,000 patches</span><progress value="0" max="4000" aria-label="Training patches presented"></progress></p>
    </div>
    <button type="button" data-ah-step>Train 100 patches</button>
    <button type="button" data-ah-run>Animate training</button>
    <button type="button" data-ah-reset>Reset experiment</button>
  </div>
  <p role="status" aria-live="polite" data-ah-status>Example outcome after training on 4,000 patches.</p>
  <section class="nn-ah-testing" data-ah-testing hidden>
    <h5>Test the trained networks</h5>
    <p>Select which bars appear in the input image. A response of 1 means the unit is active; 0 means it is inactive. Testing uses the learned weights without changing them.</p>
    <div class="nn-ah-test-layout">
      <figure><div data-ah-test-input></div><figcaption>Selected input patch</figcaption></figure>
      <fieldset disabled>
        <legend>Bars in the input image</legend>
        <label><input type="checkbox" data-ah-bar="0" checked> Horizontal bar 1</label>
        <label><input type="checkbox" data-ah-bar="1" checked> Horizontal bar 2</label>
        <label><input type="checkbox" data-ah-bar="2" checked> Vertical bar 1</label>
        <label><input type="checkbox" data-ah-bar="3" checked> Vertical bar 2</label>
      </fieldset>
    </div>
    <div class="nn-ah-comparison" data-ah-test-comparison hidden></div>
    <p role="status" aria-live="polite" aria-atomic="true" data-ah-test-feedback></p>
    <p class="nn-ah-activity">Feature names under the combined network's units are inferred by presenting each bar alone after training. They are learned preferences, not training labels. Try all four bars together: a low average correlation can coexist with a missed feature on a rare input.</p>
  </section>
  <section class="nn-ah-lateral" data-ah-lateral hidden>
    <h5>Learned lateral weight matrix</h5>
    <p>Watch these weights as training progresses. All start at zero. Negative values represent inhibitory connections; more negative values mean stronger inhibition. The Hebbian-only network's lateral weights remain zero.</p>
    <div data-ah-matrix></div>
    <div class="nn-ah-weight-legend" aria-label="Fixed inhibition color scale from minus 2.5 or below to zero">
      <span>Stronger inhibition<br>−2.5 or below</span><span class="nn-ah-weight-scale" aria-hidden="true"></span><span>No inhibition<br>0</span>
    </div>
    <p class="nn-ah-activity">The same color scale is used throughout training. Colors saturate at −2.5; the numbers retain the computed values. Diagonal zeros indicate no self-connections. Weights can also become less negative when co-activity falls below the model's target.</p>
  </section>
  <noscript>The image shows the computed final result. Enable JavaScript to train the networks step by step.</noscript>
</div>
What should you observe?

Each square visualizes the input weights learned by one neuron. Darker pixels represent larger weights. As training progresses, these weight patterns reveal the visual features that the neurons tend to respond to.

Compare the two networks before and after training. In this experiment, the neurons in the first network develop similar filters, whereas those in the second network gradually specialize in different bar features. Although both networks contain four neurons, the second provides a more diverse representation of the same inputs.

How can we measure this difference? The demonstration displays the mean absolute correlation between different outputs. A value close to one indicates strongly linearly related responses, while a value close to zero indicates little linear correlation. The activity percentages also help us verify that the lower correlation is not simply the result of neurons becoming inactive. Evaluation uses all 16 possible bar combinations, weighted by their probabilities.

This is a small feature-learning model inspired by Földiák's Forming sparse representations by local anti-Hebbian learning (1990). It illustrates a principle relevant to robot perception; identifying objects or selecting grasps would require further processing.
<details class="nn-details" markdown="1">
<summary>How the demonstration learns</summary>
The browser computes every update. Both networks use a bounded, Hebbian-type feedforward rule $\Delta q_{ij}=0.02y_i(x_j-q_{ij})$ and adapt each unit's threshold toward an average activity $p=0.2$.

For the lateral-learning network, the update is $\Delta w_{ij}=-0.05(y_i y_j-p^2)$ for $i\ne j$. Subtracting the target co-activity $p^2$ lets inhibition relax when two units fire together less often than the target. Lateral weights are constrained to be nonpositive, with no self-connections. Thus, this model includes activity regulation and a target co-activity in addition to the simple rule introduced above.

For each patch, continuous sigmoid activities undergo 80 relaxation steps before being thresholded to binary outputs. Both networks use the same fixed random seed and see 4,000 patches. These settings define this teaching experiment; they do not establish convergence for arbitrary data or networks.
</details></div>Robotics connection: hearing a speaker among other sounds
<div class="nn-callout nn-example" markdown="1">So far, we have used visual inputs to illustrate how a network can learn less redundant representations. However, a similar challenge appears when a robot processes auditory information.

Imagine a robot in a crowded room. Two people are speaking at the same time, and the robot needs to understand what one of them is saying. Each microphone receives a mixture of their voices, rather than a separate recording of each speaker.

If the robot simply processes each microphone signal independently, it is still processing mixtures of the original sounds. Instead, we would like to recover separate signals corresponding to the underlying sound sources, without having access to the original isolated recordings.

This problem is known as blind source separation.
<figure>
<img src="{{ '/assets/images/NN/blind-source-separation-robot-audition.png' | relative_url }}" alt="Diagram showing two sound sources, two microphone mixtures, and two estimated recovered signals, illustrating blind source separation." width="900" loading="lazy">
<figcaption><strong>Figure 6.</strong> Illustration of blind source separation in robot audition. Two microphones record mixtures of multiple speakers, and a separation stage estimates the underlying sources for downstream speech processing and robot response.</figcaption>
</figure><div class="nn-flow" role="group" aria-label="Robot hearing pipeline">
<span><strong>1. Microphones:</strong> record overlapping sounds.</span>
<span><strong>2. Source separation:</strong> estimate separate sound signals.</span>
<span><strong>3. Speech processing:</strong> recognize words in a selected signal.</span>
<span><strong>4. Robot response:</strong> use the recognized request.</span>
</div>
How does this connect to anti-Hebbian learning? Just as we wanted our visual feature detectors to avoid redundant responses, here we would like different outputs to capture distinct underlying sound sources.

But how can we separate these mixed signals without knowing the original sound sources?

One approach is **Independent Component Analysis (ICA)**, an unsupervised learning technique that attempts to recover underlying sources by exploiting their statistical independence.

This is where anti-Hebbian learning becomes particularly interesting. While the simple anti-Hebbian rule helps reduce correlations between neuron outputs, nonlinear extensions can go a step further by addressing more complex statistical dependencies. Under appropriate conditions, these learning rules can help different neurons recover different underlying sound sources.


</div><div class="nn-callout nn-practice" markdown="1">
Exercise: update an inhibitory connection

Using the simple rule $\Delta w_{ij}=-\eta y_i y_j$, let $w_{ij}=-0.2$, $\eta=0.1$, $y_i=0.8$, and $y_j=0.5$. Find the weight change and the new weight. Does the inhibition become stronger or weaker? What happens if either activity is zero?
<details class="nn-details" markdown="1">
<summary>Worked solution</summary>
\(\Delta w_{ij}=-0.1(0.8)(0.5)=-0.04,\)
\(w_{ij}^{\mathrm{new}}=-0.2-0.04=-0.24.\)

The signed weight becomes more negative, so inhibition becomes stronger. If either activity is zero, this simple rule makes no update. The demonstration's target-co-activity rule is different: it can relax inhibition when joint activity is below its target.
</details></div><form class="nn-callout nn-practice nn-quiz" data-nn-quiz data-answer="0" data-explanation="For positive co-activity, the simple Hebbian update is positive and the anti-Hebbian update is negative." data-hint="Compare the signs of the two update equations.">
<fieldset><legend>Quiz 3: How do Hebbian and anti-Hebbian updates differ for two positive activities?</legend>
<label><input type="radio" name="nn-quiz-3" value="0"> They have opposite signs</label>
<label><input type="radio" name="nn-quiz-3" value="1"> They require different target labels</label>
<label><input type="radio" name="nn-quiz-3" value="2"> They always produce identical changes</label>
</fieldset>
<button type="submit">Check answer</button> <button type="reset">Reset</button>
<p role="status" aria-live="polite"></p>
<noscript>Interactive feedback needs JavaScript. Use the explanation below to check your reasoning.</noscript>
<details><summary>Answer and explanation</summary><p>They have opposite signs. For positive co-activity, the simple Hebbian update is positive and the anti-Hebbian update is negative.</p></details>
</form><form class="nn-callout nn-practice nn-quiz" data-nn-quiz data-answer="1" data-explanation="Zero correlation means zero covariance when both variances are nonzero, but nonlinear dependence may remain. Independent variables with finite variances are uncorrelated; the converse does not hold in general." data-hint="Two signals can have a nonlinear relationship even when their correlation is zero.">
<fieldset><legend>Check your understanding: does zero output correlation guarantee independent sound sources?</legend>
<label><input type="radio" name="nn-quiz-anti-independence" value="0"> Yes; zero correlation always means independent sources</label>
<label><input type="radio" name="nn-quiz-anti-independence" value="1"> No; nonlinear dependencies may remain</label>
<label><input type="radio" name="nn-quiz-anti-independence" value="2"> Yes; provided the network has inhibitory connections</label>
</fieldset>
<button type="submit">Check answer</button> <button type="reset">Reset</button>
<p role="status" aria-live="polite"></p>
<noscript>Interactive feedback needs JavaScript. Use the explanation below to check your reasoning.</noscript>
<details><summary>Answer and explanation</summary><p>No. For example, if a variable u is uniformly distributed between −1 and 1, then u and u² have zero covariance, but u² is completely determined by u. Decorrelation is weaker than independence.</p></details>
</form>
Together, Hebbian and anti-Hebbian learning illustrate two complementary ideas in unsupervised learning: reinforcing meaningful associations and reducing redundancy between learned features. Both allow a network to discover structure in its inputs without being provided with target outputs. But what if we already know what the robot should do for a given input? In the next section, we will see how supervised learning uses this additional information to train a neural network.

## Supervised Learning
### The Learning Cycle

So far, we have seen that a neural network can discover patterns in data on its own. However, many robotics applications require the network to perform a specific task. For example, we may want a robot to recognize objects, estimate the position of its arm, or determine how its gripper should move to grasp an object.

This is where supervised learning comes in.

Recall that a neural network is essentially a mathematical function with many adjustable parameters—its weights and biases. These parameters determine how the network transforms an input into an output. By changing them, we change the network's behavior.

The goal of supervised learning is to automatically adjust these parameters so that, for a given input, the network produces the desired output. To achieve this, we train the network using a dataset containing input-output pairs, where each input is accompanied by the correct answer, called the target or label.

Rather than explaining the learning process abstractly, we will use a simple robotics example throughout this section and follow one complete training iteration.

Imagine a robot arm has already detected the position of an object using a camera. The robot's task is to move its gripper toward the object.

To determine the required movement, the robot uses a neural network. The network receives the position of the object relative to the current gripper position and predicts how the gripper should move in the horizontal and vertical directions.

The overall processing pipeline is therefore:

`Object position → Neural Network → Predicted gripper movement`

For simplicity, we consider a robot operating in a two-dimensional plane.

The input to the neural network consists of two values:

$$
x_1 = \text{horizontal position error}
$$

$$
x_2 = \text{vertical position error}
$$

These values describe how far the object is from the current gripper position along the horizontal and vertical directions.

The network produces two outputs:

$$
\hat{y}_1 = \text{predicted horizontal gripper movement }(\Delta x)
$$

$$
\hat{y}_2 = \text{predicted vertical gripper movement }(\Delta y)
$$

Together, these outputs represent the movement that the network predicts will move the gripper toward the object.

During training, we also know the correct movement that the robot should make. We denote this desired movement by

$$
\mathbf{y}
=
\begin{bmatrix}
y_1\\
y_2
\end{bmatrix},
$$

where

$$
y_1 = \text{desired horizontal gripper movement}
$$

$$
y_2 = \text{desired vertical gripper movement}.
$$

The network's prediction can therefore be written as

$$
\hat{\mathbf{y}}
=
\begin{bmatrix}
\hat{y}_1\\
\hat{y}_2
\end{bmatrix}.
$$

Our objective is to adjust the network's weights and biases so that the predicted movement $\hat{\mathbf{y}}$ becomes as close as possible to the desired movement $\mathbf{y}$.

To keep the example simple, we will use a neural network with **two input neurons**, **three hidden neurons**, and **two output neurons**, as shown below.

<figure style="text-align: center;">
<img src="{{ site.baseurl }}/assets/images/NN/backpropagation.png" alt="Example neural network used to illustrate backpropagation" width="600">
<figcaption><strong>Figure 6.</strong> Neural network used for example.</figcaption>
</figure>


Now that we have defined the problem, the next question is:

> **How does the neural network learn to produce the correct output?**

Like every supervised learning algorithm, the network follows the same learning cycle:

1. Make a prediction using a forward pass.
2. Measure the prediction error using a loss function.
3. Compute how each weight contributed to the error using backpropagation.
4. Update the weights using gradient descent.
5. Repeat until the predictions become sufficiently accurate.

In the following sections, we will go through each of these steps one by one.

#### Step 1: Making a Prediction (Forward Pass)

The first step in the learning cycle is to make a prediction. This process is called the **forward pass** because information flows from the input layer to the output layer.

Starting with the object's position $(x_1, x_2)$, the network gradually transforms the inputs into a prediction by passing information through each layer. At every neuron, three operations are performed:

1. Compute a weighted sum of the inputs.
2. Apply an activation function.
3. Pass the result to the next layer.

This process continues until the network reaches the output layer and produces its final prediction.

Recall from the previous section that the weighted sum of a neuron is

$$
z=\sum_i w_i x_i+b.
$$

This value, often called the neuron's pre-activation, is simply a weighted combination of its inputs. On its own, however, it is only a linear function of the inputs.

To produce the neuron's final output, we apply an activation function

$$
y=f(z).
$$

The activation function introduces non-linearity into the network. This is one of the most important ideas in neural networks. Without activation functions, every neuron would perform only a linear transformation. Even if we stacked multiple layers together, the entire network would still be equivalent to a single linear transformation.

As a result, the network would only be able to learn simple linear relationships and would fail on many complex problems.

For example, imagine trying to classify the two datasets below.

In the previous section, we introduced the step function, which closely resembles the behavior of a biological neuron. However, modern neural networks rarely use it during training. The reason is that the learning algorithm requires differentiable activation functions. At this point, you do not need to worry about the details, we will return to this idea when we study **backpropagation**, where the importance of differentiability will become clear.

Instead, modern neural networks typically use smooth and differentiable activation functions such as **Sigmoid**, **Tanh**, or **ReLU**, which allow gradients to flow through the network during training. 

> **Further reading:**  For a comparison of these functions and their properties, read this article:
>
> https://www.geeksforgeeks.org/machine-learning/activation-functions-neural-networks/

#### Step 2: Measuring the Prediction Error

In the previous step, our robot used the neural network to predict how the gripper should move. However, making a prediction is only half of the learning process. The network must also determine **how good that prediction is**.

Suppose the robot predicts a movement that is slightly different from the desired one. How can the network tell whether its prediction is good or bad? More importantly, how can it compare two different predictions and decide which one is better?

This is the role of the **loss function**.

A loss function is a mathematical function that compares the network's prediction with the desired output (the target) and returns a single numerical value representing the prediction error.

You can think of the loss function as the network's objective during training. It provides numerical feedback on how well the network is performing, and the goal of the learning algorithm is to adjust the network's weights and biases so that this loss becomes as small as possible.

Different loss functions measure prediction errors in different ways, meaning they can influence how the network learns. As a result, the choice of loss function can have a significant impact on the model's final performance. Different machine learning tasks also require different loss functions. For example, **Mean Squared Error (MSE)** is commonly used for regression problems, while **cross-entropy loss** is typically used for classification tasks.

> **Further reading:** You can find an overview of many commonly used loss functions here:
>
> https://www.geeksforgeeks.org/deep-learning/loss-functions-in-deep-learning/


More generally, the loss function allows us to define what we want the network to achieve. It is not limited to measuring prediction accuracy alone. We can combine multiple objectives into a single loss function, allowing the network to optimize several goals simultaneously. For example, in addition to minimizing the prediction error, we may include a term that penalizes large weight values. This encourages the network to learn simpler models, helping to reduce overfitting and improving its ability to generalize to unseen data.

There are many loss functions designed for different machine learning tasks and objectives. In this chapter, however, we will focus on one of the simplest and most widely used loss functions, **Mean Squared Error (MSE)**, because it clearly illustrates the fundamental ideas behind supervised learning.

For a network with $n$ output neurons, the MSE is defined as

$$
\mathcal{L}
=
\frac{1}{n}
\sum_{i=1}^{n}
(\hat{y}_i-y_i)^2.
$$

In our robotics example, the network predicts two outputs—the horizontal and vertical movement of the gripper. Therefore, the loss becomes

$$
\mathcal{L}
=
\frac{1}{2}
\left(
(\hat{y}_1-y_1)^2
+
(\hat{y}_2-y_2)^2
\right).
$$

The squared term has two important advantages. First, it ensures that the loss is always non-negative, so positive and negative errors cannot cancel each other out. Second, it penalizes large prediction errors more heavily than small ones, encouraging the network to produce more accurate predictions.

Our objective during training is therefore to find the values of the weights and biases that minimize the loss. In other words, we want to adjust the network's parameters so that the predicted gripper movement becomes as close as possible to the desired movement.


#### Step 3: Improving the Prediction (Gradient Descent)

At this point, the network knows how wrong its prediction is. However, knowing that the prediction is incorrect is not enough, we also need a way to improve it.

Our objective is now clear: we want to **minimize** the loss. In other words, we want to find the values of the network's weights and biases that produce the most accurate predictions.

From calculus, we know that the minimum (or, more generally, an extremum) of a differentiable function occurs at a point where its derivative is zero. If we could directly solve

$$
\frac{\partial \mathcal{L}}{\partial w}=0
$$

for every weight in the network, we would obtain a candidate for the minimum.

Unfortunately, this is not practical. A modern neural network may contain millions or even billions of parameters, making the loss function an extremely complex, high-dimensional surface. Solving such a system of equations directly is computationally infeasible.

Instead of trying to jump directly to the minimum, we use an iterative optimization algorithm called gradient descent.

To understand the idea, imagine you are standing somewhere on a mountain in thick fog. Your goal is to reach the bottom of the valley, but you cannot see the entire landscape. The only information available is the slope of the ground beneath your feet. If the ground slopes upward in one direction, you know that walking in the opposite direction will take you downhill. By repeatedly taking small downhill steps, you gradually approach the bottom of the valley.

Training a neural network follows exactly the same principle. Instead of moving through a physical landscape, we move through the loss landscape, where every point represents a different set of weights and biases, and the height of the landscape corresponds to the value of the loss.

The quantity that tells us the slope of this landscape is called the gradient. For a single weight $w$, the gradient is

$$
\frac{\partial \mathcal{L}}{\partial w},
$$

which measures how much the loss changes when the weight changes by a very small amount.

- If the gradient is **positive**, increasing the weight increases the loss. Therefore, we should decrease the weight.
- If the gradient is **negative**, increasing the weight decreases the loss. Therefore, we should increase the weight.
- If the gradient is **close to zero**, changing the weight has very little effect on the loss, suggesting that we are close to a minimum.

Since the gradient always points in the direction of the steepest increase, we minimize the loss by moving in the opposite direction, known as the negative gradient.

This leads to the gradient descent update rule:

$$
w \leftarrow w - \eta \frac{\partial \mathcal{L}}{\partial w},
$$

where

- $w$ is the weight being updated,
- $\eta$ is the learning rate, a small positive constant that controls the size of each update step,
- $\frac{\partial \mathcal{L}}{\partial w}$ is the gradient of the loss with respect to the weight.

The learning rate, denoted by $\eta$, is a **hyperparameter**, meaning that its value is chosen by the user before training begins rather than being learned by the network itself. It determines the size of each update step and, consequently, how quickly the network learns.

If the learning rate is too small, the network learns very slowly, and training may require many iterations before converging. On the other hand, if the learning rate is too large, the updates may overshoot the minimum, causing the loss to oscillate or even diverge instead of converging.

The effect of different learning rates is illustrated in the figure below.
<figure style="text-align: center;">
<img src="{{ site.baseurl }}/assets/images/NN/learning_rate.png" alt="Effect of different learning rates on training" width="400">
<figcaption><strong>Figure 7.</strong> Effect of the learning rate on the convergence of gradient descent. A learning rate that is too small leads to slow learning, while one that is too large may cause the optimization to oscillate or diverge. An appropriate learning rate enables fast and stable convergence.</figcaption>
</figure>


#### Step 4: Computing the Gradients (Backpropagation)

Gradient descent tells us how to update the network's parameters:

$$
w \leftarrow w-\eta\frac{\partial \mathcal{L}}{\partial w}.
$$

However, this update rule assumes that we already know the gradient

$$
\frac{\partial \mathcal{L}}{\partial w}.
$$

This immediately raises an important question:

> **How do we compute the gradient of the loss with respect to every weight in a neural network that may contain millions of parameters?**

Computing each gradient independently from the beginning would require repeating many of the same calculations and would therefore be extremely inefficient. Neural networks instead use an algorithm called **backpropagation**, which applies the chain rule systematically and reuses intermediate computations to calculate all the gradients efficiently.

Let us return to the neural network introduced earlier:

<figure style="text-align: center;">
<img src="{{ site.baseurl }}/assets/images/NN/backpropagation.png" alt="Example neural network used to illustrate backpropagation" width="600">
<figcaption><strong>Figure 8.</strong> Neural network used throughout the backpropagation example.</figcaption>
</figure>

To understand the main idea, consider what happens when one weight in the first layer changes slightly.

Suppose the weight changes by a small amount. This change affects the weighted sum computed by the hidden neuron connected to that weight. The hidden neuron's activation then changes, which influences the output neurons. Consequently, the predicted horizontal and vertical gripper movements may change. Because the prediction changes, the loss may also change.

We can summarize this sequence as

$$
\text{weight}
\rightarrow
\text{hidden pre-activation}
\rightarrow
\text{hidden activation}
\rightarrow
\text{network outputs}
\rightarrow
\text{loss}.
$$

Therefore, a weight does not affect the loss in isolation. Its influence passes through a chain of intermediate computations. To determine the effect of the weight on the final loss, we must account for every step along this chain.

This is precisely what the **chain rule** allows us to do.

<details class="nn-details" markdown="1">
<summary>Worked derivation: follow one weight through the network</summary>

Suppose we want to compute the gradient of the loss with respect to the first-layer weight

$$
w_{12}^{(1)}.
$$

We use the convention that $w_{ij}^{(1)}$ represents the weight connecting input $x_i$ to hidden neuron $h_j$. Therefore, $w_{12}^{(1)}$ connects input $x_1$ to the second hidden neuron.

Let the pre-activation of the second hidden neuron be

$$
z_2^{(1)}
=
w_{12}^{(1)}x_1
+
w_{22}^{(1)}x_2
+
b_2^{(1)},
$$

and let its activation be

$$
h_2=f\left(z_2^{(1)}\right).
$$

The weight $w_{12}^{(1)}$ first affects $z_2^{(1)}$, which in turn changes the activation $h_2$. The activation $h_2$ then contributes to both output neurons, which predict the horizontal and vertical movements of the gripper.

$$
\hat{y}_1
= \text{predicted horizontal movement,}
$$

$$
\hat{y}_2
= \text{predicted vertical movement.}
$$

The relevant paths through the network are therefore

$$
w_{12}^{(1)}
\rightarrow
z_2^{(1)}
\rightarrow
h_2
\rightarrow
\hat{y}_1
\rightarrow
\mathcal{L},
$$

and

$$
w_{12}^{(1)}
\rightarrow
z_2^{(1)}
\rightarrow
h_2
\rightarrow
\hat{y}_2
\rightarrow
\mathcal{L}.
$$

Because the hidden neuron affects both outputs, the total effect of $w_{12}^{(1)}$ on the loss is the sum of its effects through these two paths:

$$
\frac{\partial \mathcal{L}}{\partial w_{12}^{(1)}}=
\left(
\frac{\partial \mathcal{L}}{\partial \hat{y}_1}
\frac{\partial \hat{y}_1}{\partial h_2}
+
\frac{\partial \mathcal{L}}{\partial \hat{y}_2}
\frac{\partial \hat{y}_2}{\partial h_2}
\right) \cdot \frac{\partial h_2}{\partial z_2^{(1)}} \cdot \frac{\partial z_2^{(1)}}{\partial w_{12}^{(1)}}
$$

Although this expression may look complicated at first, each factor answers a simple question:

- $\frac{\partial \hat{y}_1}{\partial h_2}$: How does the predicted horizontal movement change when the activation of the second hidden neuron changes?
- $\frac{\partial \hat{y}_2}{\partial h_2}$: How does the predicted vertical movement change when the activation of the second hidden neuron changes?
- $\frac{\partial h_2}{\partial z_2^{(1)}}$: How does the activation of the second hidden neuron change when its pre-activation changes?
- $\frac{\partial z_2^{(1)}}{\partial w_{12}^{(1)}}$: How does the second hidden neuron's pre-activation change when the selected weight changes?

Backpropagation evaluates these derivatives from the output of the network toward its input. It first determines how the loss depends on the predictions, then how the predictions depend on the hidden activations, and finally how the hidden activations depend on the weights.

This backward order allows intermediate derivatives to be reused. As a result, backpropagation can efficiently compute the gradients of the loss with respect to every weight and bias in the network.

</details>

<form class="nn-callout nn-practice nn-quiz" data-nn-quiz data-answer="1" data-explanation="The optimizer then uses those gradients to change the parameters." data-hint="Separate computing a derivative from applying an update.">
<fieldset><legend>Quiz 4: What does backpropagation compute?</legend>
<label><input type="radio" name="nn-quiz-4" value="0"> The target labels</label>
<label><input type="radio" name="nn-quiz-4" value="1"> Gradients of the loss with respect to parameters</label>
<label><input type="radio" name="nn-quiz-4" value="2"> The train/test split</label>
</fieldset>
<button type="submit">Check answer</button> <button type="reset">Reset</button>
<p role="status" aria-live="polite"></p>
<noscript>Interactive feedback needs JavaScript. Use the explanation below to check your reasoning.</noscript>
<details><summary>Answer and explanation</summary><p>Gradients of the loss with respect to parameters. The optimizer then uses those gradients to change the parameters.</p></details>
</form>

### Sequential Models

So far, we have focused on **feedforward neural networks**, in which information flows in one direction, from the input layer to the output layer. Each input is processed independently, and once the network produces an output, the computation ends. The network does not retain information about previously processed inputs.

This approach works well when the inputs are independent. For example, when classifying an object in an image, the prediction can often be made using the current image alone. Previous observations are not required.

However, many robotics tasks are inherently **sequential**. Consider a mobile robot navigating through a dynamic environment shared with pedestrians and other robots. To reach its destination safely, the robot must perceive nearby agents, estimate how they are moving, predict where they may move next, and use this information to plan a collision-free trajectory.

A single camera image provides only a snapshot of the environment. Although visual cues may provide limited information about motion, reliably estimating a person’s velocity and direction generally requires multiple observations over time. By comparing consecutive images, the robot can determine how the person’s position is changing.

By processing a **sequence of images**, the robot can: estimate the velocity and direction of nearby agents, predict their possible future trajectories, and continuously adjust its own motion to avoid collisions.

Reasoning over time is important in many other robotics applications as well. A manipulation robot must remember the progress of an action, a legged robot must coordinate its movements across a locomotion cycle, and a collaborative robot must interpret how a human’s actions evolve over time.

These tasks require models that can use information from previous observations while processing the current one. Such models are called **sequential models**. In the following sections, we introduce several important architectures for processing sequential data, including **Recurrent Neural Networks (RNNs)**, **Echo State Networks (ESNs)**, and **Long Short-Term Memory (LSTM)** networks.

#### Recurrent Neural Networks (RNNs)

A **Recurrent Neural Network (RNN)** is one of the fundamental neural network architectures for processing sequential data. Unlike a feedforward neural network, which processes each input independently, an RNN maintains an internal **memory**, which we refer to as the **context**. This context allows information from previous inputs to influence the network's current prediction.

Figure 9 compares a feedforward neural network with an RNN. As shown in Figure 9b, an RNN extends the architecture of a feedforward neural network by introducing **recurrent connections** (shown in magenta). These recurrent connections carry the context from one time step to the next, enabling the network to remember previously processed information.

<figure style="text-align: center;">
  <img src="{{ site.baseurl }}/assets/images/NN/rnn_vs_feedforward.png"
       alt="Comparison between a feedforward neural network and a recurrent neural network"
       width="900">
  <figcaption><strong>Figure 9.</strong> Comparison of a feedforward neural network (left) and a recurrent neural network (right).</figcaption>
</figure>

Although Figure 9 illustrates the recurrent connections, it does not show how the network processes an entire sequence. A more intuitive way to understand an RNN is to unroll it through time, as shown in Figure 10.

<figure style="text-align: center;">
  <img src="{{ site.baseurl }}/assets/images/NN/rnn_unrolled.png"
       alt="Unrolled recurrent neural network"
       width="900">
  <figcaption><strong>Figure 10.</strong> An unrolled view of an RNN.</figcaption>
</figure>

At each time step, the same network receives the current input together with the context propagated from the previous time step and produces an output. It then updates the context using the newly processed information and forwards it to the next time step.

A natural question is: **where should the context come from, and where should it be fed back into the network?** Two of the earliest and most influential recurrent neural network architectures proposed different answers to this question: the **Elman network** and the **Jordan network**.

As shown in **Figure 11**, the key difference between these two architectures lies in the source of the context.

<figure style="text-align: center;">
  <img src="{{ site.baseurl }}/assets/images/NN/elman_vs_jordan.png"
       alt="Comparison between Elman and Jordan recurrent neural network architectures"
       width="900">
  <figcaption><strong>Figure 11.</strong> Comparison of the Elman and Jordan recurrent neural network architectures.</figcaption>
</figure>

In the **Elman network** (Figure 11a), the context is obtained from the **hidden layer**. After each time step, the hidden-layer activations are copied into the context units and passed to the next time step, where they are combined with the new input. Intuitively, the network remembers part of **what it was internally representing** at the previous step.

In the **Jordan network** (Figure 11b), the context is instead obtained from the **output layer**. The output produced at one time step is stored in the context units and fed back into the hidden layer at the next time step. Intuitively, the network remembers **what it previously produced**.

At first glance, the two architectures look very similar. However, the difference is subtle and meaningful.

In a Jordan network, the feedback comes from the output, which is usually a more compact and task-specific representation. In other words, the network feeds back its previous prediction or decision.

In an Elman network, the feedback comes from the hidden layer, before the final output is produced. The hidden activations can preserve a richer representation of the current input and its temporal context, including information that may not appear directly in the output.

Although both architectures allow previous information to influence future predictions, the **Elman network** is generally more expressive because the hidden layer can contain more information than the final output. For this reason, many modern recurrent neural networks are conceptually closer to the Elman architecture, where the internal hidden representation is propagated through time and serves as the network's memory.


<div class="nn-callout nn-practice" markdown="1">


**Exercise 3: Make a recurrent network oscillate**

Two recurrent units begin at $x_1^0=1$ and $x_2^0=0$. Update them **synchronously**, computing both new states from the old pair:

$$
x_1^{t+1}=f(w_{11}x_1^t+w_{21}x_2^t),\qquad
x_2^{t+1}=f(w_{12}x_1^t+w_{22}x_2^t).
$$

Here the activation is **strictly positive**: $f(z)=1$ if $z>0$ and $f(z)=0$ if $z\leq0$, as specified in this exercise.

<figure>
<img src="{{ '/assets/images/NN/exercise-viii-rnn.png' | relative_url }}" alt="Two recurrent units with mutual connections and a self-connection at each unit" width="650">
<figcaption><strong>Figure 12.</strong> Two-unit recurrent network from Exercise VIII, page 6.</figcaption>
</figure>

Choose weights that make the state alternate between $(1,0)$ and $(0,1)$. Write the first four updates, then check what changes if you update $x_1$ first and immediately use its new value to update $x_2$.

<details class="nn-details" markdown="1">
<summary>Show worked solution</summary>

Use negative self-connections and positive cross-connections:

$$
w_{11}=w_{22}=-1,\qquad w_{12}=w_{21}=1.
$$

| Time $t$ | $x_1^t$ | $x_2^t$ |
|--:|--:|--:|
| 0 | 1 | 0 |
| 1 | 0 | 1 |
| 2 | 1 | 0 |
| 3 | 0 | 1 |
| 4 | 1 | 0 |

For example, at $(1,0)$ the two next-state scores are $-1$ and $+1$, so the next state is $(0,1)$. The reverse happens at $(0,1)$.

With an asynchronous $x_1$-then-$x_2$ update, the first update makes $x_1=0$; using that new value makes $x_2=f(0)=0$. The state becomes $(0,0)$ and stays there. Thus the update schedule changes the dynamics.

</details>

</div>

<div class="nn-callout nn-example" markdown="1">

**A Robotics Example: Learning Multiple Manipulation Behaviors**

A good example of how recurrent neural networks can be used in robotics is presented in the paper *Dynamic and Interactive Generation of Object Handling Behaviors by a Small Humanoid Robot Using a Dynamic Neural Network Model* by Ito *et al.* (2006). The authors investigated whether a robot could learn multiple manipulation skills using a **single recurrent neural network** instead of designing a separate controller for each task. 

The objective was not only for the robot to execute different manipulation behaviors, but also to **automatically select and switch between them** as the environment changed. Figure 13 illustrates two of the learned tasks. In the first task, the robot repeatedly rolls a ball between its two hands. In the second task, it grasps the ball, lifts it from the table, and then releases it. 

<figure style="text-align: center;">
  <img src="{{ site.baseurl }}/assets/images/NN/rnnpb_ball_behaviors.png"
       alt="Humanoid robot learning two different ball manipulation behaviors"
       width="900">
  <figcaption><strong>Figure 13.</strong> Two manipulation behaviors learned by the humanoid robot: (a) rolling a ball and (b) lifting a ball. Adapted from Ito <em>et al.</em> (2006).</figcaption>
</figure>

To solve this problem, the authors used a **Recurrent Neural Network with Parametric Bias (RNNPB)**. This architecture extends the **Jordan recurrent neural network** introduced in the previous section by adding a small set of additional neurons called **Parametric Bias (PB) units**. The recurrent feedback mechanism remains the same: the network's outputs are copied into the context units and fed back to the hidden layer at the next time step. The only structural difference is the addition of the PB units, which allow the network to represent different learned behavior patterns.

Figure 14a shows the original RNNPB architecture presented in the paper during the learning phase. At first glance, the original diagram may appear complicated because many of the connections are omitted for clarity and several groups of neurons are shown simultaneously. Figure 14b presents the same architecture using the color convention introduced in the previous figures, making it easier to identify each component and understand how information flows through the network.

<figure style="text-align: center;">
  <img src="{{ site.baseurl }}/assets/images/NN/rnnpb_original_and_colored.png"
       alt="Original and colored representations of the RNNPB architecture"
       width="1000">
  <figcaption><strong>Figure 14.</strong> The RNNPB architecture during the learning phase: (a) the original architecture presented by Ito <em>et al.</em> (2006), and (b) a simplified colored representation. Blue nodes represent sensory and motor inputs, purple nodes represent Parametric Bias units, orange nodes represent hidden units, green nodes represent prediction outputs, and pink nodes represent recurrent context units.</figcaption>
</figure>

After training, the network is used in the **interaction phase**, where the robot generates actions online while interacting with the object. At each time step, the RNNPB receives the robot’s current sensory information, including the observed position of the object and the measured joint angles of its arms. Together with the context carried from the previous time step and the current PB values, these inputs are processed to produce the motor command for the next time step, and a prediction of the next sensory state. You can see the network in Fingure 6.

<figure style="text-align: center;">
  <img src="{{ site.baseurl }}/assets/images/NN/rnnpb_inference.png"
       alt="Information flow through the RNNPB during the interaction phase"
       width="900">
  <figcaption><strong>Figure 15.</strong> Information flow through the RNNPB during inference.</figcaption>
</figure>

The predicted sensory state is then compared with the observation that the robot actually receives. Their difference produces a **prediction error**. This prediction error provides information about whether the behavior currently represented by the PB values is consistent with the ongoing interaction. When the prediction error remains small, the current PB values are appropriate, and the robot continues generating the same behavior. However, when the environment changes, the predicted and observed sensory sequences become different, causing the prediction error to increase.

The network then adjusts the PB values to reduce this error. As the PB values move toward another region of the learned PB space, the motor sequence generated by the network gradually changes. In this way, the robot can recognize that the current interaction is better explained by another learned behavior and smoothly switch to that behavior.

Figure 16 illustrates an interesting experiment performed after the network had been trained. Initially, the robot is executing the **ball-rolling behavior** learned during training. As shown in Figure 16a, the robot repeatedly rolls the ball between its two hands while continuously predicting the next sensory state and generating the corresponding motor commands.

<figure style="text-align: center;">
  <img src="{{ site.baseurl }}/assets/images/NN/rnnpb_behavior_transition.png"
       alt="Transition from rolling to lifting behavior"
       width="1000">
  <figcaption><strong>Figure 16.</strong> Automatic transition between two learned behaviors. (a) The robot rolls the ball between its hands. (b) After the ball is stopped by a human, the robot gradually switches to the learned lifting behavior. Adapted from Ito <em>et al.</em> (2006).</figcaption>
</figure>

During the rolling motion, the sequence of sensory observations matches what the network expects. As a result, the prediction error remains small, and the network continues generating motor commands corresponding to the rolling behavior.

In the middle of the experiment, a human **interrupts the motion** by stopping the ball in front of the robot, as shown in Figure 16b. This changes the sensory observations dramatically. The network's prediction no longer matches the actual sensory input, causing the prediction error to increase.

Rather than replaying the rolling motion, the network updates its **Parametric Bias (PB)** values to reduce the prediction error. As the PB values gradually move toward another learned region of the PB space, the generated motor commands also change. Consequently, the robot smoothly transitions from the **rolling behavior** to the **lifting behavior**, grasps the ball, and lifts it from the table.

One of the most remarkable aspects of this experiment is that the robot was **never explicitly trained on this transition**. During training, the rolling and lifting motions were demonstrated as two independent behaviors. Nevertheless, the recurrent network was able to recognize that the current sensory sequence was no longer consistent with the rolling behavior and automatically generate the lifting behavior instead.

This example demonstrates one of the key advantages of recurrent neural networks in robotics. Because the network continuously combines its **current sensory observations** with its **memory of previous observations**, it can generate actions that adapt smoothly to changes in the environment instead of simply replaying a predefined motion sequence.


</div>

#### Echo State Networks (ESNs)

Echo State Networks (ESNs) are another type of **recurrent neural network**, but they take a very different approach to learning.

In a standard RNN, **every weight is trainable**. During training, the network must be unrolled through time, and gradients are propagated backward across every time step using **Backpropagation Through Time (BPTT)**. As sequences become longer, this process becomes computationally expensive and often suffers from unstable gradients.

Echo State Networks were proposed as a way to avoid this costly training procedure. Instead of training the entire recurrent network, an ESN divides the model into two parts:
- A **large recurrent network**, called the **reservoir**, whose weights are randomly initialized and **never updated**.
- A small **readout layer**, whose job is to convert the reservoir's internal state into the desired output. Only this layer is trained.

<figure class="figure">
  <img src="/assets/images/NN/echo-state-network.png"
       alt="Architecture of an Echo State Network">
  <figcaption><strong>Figure 17.</strong> Architecture of an Echo State Network (ESN).</figcaption>
</figure>

At first glance, this idea seems surprising. If the recurrent network never learns, **how can the model solve complex sequential tasks?**

The key insight is that the reservoir does not need to learn specific behaviors. Instead, its purpose is to **transform the input sequence into a rich, high-dimensional dynamic representation** that preserves information about recent history. The readout layer then learns how to interpret these dynamics to produce the correct output.

One of the most intuitive and famous ways to understand this idea is through the analogy of **throwing stones into a pond**.

Imagine a calm pond with perfectly fixed physical laws. Every time you throw a stone into the water, it creates ripples that gradually spread outward and slowly disappear. The pond itself never changes, its physics remain exactly the same, but its surface continuously reflects the effects of recent events.

Now imagine throwing another stone before the ripples from the first one have completely faded. The new waves interact with the old ones, producing a unique interference pattern. By observing the shape of the water at a particular moment, you could infer information about **when the stones were thrown, how large they were, and in what order they arrived**.

The reservoir behaves in much the same way.

Each new input perturbs the recurrent network, producing an evolving activation pattern. Since previous activations have not completely disappeared, the current reservoir state contains a mixture of both **present and past inputs**. In other words, the reservoir creates an **echo** of recent history—hence the name **Echo State Network**.

The readout layer does not need to reconstruct the entire sequence. It only needs to learn how to interpret the current "ripples" inside the reservoir to generate the desired output. Since the reservoir remains unchanged during learning, training is much faster than in conventional recurrent neural networks.


<div class="nn-callout nn-example" markdown="1">

**A Robotics Example: Predicting Tactile Forces**

A nice example of how Echo State Networks can be applied in robotics is presented in the paper *A Predictive Model for Tactile Force Estimation Using Audio-Tactile Data*.

Imagine a robot holding a bottle that is partially filled with water. As the robot rotates the bottle to move it from one position to another, the water flows inside the container. Although the robot precisely controls its own motion, it cannot directly observe or control the motion of the liquid. The contents may be hidden because the bottle is opaque or because they are occluded by the robot's own gripper. Consequently, the robot cannot rely on vision to estimate how the liquid is moving.

As the water moves, the mass distribution inside the bottle changes, causing the center of mass of the bottle-and-liquid system to shift. This continuously generates varying inertial forces and torques that act on the robot's hand. Unlike a solid object, whose mass distribution remains constant throughout manipulation, a partially filled bottle behaves as a dynamic system. A grasp that is stable at the beginning of the motion may become unstable a moment later as the liquid shifts inside the container. Therefore, the robot must continuously estimate how these internal dynamics affect the contact forces and adjust its grip accordingly. **Video 7** demonstrates this manipulation task, illustrating how the robot adapts its grip as the contents move inside the bottle.

<div style="text-align: center;">
    <video controls preload="metadata" playsinline style="width: 100%; max-width: 850px; height: auto;">
        <source src="/assets/videos/NN/ESN_tactile_water.mp4" type="video/mp4">
        Your browser does not support the video tag.
    </video>
    <p><strong>Video 7.</strong> Real-time robotic manipulation of a partially filled bottle. The robot predicts future tactile forces and adjusts its grip to maintain a stable grasp.</p>
</div>

Now suppose we make the problem even more challenging. Instead of always manipulating a bottle filled with water, the robot is given bottles containing different materials, such as rice, gummies, or a thick slurry. Each material behaves differently. Water flows smoothly, rice moves as individual particles, gummies shift in larger chunks, while slurry moves much more slowly because of its high viscosity. Consequently, even when the robot performs exactly the same motion, the forces acting on the robotic hand evolve very differently depending on the material inside the bottle. **Video 8** demonstrates this challenge. A model trained only on water fails to accurately predict the tactile forces when the bottle is instead filled with rice, resulting in an unstable grasp. 

<div style="text-align: center;">
    <video controls preload="metadata" playsinline style="width: 100%; max-width: 850px; height: auto;">
        <source src="/assets/videos/NN/ESN_tactile_rice_failure.mp4" type="video/mp4">
        Your browser does not support the video tag.
    </video>
    <p><strong>Video 8.</strong> A model trained only on water fails to generalize when manipulating a bottle filled with rice.</p>
</div>

Rather than explicitly modeling the complex physics of every material, the robot can learn these dynamics directly from experience. By observing the recent history of tactile measurements, an Echo State Network learns the relationship between past tactile observations and the forces that will act on the robot in the near future. Because the reservoir naturally preserves information about previous measurements, it captures the temporal behavior of the moving contents while requiring only the output layer to be trained. As a result, the robot can anticipate changes in grasp stability and tighten or adjust its grip before the object becomes unstable or begins to slip.

The experimental setup is shown in Figure 18. A **KUKA iiwa** robot arm equipped with an **Allegro robotic hand** repeatedly rotates bottles containing four different materials: **water, rice, gummies, and a high-viscosity slurry**. The hand is covered with a **Tekscan tactile sensor**, while a microphone is mounted close to the bottle. As the contents move, both touch and sound are recorded simultaneously.

<div style="text-align: center;">
    <img src="/assets/images/NN/ESN_tactile_prediction_pipeline.png" alt="Overview of the tactile and audio prediction framework" width="900">
    <p><strong>Figure 18.</strong> Overview of the tactile force prediction framework.</p>
</div>

Instead of using the raw tactile image directly, the pressure measurements are converted into two meaningful quantities for each region of the hand:
- **Center of Pressure (CoP):** the location where the contact force is concentrated.
- **Total Force:** the magnitude of the force acting on that region.

Together, these values provide a compact description of how the object interacts with the robot throughout the manipulation. **Video 9** visualizes both the predicted and measured Center of Pressure and Total Force during the manipulation task, allowing you to compare the ESN's predictions with the actual tactile measurements.

<div style="text-align: center;">
    <video controls preload="metadata" playsinline style="width: 100%; max-width: 850px; height: auto;">
        <source src="/assets/videos/NN/ESN_tactile_prediction.mp4" type="video/mp4">
        Your browser does not support the video tag.
    </video>
    <p><strong>Video 9.</strong> Comparison between the predicted and measured Center of Pressure (CoP) and Total Force during bottle manipulation.</p>
</div>

Since these measurements evolve continuously over time, they naturally form a time series. The ESN first observes a short sequence of tactile measurements to initialize its reservoir. This initialization phase allows the reservoir to encode the recent history of the interaction. Once initialized, the network predicts the tactile measurements for hundreds of future time steps without receiving any new sensor inputs. This open-loop prediction allows the robot to anticipate future contact forces rather than simply reacting to the current ones. 

Touch is not the only clue available to the robot. As the contents move inside the bottle, they also generate distinctive sounds. Rice produces repeated impacts, water creates splashing noises, and each material leaves its own acoustic signature. These sounds reveal information about the internal motion that may not yet appear in the tactile measurements. **Video 10** demonstrates the acoustic signal recorded during the manipulation of a bottle filled with water, similar to what the robot hears through its onboard microphone.

<div style="text-align: center;">
    <video controls preload="metadata" playsinline style="width: 100%; max-width: 850px; height: auto;">
        <source src="/assets/videos/NN/ESN_tactile_sound.mp4" type="video/mp4">
        Your browser does not support the video tag.
    </video>
    <p><strong>Video 10.</strong> Audio recorded during the manipulation of a bottle filled with water.</p>
</div>

To exploit this additional information, a second ESN is trained using Mel spectrograms extracted from the recorded audio. This network predicts future tactile measurements based solely on sound. Its predictions are then combined with those of the tactile ESN, producing a multimodal prediction that is more accurate than using tactile sensing alone. 

Together, the tactile and audio prediction pipelines shown in **Figure 18** illustrate how Echo State Networks can anticipate future contact forces during robotic manipulation. This example also highlights one of the main strengths of ESNs. Because only the output layer is trained, they provide an efficient way to model complex temporal dynamics while remaining computationally lightweight enough for real-time robotic applications.

For a deeper understanding of the complete framework, **Video 11** explains the proposed method in detail. It presents the experimental procedure, the tactile and audio prediction pipelines, and several analyses of the model's performance.

<div style="text-align: center;">
    <video controls preload="metadata" playsinline style="width: 100%; max-width: 850px; height: auto;">
        <source src="/assets/videos/NN/ESN-tactile_force.mp4" type="video/mp4">
        Your browser does not support the video tag.
    </video>
    <p><strong>Video 11.</strong> Detailed explanation of the audio-tactile force prediction framework.</p>
</div>


</div>

<form class="nn-callout nn-practice nn-quiz" data-nn-quiz data-answer="1" data-explanation="The input and reservoir weights remain fixed while a trained readout maps reservoir states to predictions." data-hint="Distinguish the reservoir dynamics from the output mapping.">
<fieldset><legend>Quiz 5: Which weights are usually learned in a standard ESN?</legend>
<label><input type="radio" name="nn-quiz-5" value="0"> The entire reservoir on every step</label>
<label><input type="radio" name="nn-quiz-5" value="1"> The readout weights</label>
<label><input type="radio" name="nn-quiz-5" value="2"> No weights at all</label>
</fieldset>
<button type="submit">Check answer</button> <button type="reset">Reset</button>
<p role="status" aria-live="polite"></p>
<noscript>Interactive feedback needs JavaScript. Use the explanation below to check your reasoning.</noscript>
<details><summary>Answer and explanation</summary><p>The readout weights. The input and reservoir weights remain fixed while a trained readout maps reservoir states to predictions.</p></details>
</form>

#### Long Short-Term Memory (LSTM)

The simple RNN introduced an important idea: using a context vector to remember previous information. However, in practice, simple RNNs struggle to learn dependencies over long sequences.

Imagine a mobile robot navigating through a building. At the beginning of the corridor, it observes an exit sign pointing left. Several seconds later, after passing many rooms and intersections, it finally reaches the end of the corridor where it must decide whether to turn left or right.

Ideally, the network should remember the information from the exit sign until it reaches the intersection. Unfortunately, a simple RNN often forgets information that occurred many time steps earlier.

The main reason is the vanishing gradient problem. During backpropagation through time, gradients are repeatedly multiplied by the recurrent weights and activation derivatives. As they propagate backwards through many time steps, these gradients often become extremely small, making it difficult for the network to update parameters based on information from the distant past. As a result, the network gradually loses long-term information and mainly relies on recent observations.

To overcome this limitation, Long Short-Term Memory (LSTM) networks were introduced. Rather than using a single context vector as memory, an LSTM introduces a dedicated memory cell together with several gates that control what information should be stored, removed, or used.

The key idea is simple:
> Instead of trying to remember everything, the network learns **what to remember**, **what to forget**, and **when to use the stored information**.

The overall architecture of an LSTM is shown in Figure 19.

<div style="text-align: center;">
    <img src="/assets/images/NN/LSTM_architecture.png" alt="Architecture of a Long Short-Term Memory (LSTM) network" width="900">
    <p><strong>Figure 19.</strong> Architecture of a Long Short-Term Memory (LSTM) network.</p>
</div>

Compared to a simple RNN, an LSTM contains a more sophisticated computational unit.

In addition to the hidden state ($h_t$), each LSTM cell maintains another vector called the **cell state** ($C_t$). The cell state acts as a long-term memory that flows through the sequence with only small modifications at each time step.

At first glance, the architecture in **Figure 19** may look complicated. However, it is actually built from a few simple operations that work together to update the cell state. To better understand how an LSTM works, we will break the architecture into smaller pieces and examine each component one at a time.

Before diving into the details, let's first think about the problem at a high level.

The goal of an LSTM is to decide **what information should be remembered and what information should be forgotten**. But how can a neural network make such decisions?

Suppose we want the network to assign a score to every piece of information indicating how much of it should be kept. Ideally, this score should lie between **0** and **1**:

- **0** means "completely discard this information."
- **1** means "keep it unchanged."
- Values between **0** and **1** mean "keep only part of it."

A natural choice for producing such scores is the **sigmoid activation function**, whose output always lies between 0 and 1.

Once the score has been computed, applying the decision is straightforward. We simply multiply the score by the information itself. If the gate outputs **1**, the information passes through unchanged. If it outputs **0**, the information is completely removed. Intermediate values preserve only a fraction of the information.

This simple idea—using a **sigmoid activation to decide how much information should pass, followed by an element-wise multiplication to apply that decision**—is the fundamental building block of an LSTM.

Now, let's think about the logic behind an LSTM.

At every time step, we have two sources of information:

- The **cell state** from the previous time step, which summarizes everything the network has remembered so far.
- The **current input**, which contains new information that may or may not be important.

Our goal is to combine these two sources into a new cell state that best represents the entire sequence up to the current time step.

But not all old information should be kept, and not all new information should be stored. Instead, the network first decides **how much of the previous memory should be preserved** and **how much of the new information should be added**.

Conceptually, the new cell state is computed as

$$
\text{new memory}
=
\text{kept old memory}
+
\text{selected new information}.
$$

<div style="text-align: center;">
    <img src="/assets/images/NN/LSTM_memory_update.png" alt="Updating the cell state in an LSTM" width="700">
    <p><strong>Figure 20.</strong> The cell state is updated by combining two components: the preserved information from the previous cell state (blue, forget gate) and the selected new information extracted from the current input (orange, input gate). The resulting updated cell state (<em>C<sub>t</sub></em>) is highlighted in red, showing the final memory that is passed to the next time step.</p>
</div>

Mathematically, this idea can be expressed as

$$
C_t =
\text{(how much to keep)} \times C_{t-1}
+
\text{(how much to add)} \times \text{(new information)}.
$$

The first term preserves useful information from the previous memory while discarding information that is no longer relevant. This is the role of the **forget gate**.

For example, suppose a warehouse robot is carrying a package to Shelf A. Halfway through its journey, it receives an update assigning the package to Shelf B instead. The previous destination is no longer useful. The forget gate learns to remove this outdated information from the memory so that future decisions are based only on the new destination.

The second term extracts useful information from the current input and adds it to the memory. This is the role of the **input gate**. For instance, after receiving the new delivery destination (Shelf B), the robot should store this new information in its memory so that it can continue navigating toward the correct location.

So far, we have described the update conceptually. In practice, the "how much to keep" and "how much to add" values are generated by sigmoid gates, while the "new information" is computed from the current input and the previous hidden state using a tanh activation:

$$
f_t=\sigma(W_f[h_{t-1},x_t]+b_f)
$$

$$
i_t=\sigma(W_i[h_{t-1},x_t]+b_i)
$$

$$
\tilde{C}_t=\tanh(W_c[h_{t-1},x_t]+b_c)
$$

Here,

- $f_t$ determines how much of the previous cell state should be preserved.
- $i_t$ determines how much of the candidate memory should be added.
- $\tilde{C}_t$ is called the **candidate memory**. It contains new information extracted from the current input and the previous hidden state.

Substituting these quantities into our conceptual equation gives the LSTM cell-state update rule:

$$
C_t = f_t \odot C_{t-1} + i_t \odot \tilde{C}_t,
$$

where $\odot$ denotes element-wise multiplication.

Up to this point, we have updated the cell state, which serves as the long-term memory of the network. However, not all of this information needs to be exposed at every time step. Some information may be useful to keep internally for future decisions, while only a subset is needed to produce the current output.

This is the role of the **output gate**, illustrated in **Figure 21**.

<div style="text-align: center;">
    <img src="/assets/images/NN/LSTM_output_gate.png" alt="The output gate in an LSTM cell" width="700">
    <p><strong>Figure 21.</strong> The output gate determines which information from the updated cell state is exposed as the hidden state. The cell state continues to the next time step, while the hidden state is passed to the next layer and the next time step.</p>
</div>

Similar to the other gates, the output gate first computes a value between 0 and 1 using a sigmoid activation:

$$
o_t=\sigma(W_o[h_{t-1},x_t]+b_o)
$$

This gate is then applied to the updated cell state to produce the hidden state:

$$
h_t=o_t\odot\tanh(C_t)
$$

Notice that the **cell state** ($C_t$) and the **hidden state** ($h_t$) have different roles. The cell state stores the network's long-term memory and is passed directly to the next time step. The hidden state, on the other hand, contains only the information that the LSTM chooses to reveal at the current time step. It is used to make predictions and is also passed to the next LSTM cell.

One of the main advantages of this design is that the cell state is updated primarily through **additive operations** rather than repeated nonlinear transformations. As a result, gradients can propagate through many time steps much more easily during backpropagation. This significantly reduces the **vanishing gradient problem**, allowing LSTMs to learn long-term dependencies that are difficult for standard RNNs to capture.

By separating **long-term memory** (the cell state) from the **information exposed to the rest of the network** (the hidden state), LSTMs can selectively remember, forget, and reveal information over long sequences. This ability has made LSTMs one of the most successful recurrent neural network architectures for sequential learning tasks, including speech recognition, language modeling, time-series forecasting, and many robotics applications such as robot navigation, motion prediction, and human-robot interaction.

<div class="nn-callout nn-example" markdown="1">

**A Robotics Example: Human-Robot Handover**
One of the most common collaborative tasks in robotics is **object handover**, where a robot passes an object to a human or receives an object from them. Although this appears to be a simple task, successful handovers require the robot to continuously understand the human's intention and adapt its own motion accordingly.

Imagine someone handing you a bottle of water. You do not wait until their hand completely stops before reaching for it. Instead, you continuously observe the motion of their arm, predict where they are moving, and adjust your own hand throughout the interaction. Humans perform this naturally, making the handover smooth and effortless.

A robot should behave in the same way. However, making such predictions is challenging because the robot only observes a **partial motion**. During the first few moments, the human's movement may not clearly reveal the intended handover location. As more observations become available, the robot should continuously refine its prediction rather than committing to a single motion.

In **"Collaborative Human-Robot Motion Generation using LSTM-RNN"** (Humanoids 2018), Zhao *et al.* proposed using an LSTM network to directly generate robot motions from observed human motions. Figure 22 illustrates the proposed architecture. The robot first uses an RGB-D camera to capture a 10-timestep sequence of human arm observations (where each timestep tracks the 3D positions of the palm and elbow). These sequential observations are fed into an LSTM network containing 50 LSTM units, which captures the temporal evolution of the human motion. The output from the LSTM network is then passed through a fully connected layer to predict a corresponding 10-timestep sequence of robot movements (where each timestep defines the 7 joint angles of the robot's arm). Instead of explicitly estimating the human's future trajectory or solving a complex inverse kinematics problem, the network learns to directly map human motions to appropriate robot motions.

<div style="text-align: center;">
    <img src="/assets/images/NN/lstm_handover_architecture.png" alt="LSTM-based human-robot handover architecture" width="900">
    <p><strong>Figure 22.</strong> LSTM-based architecture for human-robot handover.</p>
</div>

This sequence-to-sequence formulation allows the robot to continuously convert human movements into appropriate robot actions. Because the system runs continuously, it rapidly generates short, overlapping predictions of where the robot should move. By averaging these overlapping predictions together, the robot ensures its physical movements are fluid and smooth. As new observations become available, the LSTM updates its predictions, enabling responsive handovers even when the human changes speed or slightly adjusts their movement. Because the LSTM maintains an internal memory of previous observations, it can continuously update its prediction as the human changes direction or speed. As a result, the robot reacts smoothly instead of waiting until the human finishes moving. In the video below, you can see a performance comparison between this proposed method and a traditional baseline approach.

<div style="text-align: center;">
    <iframe class="youtube-trim" data-start="18" data-end="28" data-loop="true" width="735" height="413" src="https://www.youtube.com/embed/HactyuLZWgA?start=18&amp;enablejsapi=1" title="Collaborative human-robot motion generation video" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>

    <p><strong>Video 12.</strong> Collaborative human-robot motion generation video.</p>
</div>

This example illustrates one of the greatest strengths of LSTMs in robotics. Many robotic tasks cannot be solved by looking at a single observation. Instead, the robot must understand how the current observation relates to everything that has happened previously. By maintaining an internal memory of the interaction, the LSTM enables the robot to infer human intentions and generate appropriate actions in real time.


</div>

<form class="nn-callout nn-practice nn-quiz" data-nn-quiz data-answer="0" data-explanation="The gate scales the previous cell state before new candidate information is added." data-hint="Look at the multiplicative factor on the previous cell state.">
<fieldset><legend>Quiz 6: What is the role of the LSTM forget gate?</legend>
<label><input type="radio" name="nn-quiz-6" value="0"> Choose how much previous cell state is retained</label>
<label><input type="radio" name="nn-quiz-6" value="1"> Erase all learned weights after each step</label>
<label><input type="radio" name="nn-quiz-6" value="2"> Generate the target label</label>
</fieldset>
<button type="submit">Check answer</button> <button type="reset">Reset</button>
<p role="status" aria-live="polite"></p>
<noscript>Interactive feedback needs JavaScript. Use the explanation below to check your reasoning.</noscript>
<details><summary>Answer and explanation</summary><p>Choose how much previous cell state is retained. The gate scales the previous cell state before new candidate information is added.</p></details>
</form>

#### Gated Recurrent Unit (GRU)

Although LSTMs significantly improve the ability of recurrent neural networks to learn long-term dependencies, they achieve this using a relatively complex architecture consisting of a cell state and three gating mechanisms. This increased complexity also means more parameters to train and higher computational cost.

The **Gated Recurrent Unit (GRU)**, was designed as a simpler alternative to the LSTM. The main idea is to retain the ability to learn long-term dependencies while reducing the number of parameters and simplifying the computations. In practice, GRUs often achieve performance comparable to LSTMs while training faster, making them attractive for applications where computational efficiency is important, such as real-time robotics and embedded systems. The overall architecture of a GRU is illustrated in **Figure 23**.

<div style="text-align: center;">
    <img src="/assets/images/NN/gru-architecture.png" alt="Architecture of a Gated Recurrent Unit" width="900">
    <p><strong>Figure 23.</strong> Architecture of a Gated Recurrent Unit (GRU).</p>
</div>

Unlike the LSTM, which maintains both a **cell state** ($C_t$) and a **hidden state** ($h_t$), the GRU keeps only a single hidden state, which serves as both the network's working representation and its long-term memory. It also reduces the number of gates from three to two:
- **Reset gate** ($r_t$)
- **Update gate** ($z_t$)

The reset gate is computed as

$$
r_t=\sigma(W_r x_t+U_r h_{t-1}),
$$

where the values of the reset gate determine how much of the previous hidden state should be used when computing new information.

Using the reset gate, the GRU computes a **candidate hidden state**

$$
\tilde h_t=\tanh\left(W_hx_t+U_h(r_t\odot h_{t-1})\right),
$$

which represents a proposal for what the new hidden state should become. Figure 24 illustrates how the reset gate influences the computation of the candidate hidden state.

<div style="text-align: center;">
    <img src="/assets/images/NN/gru-reset-gate.png" alt="Computation of the candidate hidden state in a GRU." width="500">
    <p><strong>Figure 24.</strong> Computation of the candidate hidden state.</p>
</div>

As shown in **Figure 24**, the reset gate is applied to the previous hidden state before the candidate hidden state is computed. In this way, the GRU can control how much information from the previous hidden state contributes to the candidate hidden state.

If the reset gate is close to one, the previous hidden state contributes almost entirely to the candidate computation. Conversely, if the reset gate is close to zero, its contribution is largely suppressed, and the candidate hidden state depends primarily on the current input. This allows the network to ignore previous context when it is no longer relevant.

Compared to an LSTM, this is an important difference. In an LSTM, the candidate cell state is computed as

$$
\tilde{C}_t=\tanh\left(W_c[h_{t-1},x_t]+b_c\right),
$$

where the previous hidden state always contributes to the candidate computation. In contrast, the GRU first uses the reset gate to determine how much of the previous hidden state should be used before computing the candidate hidden state.

The update gate is computed as

$$
z_t=\sigma(W_zx_t+U_zh_{t-1}),
$$

and is used to determine how much of the previous hidden state should be preserved.

The final hidden state is then computed as

$$
h_t=(1-z_t)\odot h_{t-1}+z_t\odot\tilde h_t,
$$

where the previous hidden state and the candidate hidden state are combined according to the value of the update gate. Figure 25 illustrates how the update gate controls the computation of the new hidden state.

<div style="text-align: center;">
    <img src="/assets/images/NN/gru-update-gate.png" alt="Computation of the hidden state in a GRU." width="500">
    <p><strong>Figure 25.</strong> Computation of the new hidden state.</p>
</div>

As shown in **Figure 25**, the update gate determines how much information should be taken from the previous hidden state and how much should come from the candidate hidden state. Unlike the reset gate, which influences how the candidate hidden state is computed, the update gate determines how the final hidden state is formed.

If the update gate is close to zero, most of the previous hidden state is preserved, and only a small amount of the candidate hidden state is incorporated. Conversely, if the update gate is close to one, the candidate hidden state contributes more strongly, allowing the network to update its memory with new information. In this way, the update gate controls how quickly the hidden state adapts to new inputs while retaining useful information from previous time steps.


Therefore, the update gate effectively combines the roles of the forget gate and the input gate in an LSTM, while the reset gate provides an additional mechanism that allows the network to selectively ignore previous context when computing new information.

Although GRUs do not explicitly maintain a separate cell state, the additive update of the hidden state allows information and gradients to propagate across many time steps, alleviating the vanishing gradient problem in much the same way as LSTMs.

Overall, GRUs offer a favorable trade-off between model complexity and performance. They require fewer parameters, are computationally more efficient, and often achieve accuracy comparable to LSTMs, especially on moderately long sequences.

<div class="nn-callout nn-example" markdown="1">

**Robotics Application: Predicting Human Motion for Human–Robot Interaction**

As discussed in the previous LSTM example, one of the fundamental challenges in **human–robot interaction** is enabling robots to anticipate how people will move in the near future. Rather than simply reacting after a person has completed an action, a collaborative robot should be able to predict human motion and adapt its own behavior accordingly. By anticipating future human motion, robots can produce smoother, safer, and more natural interactions. This ability is essential for many applications, including object handovers, collaborative manufacturing, dancing, and social robots interacting naturally with humans.

An interesting example of this idea is presented by Gui *et al.* in **"Teaching Robots to Predict Human Motion"** (IROS 2018). In this work, a **Pepper** robot observes a person's recent movements, predicts how the person will move during the next second, and then demonstrates the predicted motion itself.

Figure 26 shows two examples of this process: a discussion action in the top row and a greeting action in the bottom row. In the first two columns, Pepper observes and mimics the person's motion. In the third column, the robot's vision is blocked, preventing it from observing the person's subsequent movements. From this point onward, Pepper demonstrates the future motion predicted by the model, as shown in the remaining columns.

<div style="text-align: center;">

  <img src="/assets/images/NN/gru_example.png" alt="Demonstration of human motion prediction using the Pepper robot." width="800">

  <p><strong>Figure 26.</strong> Demonstration of human motion prediction using the Pepper robot.</p>

</div>

But how can the robot predict what the person will do next? After processing the camera images and obtaining the person's **3D skeleton** for each frame, this motion information is fed into the neural network. Rather than making a prediction from a single pose, the network receives a **sequence of previously observed poses**. In this work, the model observes approximately **2 seconds of human motion (50 frames)** and predicts the following **1 second of motion (25 frames)**.

If we think about this prediction process logically, we can divide it into two main tasks. First, the network needs to **understand what has happened during the observed motion**. Then, based on this information, it needs to **generate how the motion is likely to continue in the future**. This naturally leads to an **encoder–decoder architecture**.

An encoder–decoder architecture consists of two separate networks with different roles. The **encoder** processes the observed human motion one pose at a time and gradually summarizes the motion history into an internal representation. In other words, it tries to capture useful information about how the person's body has been moving over time. The **decoder** then uses this representation, together with a seed motion, to generate the future motion sequence.

The seed motion provides the decoder with an initial motion from which it can start generating the future sequence. After generating the first prediction, the decoder uses its own output as the input for the next time step. This process continues until the complete future sequence has been generated. Both the encoder and decoder are implemented using **GRUs**. This autoregressive process allows the model to produce a continuous future trajectory rather than a collection of independent poses.

The authors chose **GRUs instead of LSTMs** because GRUs are computationally less expensive. In their implementation, both the encoder and decoder consist of a **single GRU layer with a hidden size of 1,024**. The authors also found that a single GRU layer performed better than multi-layer GRUs for this task and was easier to train while reducing the risk of overfitting.

However, there is an important problem with this type of prediction. Since each predicted pose is used as the input for predicting the next pose, a small error in one prediction can affect all subsequent predictions. As this process continues, these errors can accumulate, causing the generated motion to gradually become unrealistic.

To address this problem, the authors introduce another network called a **discriminator**. Instead of checking only whether each individual predicted pose is close to the ground truth, the discriminator examines the **entire predicted motion sequence** and determines whether it looks like a real, smooth, and human-like motion.

We can think of the predictor and discriminator as two opponents that are trained together. The **predictor** tries to generate realistic future motion that can fool the discriminator, while the **discriminator** tries to distinguish between real human motion and motion generated by the predictor. Through this competition, the predictor gradually learns to generate more realistic motion sequences. This type of architecture is known as a **Generative Adversarial Network (GAN)**.

For now, this basic understanding of GANs is enough: one network generates predictions, while another network evaluates whether those predictions resemble real human motion.

It is important to note that **the discriminator is used only during training**. Once the model has been trained, the robot performs motion prediction using only the encoder–decoder GRU. Therefore, the discriminator improves the quality of the learned predictions without adding additional computational cost during inference. **Figure 27** provides an overview of the complete method, showing the difference between the training and inference stages.

<div style="text-align: center;">
  <img src="/assets/images/NN/gru_example_architecture.png" alt="Overview of the human motion prediction framework. " width="800">
  <p><strong>Figure 27.</strong> Overview of the human motion prediction framework.</p>
</div>

This example illustrates why recurrent neural networks—and particularly GRUs—are well suited for robotics applications involving sequential data. By maintaining a memory of recent observations, the network can reason about motion over time and generate realistic future trajectories, enabling more natural and proactive human–robot interaction.



</div>

<form class="nn-callout nn-practice nn-quiz" data-nn-quiz data-answer="0" data-explanation="Here h = (1 − z) × previous state + z × candidate. Some references use the opposite gate convention." data-hint="Read the coefficient multiplying the candidate state.">
<fieldset><legend>Quiz 7: With the GRU equation in this lesson, what happens as the update gate approaches one?</legend>
<label><input type="radio" name="nn-quiz-7" value="0"> The candidate state dominates</label>
<label><input type="radio" name="nn-quiz-7" value="1"> The previous state is copied unchanged</label>
</fieldset>
<button type="submit">Check answer</button> <button type="reset">Reset</button>
<p role="status" aria-live="polite"></p>
<noscript>Interactive feedback needs JavaScript. Use the explanation below to check your reasoning.</noscript>
<details><summary>Answer and explanation</summary><p>The candidate state dominates. Here h = (1 − z) × previous state + z × candidate. Some references use the opposite gate convention.</p></details>
</form>

## Deep Learning Applications in Robotics

So far, we have seen how neural networks can learn relationships between inputs and outputs, discover useful patterns in data, remember previous observations, and predict future events. We have also explored how these capabilities allow robots to generate movements, anticipate human actions, and predict forces during manipulation.

However, if we look carefully at many of the examples introduced throughout this lesson, we notice an interesting assumption.

In our first supervised learning example, the robot already knew the position of the object it wanted to reach. In the human–robot handover example, the LSTM received the 3D positions of the human's palm and elbow. Similarly, in our human motion prediction example, the GRU received a sequence of human skeletons rather than the original camera images.

In each of these examples, the neural network was provided with information that had already been extracted from the robot's sensory measurements.

But how does the robot obtain this information in the first place?

A camera does not directly tell a robot where an object is located, whether it can be grasped, or what a nearby person intends to do. Instead, it provides an image containing thousands or even millions of pixel values. Similarly, tactile sensors provide pressure measurements, microphones record acoustic signals, and proprioceptive sensors measure the robot's internal state.

Somehow, the robot must transform these complex measurements into meaningful information that allows it to understand its surroundings and decide how to act.

This raises a fundamental question:

> **Instead of manually designing the features that a robot needs, can we train a neural network to discover useful representations directly from sensory data?**

This is one of the central ideas behind **deep learning**.

By combining multiple layers of learned transformations, deep neural networks can construct increasingly sophisticated representations of their inputs. These representations can then be used to recognize objects, estimate their positions, predict future events, and even generate appropriate robot actions.

In the following sections, we will explore how this idea has transformed modern robotics, from early applications of deep learning in robot perception and control to more recent systems capable of combining vision, language, and physical actions within a single learning framework.

## Credits

## Ressources



---

[Back to top](#top)

</div>
