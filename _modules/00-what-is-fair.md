---
title: "What is FAIR data, and why do I need it?"
number: 0
variant: "Short – 20-minute primer"   # the long version is 00-more-publications-stronger-grants
summary: "FAIR data is Findable, Accessible, Interoperable and Reusable. It describes whether data can be found, downloaded, understood and reused by people and machines when you decide to share it, openly or with restricted access. This module is a foundation primer for audiences new to the topic."
benefit: "Know what the four letters ask of your data, and what FAIR doesn't mean."
certificate: "What FAIR data is: the four groups of FAIR principles and common misconceptions"
duration: 20
prerequisites: []
sources:
  - name: "GO FAIR – FAIR Principles"
    url: "https://www.go-fair.org/fair-principles/"
    note: "Definitions and examples of the 15 FAIR principles"
  - name: "Wilkinson et al. 2016 (Scientific Data)"
    url: "https://www.nature.com/articles/sdata201618"
    note: "The original FAIR Guiding Principles paper"
  - name: "RDMkit – Why RDM?"
    url: "https://rdmkit.elixir-europe.org"
    note: "Framing for why FAIR matters in practice"
  - name: "The Turing Way – FAIR principles"
    url: "https://book.the-turing-way.org/reproducible-research/rdm/rdm-fair/"
    note: "Plain-language chapter on the FAIR principles; source of the FAIR illustration by Scriberia (CC BY 4.0)"
  - name: "OpenAIRE – How to make your data FAIR"
    url: "https://www.openaire.eu/how-to-make-your-data-fair"
    note: "Guide for researchers, letter by letter, with links to repositories and standards"
tags: [foundations, principles]
# Foundational primer – belongs to both playbooks
playbook: [fairification, communicate-advocate]
audience: [researcher, phd-student, postdoc, pi, rdm-peer]
scenario: [starting-project, training-team, advocating-internally]
dataType: [n-a]
intent: [motivate, signpost]
session:
  - title: "What FAIR stands for"
    minutes: "0–5"
    script: "FAIR stands for Findable, Accessible, Interoperable and Reusable. The FAIR Guiding Principles were published in 2016 in Scientific Data. There are 15 of them, in four groups, one for each letter. They describe whether data can be found, downloaded, understood and reused, by people and by machines, when you decide to share it. That can be openly or with restricted access."
    principles: ["F", "A", "I", "R"]
    slide:
      headline: "FAIR: Findable, Accessible, Interoperable, Reusable"
      lines:
        - "15 principles, in four groups"
        - "Published in 2016 in Scientific Data ([Wilkinson et al.](https://www.nature.com/articles/sdata201618))"
        - "For people and for machines"
        - "For data you share openly or with restricted access"
      image:
        src: "/assets/images/turing-way/fair-principles.jpg"
        alt: "Illustration of the FAIR principles as a building on a path, with Findable, Accessible, Interoperable and Reusable in four circles around it"
        credit: "The Turing Way project illustration by Scriberia. Used under a CC-BY 4.0 licence. DOI: [10.5281/zenodo.3332807](https://doi.org/10.5281/zenodo.3332807)"
  - title: "The four groups"
    minutes: "5–10"
    script: "One line per letter. Findable: the data and its metadata are deposited and described so that people and machines can locate them. Accessible: once found, the data can be retrieved using clear protocols. Interoperable: it uses shared vocabularies and formats, so it can be combined with other data. Reusable: it is well described, clearly licensed and meets community standards."
    tip: "Keep this to the four groups. If people want the 15 principles, point them to [GO FAIR](https://www.go-fair.org/fair-principles/)."
    slide:
      headline: "The 15 principles, in four groups"
      cards:
        - title: "Findable"
          text: "Data and metadata are deposited and described so that people and machines can locate them."
        - title: "Accessible"
          text: "Once found, data can be retrieved using clear protocols."
        - title: "Interoperable"
          text: "Data uses shared vocabularies and formats, so it can be combined with other data."
        - title: "Reusable"
          text: "Data is well described, licensed clearly and meets community standards."
  - title: "Three misconceptions"
    minutes: "10–15"
    script: "Three things people often believe about FAIR. Ask for hands on each, then go through them."
    slides:
      - headline: "Which of these have you heard?"
        poll:
          question: "Which of these have you heard, or believed?"
          options: ["FAIR means open", "FAIR is just for big repositories", "FAIR is just a checklist"]
      - headline: "FAIR ≠ OPEN"
        lines:
          - "Accessible doesn't necessarily mean open: restricted access is allowed"
          - "FAIR asks you to be clear about how the data can be accessed"
          - "<strong>As open as possible, as closed as necessary</strong>"
      - headline: "FAIR isn't only for big repositories, or a checklist"
        lines:
          - "Not just for big repositories: it applies to your spreadsheet too"
          - "Not just a checklist: principles you apply with judgement and tools"
  - title: "Where to go next"
    minutes: "15–20"
    checkpoint: true
    script: "Don't try to cover everything here. These are the places to go for more."
    slide:
      headline: "Where to go next"
      lines:
        - "[GO FAIR](https://www.go-fair.org/fair-principles/): the 15 principles with examples"
        - "[RDMkit](https://rdmkit.elixir-europe.org): why FAIR matters in practice"
        - "[Wilkinson et al. 2016](https://www.nature.com/articles/sdata201618): the original paper"
        - "[OpenAIRE guide](https://www.openaire.eu/how-to-make-your-data-fair): how to make your data FAIR, letter by letter"
      prompt: "Which letter is weakest for your own data?"
---

This is the short version of the FAIR introduction. For the full session, use the [long version](../00-more-publications-stronger-grants/).

This module sets out the basic vocabulary used in the rest of the playbook. Don't rewrite what others have already explained well. Draw on trusted resources and adapt them for your audience.

## The 15 principles, in four groups

- **Findable** – data and metadata are deposited and described in a way that humans and machines can locate them
- **Accessible** – once found, data can be retrieved using clear protocols (this does not necessarily mean "open", since restricted access is also permitted)
- **Interoperable** – data uses shared vocabularies and formats so it can be combined with other data
- **Reusable** – data is well-described, licensed clearly, and meets community standards

## Common misconceptions to surface

- "FAIR means open" – no. It means being clear about how the data can be accessed
- "FAIR is just for big repositories" – it applies to your spreadsheet too
- "FAIR is just a checklist" – FAIR is a set of principles that you apply using judgement and tools

## Recommended further reading

Link to these rather than reproducing them:

- [GO FAIR – FAIR principles](https://www.go-fair.org/fair-principles/)
- [RDMkit – FAIR foundations](https://rdmkit.elixir-europe.org/)
- [The Turing Way – FAIR principles](https://book.the-turing-way.org/reproducible-research/rdm/rdm-fair/)
- [OpenAIRE – How to make your data FAIR](https://www.openaire.eu/how-to-make-your-data-fair)
