---
title: "More publications, stronger grants: making your data work harder"
number: 0.1
credit: "Built from the BIOMEDASA FAIR talk by Dr Zeliha Gozde Sahin, Dr Eva Caamaño Gutiérrez and Dr Saskia Lawson-Tovey (CBF, University of Liverpool)"
variant: "Long – full session"   # the short version is 00-what-is-fair
summary: "A FAIRy Tale. A more in-depth introduction to FAIR for researchers, clinicians and wet-lab scientists: the four elements of reusable research, what each FAIR letter asks of you, with good and bad practice, and one change you can make from today to increase the impact of your project."
benefit: "Leave with one change you can make from today to increase the impact of your project."
certificate: "FAIR in depth: making your data work harder"
duration: 60
prerequisites: []
# Authors of the original BIOMEDASA FAIR talk (v3.0, March 2026).
leadContributors: ["Dr Zeliha Gozde Sahin", "Dr Eva Caamaño Gutiérrez", "Dr Saskia Lawson-Tovey"]
sources:
  - name: "BIOMEDASA – More Publications, Stronger Grants: Making Your Data Work Harder (FAIR talk, v3.0, March 2026)"
    note: "By Dr Zeliha Gozde Sahin, Dr Eva Caamaño Gutiérrez and Dr Saskia Lawson-Tovey, Computational Biology Facility (CBF), University of Liverpool. Co-designers and advisors: Dr Anthony Evans, Dr Christina McDonald, Dr Susana Gonzalez Dominguez, Dr Maria Tsakiroglou, Dr Shakir Atoyebi."
tags: [foundations, principles, biomedical, clinical]
playbook: [fairification]
audience: [researcher, phd-student, postdoc, pi]
scenario: [starting-project, training-team]
dataType: [n-a]
intent: [motivate, hands-on-exercise, signpost]
session:
  - title: "Exercise: two futures for your research"
    minutes: "0–5"
    slides:
      - headline: "Exercise: two futures for your research"
        task:
          who: "on your own"
          minutes: 1
          steps:
            - "Step 1: Imagine the ideal outcome – in one minute think about your current or recent research project. Imagine everything works perfectly. What is the best possible outcome for your project?"
          then: "Write it in a sentence."
      - headline: "Exercise: two futures for your research"
        task:
          who: "on your own"
          minutes: 1
          steps:
            - "Step 2: Now imagine the opposite. The hypothesis does not hold. The signal disappears with more data. No journal accepts paper. The project ends. What is the best possible outcome for your work in this scenario?"
          then: "In one minute again write it in a sentence."
      - headline: "Exercise: two futures for your research"
        intro: "If you are struggling with this step – think:"
        lines:
          - "Could the data still be useful?"
          - "Could the methods help someone else?"
          - "Could the dataset become a reference or benchmark?"
          - "Could others avoid repeating the same experiment?"
  - title: "Data is the core opportunity"
    minutes: "5–10"
    slides:
      - headline: "”Data is the core opportunity and value”"
        intro: "John-Arne Røttingen (Wellcome Trust CEO – 26th Feb 26)"
      - headline: "What are we going to do?"
        lines:
          - "A more in-depth introduction to FAIR"
          - "Do an exercise to help you action what changes you can implement from today to increase the impact of your project."
  - title: "The four elements of reusable research"
    minutes: "10–20"
    slides:
      - headline: "What are FAIR principles?"
        cards:
          - title: "Findable"
            icon: find
          - title: "Accessible"
            icon: key
          - title: "Interoperable"
            icon: puzzle
          - title: "Reusable"
            icon: reuse
      - headline: "The four elements of reusable research"
        cards:
          - title: "Data"
          - title: "Metadata"
          - title: "Methods"
          - title: "Provenance"
      - headline: "If I give you flour, eggs, butter, and sugar – what did I cook?"
        icon: chef
      - headline: "The four elements of reusable research"
        cards:
          - title: "Data"
            text: "Ingredients"
          - title: "Metadata"
            text: "Ingredients descriptions"
          - title: "Methods"
            text: "Recipe"
          - title: "Provenance"
            text: "Cooking history"
        prompt: "Sharing data without metadata and methods is like sharing ingredients without the recipe"
      - headline: "Data, metadata and dictionaries"
        intro: "Metadata is information that describes your data – it is data about data. The provision of ‘rich’ metadata is key to FAIR since it allows data to be found and enables other researchers to interpret data appropriately."
        cards:
          - title: "Example data"
            table:
              head: ["SampleID", "Glucose", "LDL receptor", "TP53 mut", "…"]
              rows:
                - ["PD11005", "5.1", "0.2", "1", ""]
                - ["PD11006", "5.9", "1.0", "0", ""]
                - ["PD21001", "7", "0.4", "1", ""]
                - ["PD21003", "5.4", "0.3", "1", ""]
                - ["PD21004", "3", "1.4", "0", ""]
          - title: "Example metadata (sample information)"
            table:
              head: ["SampleID", "PatientID", "Sex", "Age", "BMI", "Smoking", "Sample Type", "Batch", "…"]
              rows:
                - ["PD11005", "P001", "1", "37", "18.5", "Yes", "Plasma", "B1P", ""]
                - ["PD11006", "P001", "0", "22", "25", "No", "Sputum", "B1S", ""]
                - ["PD21001", "P003", "1", "34", "27", "NA", "Plasma", "B2P", ""]
                - ["PD21003", "P054", "0", "47", "32", "NA", "Plasma", "B1P", ""]
                - ["PD21004", "P123", "1", "75", "29.5", "Ex", "Plasma", "B2P", ""]
      - headline: "Data, metadata and dictionaries"
        intro: "Example dictionary"
        table:
          head: ["Variable Name", "Description", "Data type", "Units", "Allowed values"]
          rows:
            - ["SampleID", "Unique sample identifier", "string", "-", "Unique ID"]
            - ["Glucose", "Plasma levels of D-glucose", "numeric", "mM", ""]
            - ["LDL receptor", "Protein levels of transmembrane LDL receptor", "numeric", "Ug/mg membrane protein", "0-2"]
            - ["TP53 Mut", "TP53mutation status", "categorical", "-", "0= wild type; 1=mutant"]
            - ["Sex", "Biological sex of participants", "categorical", "-", "0= female; 1=male"]
            - ["Age", "Age at recruitment", "integer", "years", "0-110"]
            - ["BMI", "Body mass index", "numeric", "Kg/m2", "15-50"]
            - ["Smoking", "Smoking behaviour", "categorical", "-", "Yes; No; Ex= ex-smoker"]
  - title: "FAIR – Findable"
    minutes: "20–30"
    principles: ["F1", "F2", "F3", "F4"]
    script: "Findable means metadata and data should be easy to find for both humans and computers. Findability isn’t just IT’s job – it starts with clinicians and wet-lab scientists at the point of data generation."
    slides:
      - headline: "FAIR – Findable"
        lines:
          - "Findable = Data should be easy to find for both humans and computers"
        prompt: "Is making data \"findable\" just IT’s job?"
      - headline: "FAIR – Findable"
        intro: "What key steps can you take?"
        lines:
          - "✔️ Prepare rich and clean data and metadata files"
          - "✔️ Plan where will your data live from project completion, how can people access it and/or search for it? Ideally registered or indexed in a searchable resource"
          - "✔️ Assign your meta(data) globally unique and persistent identifiers (DOI)"
          - "✔️ Link to methods (e.g. protocols, workflows, pipelines, etc.) that are also linked with DOIs"
          - "❌ Bad practice: Leave data cleaning for the end"
      - headline: "FAIR – Findable – rich metadata that describes the data"
        intro: "VOTING TIME – Which of these metadata would be most useful to reanalyse a dataset?"
        cards:
          - title: "Option 1"
            items: ["Sample ID: PD001 (systematic, unique)", "Age: 65", "Sex: Male", "Diagnosis: Parkinson’s disease", "Collection date: 12/02/2023", "Tissue: Whole blood", "Processing method: EDTA tube, frozen at –80°C within 2 hours", "Sequencing platform: Illumina NovaSeq6000"]
          - title: "Option 2"
            items: ["Sample ID: Sample_1 (ambiguous)", "Age: Not recorded", "Sex: 1 (undefined code)", "Diagnosis: “PD” (unclear abbreviation)", "Collection date: Absent", "Tissue: Not documented", "Processing method: Not documented", "Sequencing platform: Missing"]
        notes: "Findable starts with clear, consistent sample IDs. For example, IDs like PD001, PD002, PD003 are systematic and unique, so you can always tell which sample is which. In contrast, names like Sample_1, Sample_2, Sample_3 are ambiguous – if someone else looks at the data, they won’t know what those samples represent. Alongside IDs, we also need rich metadata that fully describes each sample. This means recording details like age, sex, diagnosis, and collection date. Together, consistent IDs and rich metadata make the data easy to find, identify, and reuse."
      - headline: "FAIR – explicit links between data and metadata"
        image:
          src: "/assets/images/biomedasa/data-metadata-link.png"
          alt: "A data table of gene counts and a metadata table of age, sex, diagnosis and collection date, linked by the same sample IDs"
          credit: "BIOMEDASA"
        notes: "We need explicit links between the data and the metadata, usually through the sample ID, so we never lose track of what belongs together. On the top, you can see the data – in this case, gene expression values for three samples. On the bottom, you see the metadata – details like age, sex, diagnosis, and collection date. The key here is that both tables share the same Sample ID. That consistent identifier provides the explicit link between the data and the metadata. Without clear IDs, we wouldn’t be able to match the experimental results to the right sample information. So, making data findable really depends on clear sample IDs and rich metadata that describes the data."
      - headline: "How to make your data more findable?"
        cards:
          - title: "FAIRsharing"
            items: ["[fairsharing.org](https://fairsharing.org/)", "Registry of standards, databases, and policies", "Helps researchers choose appropriate metadata and reporting standards", "Supports FAIR principles → ensures data are Findable, Accessible, Interoperable, Reusable"]
          - title: "HDR UK"
            items: ["[healthdatagateway.org](https://healthdatagateway.org/)", "National health data discovery portal (UK)", "Provides metadata catalogue of datasets from multiple organisations", "Makes datasets discoverable for research while respecting governance and access controls"]
        notes: "To make our data more findable, we need to follow FAIR principles. FAIRsharing helps by cataloguing community standards, databases, and policies, so we know how to describe our data consistently. Once our data are well described, portals like HDR UK Innovation Gateway provide the infrastructure to make them discoverable nationally and internationally, while also managing appropriate access controls. Together, these resources ensure our data don’t just sit on a server but can actually be found and reused by others."
  - title: "FAIR – Accessible"
    minutes: "30–35"
    principles: ["A1", "A1.1", "A1.2", "A2"]
    script: "Accessible means that data is stored in secure institutional systems rather than on personal drives or USB sticks. If data is kept on a USB stick and someone leaves, it becomes effectively inaccessible to the rest of the team. Accessibility also means that sensitive data is protected through controlled access, so only the right people can use it. And finally, everything must be governed by proper ethical approvals and oversight. So, accessibility isn’t about making data open to everyone – it’s about making sure it is safely stored and responsibly available to the people who need it."
    slides:
      - headline: "FAIR – Accessible"
        lines:
          - "Accessible = Store data and methods in secure systems that are searchable by the wider community"
          - "✔️ Good practice: Data repository with governance (EGA, RedCap, etc.)"
          - "❌ Bad practice: “Data on a USB stick”, “Data on private drive” → inaccessible after someone leaves or there is malfunction of hardware"
        image:
          src: "/assets/images/nfdi4bioimage/data-available-upon-request.jpg"
          alt: "Cartoon: a researcher phones for data while a skeleton sits beside the ringing phone. Caption: Data is available upon request"
          credit: "\"Data is available upon request\", NFDI4BIOIMAGE Consortium (2024), illustration by Henning Falk, [doi:10.5281/zenodo.14186100](https://doi.org/10.5281/zenodo.14186100), CC BY 4.0"
      - headline: "FAIR – Accessible"
        lines:
          - "Accessible = Store data and methods in secure institutional systems"
          - "✔️ Good practice: Data repository with governance (EGA, RedCap, etc.)"
          - "❌ Bad practice: “Data on a USB stick”, “Data on private drive” → inaccessible after someone leaves or there is malfunction of hardware"
        prompt: "⚠️ Warning: Controlled access for sensitive data. \"Accessible\" does not mean \"open to everyone\" – it means appropriately accessible with the right protections"
      - headline: "FAIR – Accessible – example: REDCap"
        lines:
          - "Dataset is stored in a REDCap project with role-based access controls (e.g. only approved users can view or export data)."
          - "Database validation rules ensure data are entered in the correct format (e.g. dates as DD/MM/YYYY, integers only, mandatory fields)."
          - "Access is logged, and data requests can be audited."
          - "This shows that data is accessible: not just \"open to anyone\" but retrievable by the right people under proper governance, with built-in checks to guarantee reliability."
      - headline: "FAIR – Accessible methods"
        lines:
          - "✔️ Good practice: All code used for analysis well documented on a version-controlled software such as Git, publicly available and with a linked DOI"
          - "❌ Bad practice: Methods only outlined if research is published and very succinctly"
          - "⚠️ Research integrity"
  - title: "FAIR – Interoperable"
    minutes: "35–40"
    principles: ["I1", "I2", "I3"]
    script: "Interoperable means that data integrates smoothly across systems and studies. In practice, this means we use standard vocabularies – like ontologies, or reagent catalog IDs – so that everyone is speaking the same language. It also means storing data in standard formats, like CSV, instead of customised Excel files with colours that only make sense in one lab. Finally, interoperability requires that our metadata and data are structured in a way that systems can ‘talk’ to each other."
    tip: "Mention that OMOP refers to the standard database while SNOMED is the standard vocabulary (nomenclature within it)."
    slide:
      headline: "FAIR – Interoperable"
      lines:
        - "Interoperable = data that integrates smoothly across systems and studies"
        - "✔️ Good practice: Standard vocabularies, standard formats (CSV), Standard data models (e.g. OMOP)"
        - "❌ Bad practice: \"Excel sheet with yellow-highlighted rows = Parkinson’s patients, but no metadata to explain this.\""
      image:
        src: "/assets/images/biomedasa/ensembl-ids.png"
        alt: "Examples of Ensembl stable IDs for genes, transcripts and proteins"
        credit: "Ensembl stable IDs"
  - title: "FAIR – Reusable"
    minutes: "40–45"
    principles: ["R1", "R1.1", "R1.2", "R1.3"]
    script: "Reusable means making sure that data continues to have value even after the original project is finished. For that to happen, both the data and the metadata need to be well described so that experiments can be replicated and combined with other studies. We also need detailed protocols, including any deviations, so others know exactly what was done. Reusability depends on consent that allows secondary use, otherwise the data may be locked away. And importantly, the documentation should be written so that someone outside the lab can understand it. In short, reusable data is data that remains useful far beyond its first purpose."
    slides:
      - headline: "FAIR – Reusable"
        intro: "Reusable = research that remains valuable beyond the original project"
        cards:
          - title: "Rich descriptions including methods"
          - title: "Versioned with documented changes"
          - title: "Clear and accessible usage licence"
          - title: "Meet domain-relevant community standards"
          - title: "Associated with detailed data provenance"
      - headline: "FAIR – Reusable – methods"
        intro: "VOTING TIME – Which of these Methods paragraphs allows better Reusable research?"
        cards:
          - title: "Option 1"
            text: "“Raw RNA-seq reads were quality-checked using FastQC (v0.11.9). Adapter trimming was performed using Trim Galore (v0.6.7) with default parameters. Reads were aligned to the human reference genome (GRCh38) using STAR (v2.7.10a). Gene counts were generated using featureCounts (v2.0.3). Differential expression analysis was performed in R (v4.3.1) using DESeq2 (v1.40.2). Genes with an adjusted p-value < 0.05 after Benjamini–Hochberg correction were considered significant. All analysis scripts and workflow definitions are available in a public repository XYZ (DOI provided).”"
          - title: "Option 2"
            text: "“RNA-seq data were processed and analysed using standard bioinformatics tools. Differential expression analysis was performed to identify significant genes.”"
      - headline: "FAIR – Reusable"
        lines:
          - "Reusable = data that remains valuable beyond the original project"
          - "✔️ Good practice: Protocol uploaded with version history; deviations (e.g., longer incubation time) documented."
          - "❌ Bad practice: Only \"standard protocol followed\" written in lab notes, with no record of actual deviations."
      - headline: "FAIR – Reusable"
        lines:
          - "Reusable = data that remains valuable beyond the original project"
          - "✔️ Good practice: Consent forms explicitly include data sharing for future research (secondary use, anonymised)."
          - "❌ Bad practice: Consent only for the original study → years later, data may not legally be reused, even if scientifically valuable, unless special approvals through ethics boards which may take months/years to apply for."
  - title: "FAIR – why it matters"
    minutes: "45–55"
    script: "FAIR matters for clinicians and wet-lab scientists because it protects the value of both patient contributions and the work that goes into generating data. Without FAIR practices, data can easily be lost, locked away, or misunderstood, which means all that effort is wasted. FAIR also helps save time and reduce errors, not only in your own projects but for others who might work with the data later. And importantly, FAIR connects directly to data legacy. When data is made FAIR, it doesn’t just serve its original purpose – it remains useful long after the project ends. That means your data can still be found, cited, and built upon years down the line, creating a lasting scientific record that others can trust and reuse."
    slides:
      - headline: "FAIR – why it matters"
        cards:
          - title: "Increases trust of research"
          - title: "Ensures research remains useful post project"
          - title: "Creating potential for reuse and interdisciplinary based research"
          - title: "Protects value and generates and everlasting resource beyond the original scope"
        prompt: "MAXIMISES IMPACT"
      - headline: "Case study: COVID-19 genomic data sharing"
        lines:
          - "Identified genetic drivers of severe COVID-19"
          - "Directly informed therapeutic targets and clinical trials"
          - "Built almost entirely on reused + rapidly shared datasets"
        image:
          src: "/assets/images/biomedasa/covid-genomicc-paper.png"
          alt: "Article header: Genetic mechanisms of critical illness in COVID-19, Nature 2021"
          credit: "Pairo-Castineira et al., Nature 2021"
      - headline: "Case study: COVID-19 genomic data sharing"
        intro: "GenOMICC critically ill COVID-19 patients (new but rapidly standardised). Controls reused from existing datasets including the UK Biobank and the 100,000 genomes projects"
        cards:
          - title: "F"
            text: "Pre-existing cohorts had rich metadata, defined phenotypes and known sequencing/genotyping pipelines."
          - title: "A"
            text: "Rapid-access frameworks enabled controlled but fast reuse of databases."
          - title: "I"
            text: "Critical harmonisation across datasets: variant calling pipelines, genome builds, phenotype definitions."
          - title: "R"
            text: "Existing dataset had clear governance, consent for further research, high quality QC pipelines."
        prompt: "Impact: Saved time, reduced duplication, and created a lasting global data resource"
      - headline: "Case study: blood RNA → TB"
        lines:
          - "Uses re-analysis and integration of existing transcriptomic datasets"
          - "Works at modest cohort scale (hundreds, not hundreds of thousands)"
          - "Produces a parsimonious biomarker (16-gene signature) to predict active TB up to 12 months before."
          - "Has direct clinical application (TB risk prediction)"
          - "Source datasets: whole blood transcriptomics from TB progressors vs non-progressors. Combined: previously generated cohort data and publicly available datasets"
        image:
          src: "/assets/images/biomedasa/tb-rna-paper.png"
          alt: "Article header: A blood RNA signature for tuberculosis disease risk: a prospective cohort study, Lancet 2016"
          credit: "Zak et al., Lancet 2016. [doi:10.1016/S0140-6736(15)01316-1](https://doi.org/10.1016/S0140-6736(15)01316-1)"
      - headline: "Case study: PK/PD models"
        image:
          src: "/assets/images/biomedasa/pkpd-fair-sources.jpg"
          alt: "Infographic: FAIR sources for PK/PD modelling, showing anatomical, physiological, biochemical, drug-specific and clinical data feeding a PBPK model and then a PK/PD model"
          credit: "BIOMEDASA"
      - headline: "FAIR – why does it matter to YOU?"
        intro: "FAIR makes your data work harder for you"
        lines:
          - "Increases publishability and credibility"
          - "Is now a funding differentiator"
          - "Enables scale beyond your cohort"
          - "Reduces rework – easier secondary analyses"
          - "Ensures your contribution is visible (DOIs, hidden REF)"
          - "Badges your research as quality – A FAIR-ready dataset is an AI ready dataset"
        notes: "You are probably thinking ”I do not have time and all I am assessed on are publications and securing competitive funding”. However: better structured data → faster analysis, fewer reviewer challenges. Reproducibility → fewer major revisions. Data availability → eligibility for higher-tier journals. Funders increasingly assess data reuse potential, data management maturity and interoperability. FAIR enables meta-analysis, external validation, integration with platforms such as HDR-UK Gateway. No more re-cleaning data, lost variables/unclear definitions and risk of knowledge loss with staff leaving."
      - headline: "FAIR is not extra work – it is the work that saves you time, strengthens your papers, and improves your chances of funding."
  - title: "Turning FAIR into action"
    minutes: "55–60"
    checkpoint: true
    slides:
      - headline: "Turning FAIR into action"
        intro: "📂 Plan"
        lines:
          - "How are you collecting your metadata? Do you have dictionaries? What is the information that will be needed to analyse the data? (e.g. batches? QCs?, etc.)"
          - "Are you aware of where your type of data is usually shared? (e.g. EGA, PRIDE, institutional REDCap, etc.)"
          - "How are you going to share your methods? Do you have all the detail catalogued to fully reproduce what you are doing? (if you were to leave – can someone else pick up your research where you left it?)"
          - "If you are going to analyse omics – coding (depositing code in GitHub) and/or Galaxy (downloading all steps) are your best options"
          - "💷 Budget for data stewardship roles in grants"
          - "👩‍💻 Involve data scientists at project onset (QC, metadata, confounders)"
          - "🧩 Use templates & workflows"
      - headline: "How can you apply FAIR to your project? Pick a challenge!"
        task:
          who: "on your own"
          minutes: 5
          steps:
            - "Metadata – how are you going to map your samples to the other experiments/modalities acquired"
            - "Metadata – what key fields from your data acquisitions will be needed for analyses"
            - "Overall – which repositories could you use to deposit your data?"
            - "Which software can you use to analyse your data? How will you communicate your methods in detail?"
          then: "Think in five minutes about one of these challenges. Can you commit to one change to improve your path to FAIRness? If you do 3 small things early, you save weeks later."
---

> **Built from** the BIOMEDASA FAIR talk by Dr Zeliha Gozde Sahin, Dr Eva Caamaño Gutiérrez and Dr Saskia Lawson-Tovey (CBF, University of Liverpool).

This is the long version of the FAIR introduction. For a 20-minute primer, use the [short version](../00-what-is-fair/).

