---
title: 11.9 Deep Learning for Autonomous Vehicles
parent: "Chapter 11: Robot Learning"
has_children: true
nav_order: 9
layout: default
chapter: 11
section: 9
publish: true
nav_exclude: false
---

<link rel="stylesheet" href="{{ '/assets/css/DLAV/dlav-lesson.css' | relative_url }}">

<style>
  /* The lecture list below replaces the theme's automatic list of child pages. */
  hr + h2.text-delta,
  hr + h2.text-delta + ul { display: none; }
  .unfinished { color: #b39ddb; }
  .unfinished::after { content: " (in preparation)"; font-size: 0.9em; }
</style>

<div class="dlav-lesson" markdown="1">

# 11.9 Deep Learning for Autonomous Vehicles
{: .no_toc }

A self-driving car has to see its surroundings and understand them, in different kinds of traffic and weather conditions. Furthermore, it needs to anticipate what other road users will do and decide how to move many times per second. Today, most of these abilities are learned from data. This section is a course on the deep learning methods behind them, taught through the lens of autonomous driving. Models are introduced together with the driving problem they are applied on, along with their limitations on the road.

## Lectures

{% assign lectures = site.pages | where: "parent", page.title | sort: "nav_order" %}
{% for lecture in lectures %}
- {% if lecture.publish == false %}<span class="unfinished">{{ lecture.title }}</span>{% else %}[{{ lecture.title }}]({{ lecture.url | relative_url }}){% endif %}{% if lecture.description %}  
  {{ lecture.description }}{% endif %}
{% endfor %}

## Credits

This section is based on the lecture material of the EPFL master's course *Deep Learning for Autonomous Vehicles* (Prof. Alexandre Alahi, VITA laboratory, EPFL).

<!-- TODO (author): add your name and affiliation, as in the other lessons: "This course page was created by ..., funded by IEEE RAS." -->

</div>
