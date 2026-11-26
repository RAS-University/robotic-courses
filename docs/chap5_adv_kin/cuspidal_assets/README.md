---
title: Cuspidal lecture asset notes
layout: default
nav_exclude: true
search_exclude: true
publish: false
---

# Cuspidal lecture asset notes

The lecture is a comprehensive self-paced chapter. Its publication and navigation flags retain the source page's draft settings.

## Demonstrations

- **Planar 2R comparison:** an original position-task example with link lengths 2 m and 1.4 m.
- **Cusp normal form:** an original analytical witness for the Whitney map (u,v) → (u,v³+uv). The determinant is bounded below by one along the entire supplied path.
- **Orthogonal 3R atlas:** adapted from the supplied ENG-654 model and singular-curve parameterization. Standard D–H parameters are a=[a₁,2,1.5], d=[0,1,0], α=[π/2,π/2,0], with a₁ either 0 or 1 m. The base-height translation used in ENG-654 has been removed.

The model uses ideal unlimited revolute joints and a position task. It does not check collisions. The 3D representation is a kinematic schematic, not a commercial robot mesh.

## Source mapping

The source checkout supplied for this task was:

    /home/durghy/Documents/Projects/Teaching/ENG_654/eng-654/lectures_main

The public course is [ENG-654](https://epfl-lasa.github.io/eng-654/lectures_main/).

| Local file | Origin or purpose |
|:--|:--|
| model.mjs | Compact FK, Jacobian determinant and inverse reconstruction derived for the stated family; the singular-curve parameterization adapts js/viz/determinantMap.js, course3RZeroCurves |
| aspect_planner.mjs | Copied from js/viz/cuspidalPathPlanner.js; periodic A*, sampled edge checks and checked shortcuts |
| labs.mjs | New chapter-specific canvas plots, controls, playback and quiz behavior |
| robot_view.mjs | New schematic viewer using ENG-654's z-up world convention and standard OrbitControls |
| vendor/three | Three.js and OrbitControls from ENG-654's local vendor directory; MIT license |
| model.test.mjs | Independent D–H, finite-difference Jacobian, IK reconstruction, omitted-chart and connectivity checks |

The inverse solver uses a quartic for nonzero a₁, with real-root isolation by derivative subdivision in floating point. It explicitly checks q₃=π, validates recovered configurations using FK, and uses a separate trigonometric solution for a₁=0. Near multiple roots, it is not a certified real-root counter.

The path search uses a 120 × 120 periodic grid, a maximum interpolation step of 0.01 rad in (q₂,q₃), determinant clearance 0.04 m³, and radial clearance 0.04 m. It reconstructs a continuous q₁ for the plane y=0, x>0. Reported minima are sampled values. Failure means that no route was found under those numerical settings; it does not prove a global negative result.

## Research verification

The source review used complete local author manuscripts of Salunkhe's thesis, MMT paper, ICRA 2023 paper, IJRR paper, RA-L 2025 paper, and the Corvez–Rouillier INRIA report. The supplied website's file named springer04_corvez.pdf is actually the 2002 INRIA report; the lecture distinguishes that report from the 2004 chapter.

The Wenger–Chablat review, Capco–Safey El Din–Schicho paper, general algebraic decision paper, Elias–Wen paper, and Thomas distance-geometry paper were also consulted.

Corvez's complete thesis was subsequently supplied as solen_thesis.pdf (193 PDF pages; cover version dated 11 April 2005; defense dated 4 May 2005). Its older Type 3 fonts prevent reliable ordinary text extraction. The relevant sections were read through rendered pages and French OCR, with the principal theorem statements and classification counts checked visually against the PDF. The supplied PDF remains in its original location; it has not been copied into the public course assets.

Direct thesis references used in the revision:

- Introduction, pp. 3–4: the 105-cell, 9-cell, and 47,985-cell decompositions and their different purposes.
- §§1.3.3–1.3.5, pp. 32–36: local IKS changes, differential stability, and Theorem 3's five equivalent local cusp descriptions.
- §1.3.6, pp. 36–39: nongeneric local models, including a triple inverse root without a nonsingular local IKS change.
- §1.4, p. 40: the tangent to the critical-point curve lying in the null space of the reduced differential.
- §§1.5.4–1.5.6, pp. 55–70: the zero-offset decomposition and why its geometric method does not directly extend to nonzero offset.
- §2.4, pp. 77–78, and §2.8, pp. 98–106: discriminant varieties, the nonzero-offset computation, and the cusp-count result outside the discriminant variety.
- Conclusion, pp. 107–108: scope, results, and remaining questions.

The revision replaces the earlier indirect account of Corvez's theorem with its full local equivalence, while preserving the distinction from Salunkhe and collaborators' later global necessity result. It adds a worked factorization for the regular preimages of the cusp model's critical values and the thesis's nonzero-offset classification. Page references are the printed thesis pages, which agree with the PDF page numbers in the supplied file.

Historical reference labels are abbreviated where needed to retain the requested IKS terminology. The bibliography distinguishes online publication dates from journal issue dates. The generic 3R theorem, numerical 6R evidence, and the RA-L fixed-parameter definition are deliberately stated with their different scopes.

## Verification

From the repository root:

    node docs/chap5_adv_kin/cuspidal_assets/model.test.mjs
    bundle exec jekyll build --destination /tmp/cuspidal-site

Serve the generated site and inspect:

    /docs/chap5_adv_kin/03_cuspidal.html

Check all three laboratories, default four-IKS targets, successful offset-robot path playback, the zero-offset comparison, quiz feedback, local Three.js loading, MathJax rendering, and narrow-screen layout. A local disposable Chromium profile can be used without changing the user's regular browser.
