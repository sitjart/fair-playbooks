---
title: "FAIRification of GitHub repositories"
number: 5
status: in-progress   # see _data/statuses.yml; slides drafted by Eva, to be checked before it is ready
summary: "How to make code and analytical pipelines shared on GitHub FAIR as well as open. Covers the minimum-viable checklist (licence, README, citation, archived release) and the aspirational best-practice layer (containers, workflow standards, machine-readable metadata)."
duration: 60
prerequisites: []
tags: [github, code, reproducibility]
leadContributors: ["Eva Caamaño Gutiérrez"]
playbook: [fairification]
audience: [researcher, postdoc, rdm-peer]
scenario: [mid-project, ending-project]
dataType: [code]
intent: [how-to, hands-on-exercise]
credit: "Slides drafted by Eva Caamaño Gutiérrez"
sources:
  - name: "Linking GitHub to Zenodo – generating DOIs and adding to communities (Johnson, 2026)"
    url: "https://doi.org/10.5281/zenodo.20428659"
    note: "Step-by-step guide to archiving a GitHub release in Zenodo and getting a DOI"
session:
  - title: "Why this session?"
    minutes: "0–10"
    script: "This is a short, practical session for people who advise researchers on sharing code. GitHub often supports open science, but openness alone is not FAIR: a repository can be visible and still be hard to understand, cite, run, assess or reuse. Small, realistic changes fix most of that. By the end we'll have drafted a checklist you can use when advising researchers. One boundary first: GitHub is a place to develop and share code, not a general-purpose data repository."
    tip: "Emphasise that this is a practical co-design session, not a general introduction to FAIR. Frame the room around advice and behaviour change, not technical perfection."
    slides:
      - headline: "Making code FAIR"
        icon: code
        intro: "A short session for RDM professionals advising researchers and data and research technical professionals"
        lines:
          - "Output today: a draft checklist for FAIRer GitHub repositories"
      - headline: "Why this session?"
        intro: "GitHub often supports open science, but openness alone is not FAIR."
        cards:
          - title: "The problem"
            icon: ghost
            text: "Repositories can be visible but still hard to understand, cite, run, assess or reuse."
          - title: "The opportunity"
            icon: star
            text: "Small, realistic changes can make code more findable, accessible, interoperable and reusable."
          - title: "The product"
            icon: test
            text: "A checklist RDM professionals can use when advising researchers on sharing code on GitHub."
      - headline: "An important boundary"
        intro: "GitHub is a development and sharing space – not a general-purpose data repository."
        cards:
          - title: "Use GitHub for"
            icon: code
            items: ["Analysis code and scripts", "Workflow definitions", "Documentation and templates", "Issues, versions and project history"]
          - title: "Use specialist infrastructure for"
            icon: archive
            items: ["Large research datasets", "Sensitive or personal data", "Long-term scholarly preservation", "Controlled access and institutional storage"]
        prompt: "GitHub should normally sit alongside trusted repositories, institutional storage and persistent identifiers."
        notes: "This avoids the common mistake of treating GitHub as the complete FAIR solution."
  - title: "What makes code reuse painful?"
    minutes: "10–20"
    script: "Let's start from experience before we talk about requirements. In pairs, list three things you have seen in GitHub repositories that made reuse or reproduction difficult. Write them down as problems, not criticisms of anyone."
    tip: "Keep this brisk. Harvest the themes on a board: find, access, run, understand, trust, cite."
    slide:
      headline: "What makes code reuse painful?"
      intro: "Start from lived experience before introducing requirements."
      task:
        who: "In pairs"
        minutes: 5
        steps:
          - "List three things you have seen in GitHub repositories that made reuse or reproduction difficult"
          - "Write them as problems, not criticisms: no licence, an unclear README, only a moving main branch, hidden local paths, missing dependencies"
        then: "What would a future user need?"
  - title: "What does good look like?"
    minutes: "20–25"
    script: "Now turn it around. Think of a repository you would happily reuse. What made you trust it? Name the concrete features, and we'll turn them into checklist language."
    tip: "Ask participants to name concrete features, not simply “good documentation”."
    slide:
      headline: "What does good look like?"
      icon: star
      intro: "Move from frustrations to positive patterns."
      lines:
        - "Citable, versioned and licensed"
        - "Documented and executable"
        - "Tested and connected"
      prompt: "Think of a repository you would happily reuse. What made you trust it?"
  - title: "The FAIR minimums for GitHub"
    minutes: "25–40"
    principles: ["F1", "F3", "A1", "I1", "R1.1", "R1.2"]
    script: "Let's use FAIR as a lens for decisions, not as four abstract labels. For each letter there's one question to ask of a repository, a short list of what minimum looks like, and the question you'd put on the checklist."
    tip: "The first slide anchors the four that follow; don't spend long on it. Separate minimum viable reuse from aspirational engineering quality."
    slides:
      - headline: "What are the FAIR minimums for GitHub?"
        intro: "Use FAIR as a lens for decisions, not as four abstract labels."
        cards:
          - title: "Findable"
            icon: find
            text: "Can people and machines discover and cite the exact code?"
          - title: "Accessible"
            icon: key
            text: "Can they access the right version and know the conditions for reuse?"
          - title: "Interoperable"
            icon: puzzle
            text: "Can it work with standard formats, vocabularies and workflows?"
          - title: "Reusable"
            icon: reuse
            text: "Can someone understand, run, test and adapt it?"
      - headline: "F – make the exact repository findable"
        icon: find
        intro: "Minimum means discoverable, identifiable and connected."
        lines:
          - "Clear name, description and topics"
          - "A README that explains purpose and scope"
          - "CITATION.cff and contributors' ORCIDs"
          - "A versioned release archived with a DOI"
          - "Links to the data, workflow and paper"
        prompt: "Could someone cite the exact version used in the analysis?"
        notes: "Low-hanging fruit: README, topics, CITATION.cff, a release tag. A Zenodo DOI is one practical route, not the only possible way to make the code persist."
      - headline: "A – make the repository accessible"
        icon: key
        intro: "Access means reachable, permissioned and usable from a clean environment."
        lines:
          - "A public repository where possible"
          - "A clear licence that gives permission to reuse"
          - "Installation instructions that work from a clean environment"
          - "Stable releases, not only the main branch, with important releases archived"
          - "What happens if the project becomes inactive"
        prompt: "Can a new user get the right version and understand what they are allowed to do?"
        notes: "Add local advice on choosing a licence and on sensitive data. GitHub should not host sensitive or personal datasets."
      - headline: "I – make the code work with other tools"
        icon: puzzle
        intro: "Interoperability depends on formats, schemas, vocabularies and assumptions."
        lines:
          - "Standard input and output formats"
          - "The input schema documented"
          - "Example inputs and outputs"
          - "Controlled vocabularies and machine-readable metadata"
          - "No hard-coded paths or credentials"
        prompt: "Could someone plug this into another workflow without decoding private assumptions?"
        notes: "Flag human judgement calls explicitly. Keep the standards and examples sensitive to the discipline: not every repository needs every format or workflow system."
      - headline: "R – make the code genuinely reusable"
        icon: reuse
        intro: "Availability is not enough: users need to understand, run, trust and adapt it."
        lines:
          - "Purpose, scope and limits explained"
          - "Examples, test data and automated tests"
          - "Pinned dependencies and the environment it needs"
          - "Provenance: version, parameters, inputs"
        prompt: "Could someone reproduce the intended result without emailing the author?"
        notes: "Say what the code needs to run: runtime, memory, operating system. Best practice here: a container, tests, examples and provenance."
  - title: "Minimum or best practice?"
    minutes: "40–50"
    script: "Now we sort. Take the ideas from the two activities and the FAIR slides, and decide for each one: is it something every public research repository should have, or is it aspirational? Classify for RDM advice, not for software perfection."
    tip: "This classification becomes the first version of the playbook checklist. Ask someone to capture it as you go."
    slide:
      headline: "Minimum or best practice?"
      intro: "Sort ideas into what every repository should have and what is aspirational."
      cards:
        - title: "Minimum"
          icon: test
          text: "Should be realistic for most research code shared publicly."
        - title: "Best practice"
          icon: container
          text: "Improves robustness, but may need more skill, time or infrastructure."
      task:
        who: "As a group"
        minutes: 8
        steps:
          - "Take the ideas from the two activities and the FAIR slides"
          - "Sort each one: minimum or best practice"
        then: "Classify for RDM advice, not for software perfection."
  - title: "README as the front door"
    minutes: "50–55"
    script: "The README is the front door: it should let a new user decide whether and how to use the repository. Here are the sections to cover, and what to do and avoid."
    tip: "This slide is deliberately a scaffold, not a full README template. The README skeleton further down this page is the fuller version."
    slide:
      headline: "README as the front door"
      intro: "The README should let a new user decide whether and how to use the repository."
      cards:
        - title: "What it covers"
          icon: readme
          items: ["Overview and repository structure", "Requirements and installation", "How to run it", "Inputs and outputs", "Citation, licence, related data and paper"]
        - title: "Do"
          icon: test
          items: ["State the purpose clearly", "Give practical commands", "Explain the folder structure", "Include citation links"]
        - title: "Don't"
          icon: ghost
          items: ["Assume prior knowledge", "Hide environment details", "Let instructions go stale", "Make it too long"]
  - title: "The checklist"
    minutes: "55–60"
    script: "Here's the checklist so far: six small, practical changes to a repository. For linking GitHub to Zenodo and getting a DOI, there's a step-by-step guide. And you: would you add anything to the checklist?"
    tip: "Mention Zenodo communities as a useful way to group the outputs of a lab, facility or consortium, where that fits locally."
    slides:
      - headline: "The checklist"
        intro: "Turn advice into small, practical repository changes."
        numbered: true
        cards:
          - title: "Add a README"
            icon: readme
          - title: "Add a licence"
            icon: licence
          - title: "Tag a release"
            icon: release
          - title: "Archive the release"
            icon: archive
          - title: "Add a citation"
            icon: citation
          - title: "Link outputs"
            icon: branch
        prompt: "Guide: [Linking GitHub to Zenodo – generating DOIs and adding to communities](https://doi.org/10.5281/zenodo.20428659) (Johnson, 2026)"
      - headline: "And you: would you add anything to the checklist?"
        icon: speech
---

When the community puts code on GitHub to share methods, we tend to do well on Open Science and less well on FAIR. A repository without a licence, README or DOI is very hard to make FAIR. Small, targeted changes can make a big difference.

It is a one-hour session. Use it when you're working with researchers who share code as well as data.

<div class="session-slot"></div>

## What is GitHub (in this context)?

GitHub is a web-based platform for hosting and collaboratively developing digital materials – most commonly code, but also documentation, workflows and data-management resources. Built around Git (a version-control system), it records every change with attribution and timestamp.

For research, GitHub supports reproducibility and transparency by giving teams a structured place to manage analysis code, documentation, and review of workflows. GitHub is not a data repository. For the data itself, use it alongside trusted data repositories (Zenodo, Figshare) and persistent identifiers (DOIs).

## What researchers need when they reach for someone else's code

Code is only useful if people can understand it, run it, reproduce the results and reuse it. That requires:

- Clear documentation (README +, where appropriate, vignettes)
- Version information and dependency management
- Example input and output data
- A licence (otherwise legal reuse is ambiguous)
- A citation
- Enough context for someone to judge whether the code suits their research question

A FAIR GitHub repository is citable, versioned, licensed, documented, executable, tested and connected to persistent scholarly infrastructure.

## The practical checklist

Items marked Essential are the minimum-viable baseline. Items marked Aspirational make the code noticeably easier to reuse but take longer.

### Findable

- **Essential:** clear repository name and description; meaningful topics/tags
- **Essential:** a strong `README.md` (purpose, scope, installation, inputs, outputs, example usage)
- **Essential:** archive releases in Zenodo to mint a DOI (GitHub alone is not the persistent scholarly record)
- Aspirational: `CITATION.cff` so GitHub displays a citation button
- Aspirational: semantic versioning (`v1.0.0`, `v1.1.0`, …) and ORCIDs for contributors
- Aspirational: link code → data → publication → workflow via DOIs

### Accessible

- **Essential:** add a `LICENSE` file. Without one, others have no legal permission to reuse the code
- **Essential:** installation instructions that work from a clean environment
- Aspirational: explicit dependency pinning (e.g. `renv` for R, `pyproject.toml` for Python)
- Aspirational: state what happens if the project becomes inactive

### Interoperable

- **Essential:** open standard input/output formats where possible (CSV, TSV, JSON, FASTQ, etc.)
- **Essential:** provide example input and output files
- **Essential:** avoid hard-coded local paths, institution-specific assumptions and hidden credentials
- Aspirational: document expected schema of input files
- Aspirational: containerise with Docker / Apptainer / Conda
- Aspirational: use workflow standards (Nextflow, Snakemake, CWL) where appropriate

### Reusable

- **Essential:** explain the scientific/analytical purpose
- **Essential:** include test data with a clearly delineated data folder
- **Essential:** pin dependencies
- **Essential:** document expected runtime, memory requirements, OS assumptions
- Aspirational: automated tests via GitHub Actions
- Aspirational: changelog, contribution guidance, provenance metadata

## A good README skeleton

```markdown
# Project title

## Overview
What this repository does and who it is for.

## Citation
How to cite the software and associated paper/preprint.

## Installation
Exact installation steps.

## Quick start
A minimal working example.

## Inputs
Required files, formats, metadata fields and assumptions.

## Outputs
What files are produced and how to interpret them.

## Reproducibility
Software versions, containers, seeds, workflow engine, CI status.

## Data availability
Where input/example/full datasets are stored.

## Licence
Reuse conditions.

## Contact
Maintainer and support route.
```

## Common anti-patterns

- No README – if you don't have a link, you don't know it exists
- No licence – well-intentioned but legally ambiguous
- A README that doubles as a full vignette (a table of contents helps, but it's better to split vignettes out)
- Hard-coded paths from one institution's filesystem
- Code that requires version-specific dependencies without saying which

## Where this overlaps with other modules

- Module 1 (tools and resources) – [Zenodo](https://zenodo.org) and [FAIRsharing](https://fairsharing.org) are referenced throughout
- Module 2 (public repos) – code that processes a public-repo dataset belongs in a FAIR GitHub repo paired with that dataset

> Facilitator note: this module was developed in a single 1-hour parallel session at Contentathon #2 (May 2026). It's deliberately written as a checklist. It works well as a structured walkthrough exercise where participants score their own repository (or a chosen public one) against the checklist.
