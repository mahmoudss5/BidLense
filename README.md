# BidLens

### AI-Assisted Tender Intelligence & Decision Support

**From complex tender documents to traceable insights, technically suitable products, and reviewable bid decisions.**

> **Project status:** Academic graduation project — research, requirements, and system design in progress. The capabilities and technologies described below represent the **intended system and proposed architecture**, not a claim that every component has been implemented or validated.

## Overview

**BidLens** is a supplier-side tender intelligence platform being designed initially for **industrial and natural-gas equipment procurement in Egypt**. It aims to help a company such as EPS analyze Arabic and English tender documents, understand participation risks, identify suitable catalogue products, evaluate commercial options, and prepare draft priced offers.

Rather than replacing procurement specialists, BidLens is designed to **support their decisions with structured data, explainable comparisons, and verifiable document evidence**.

| | |
|---|---|
| **Domain** | Tender analysis, equipment supply, and bid preparation |
| **Primary users** | Tender analysts, technical specialists, and commercial decision-makers |
| **Document languages** | Arabic, English, and mixed Arabic–English |
| **Core principle** | Evidence-backed recommendations with human review |
| **Initial focus** | Egyptian natural-gas equipment tenders |

## The Problem

Preparing an equipment tender bid often involves reviewing lengthy PDF documents, extracting detailed requirements, comparing technical specifications with supplier catalogues, examining payment and contractual terms, and evaluating commercial feasibility. Much of this information is scattered across scanned documents, quotations, purchase orders, and historical records.

BidLens aims to make this workflow more consistent and auditable by connecting **document understanding**, **organizational knowledge**, **product matching**, and **decision support**.

## Planned Capabilities

| Module | Purpose |
|---|---|
| **1. OCR & Document Processing** | Read digital and scanned tenders, offers, and catalogues; preserve Arabic/English content, tables, and source locations. |
| **2. Structured Information Extraction** | Extract tender items, quantities, specifications, payment terms, delivery requirements, penalties, and other commercial conditions. |
| **3. Knowledge Representation, Database & Retrieval** | Organize tenders, revisions, companies, offers, outcomes, and source evidence; enable structured and semantic retrieval. |
| **4. Bid/No-Bid Decision Support** | Assess company-defined participation factors and risks, presenting an explainable recommendation for human approval. |
| **5. Product Matching** | Find catalogue candidates, distinguish mandatory compliance from similarity, and explain technical deviations. |
| **6. Commercial Optimization & Offer Generation** | Compare feasible product–supplier combinations, model commercial scenarios, and prepare draft priced offers. |

## Key Workflows

### A. Live Tender Upload & Document Chat

1. A user uploads a current tender document.
2. The document is validated and processed to extract text, tables, and structured requirements.
3. The knowledge layer stores records and source references, then indexes document chunks for retrieval.
4. The user asks questions about the uploaded tender.
5. The retrieval layer searches **within the authorized document and revision scope**.
6. The chatbot responds using retrieved evidence and identifies the supporting source pages or clauses where available.

**Example questions**

- What are the payment terms and delivery deadlines?
- Which technical specifications are mandatory?
- Where is the penalty clause stated?

### B. Historical Tender Knowledge

Historical records help the system understand what happened in previous tender opportunities:

- **Buyers:** tenders issued, requested requirements, award decisions, and accepted offers when documented.
- **Competitors:** tenders participated in, submitted offers, quoted terms, and known participation outcomes.
- **Outcomes:** `Won`, `Lost`, or `Unknown`, recorded at the relevant offer or tender-participation level and linked to evidence.

A missing award record **does not imply a loss**. Conflicting or uncertain identities and outcomes should be flagged for review instead of silently merged or guessed.

This information can be retrieved as **structured historical evidence** by the Bid/No-Bid Decision Support module. Historical outcome data is not, by itself, a validated prediction of future tender success.

### C. Assisted Bid Preparation

After a tender has been analyzed, BidLens is intended to:

1. Surface relevant commercial conditions and participation risks.
2. Retrieve technically plausible catalogue products.
3. Compare each candidate with tender constraints, including directional requirements such as minimums, maximums, and ranges.
4. Exclude products that breach mandatory conditions and explain remaining deviations.
5. Evaluate commercially feasible combinations using verified quotation and cost inputs.
6. Generate **draft** offer documents for expert verification and approval.

## High-Level System Architecture

```mermaid
flowchart TB
    U[User / Tender Analyst] --> UI[BidLens Interface]
    UI --> DOC[Document Ingestion]
    DOC --> EXT[OCR & Structured Extraction]
    EXT --> KM[Knowledge Management & Entity Resolution]
    KM --> DB[(PostgreSQL + pgvector)]
    KM --> IDX[Chunking & Evidence Indexing]
    IDX --> EMB[Embedding Model]
    EMB --> DB

    UI --> CHAT[Document Chat / RAG]
    CHAT --> RET[Scoped Knowledge Retrieval]
    RET <--> DB
    RET --> CHAT
    CHAT --> UI

    DB --> DEC[Bid / No-Bid Decision Support]
    DB --> MATCH[Product Matching]
    MATCH --> OPT[Commercial Optimization]
    DEC --> OPT
    OPT --> OFFER[Draft Offer Generation]
    OFFER --> REVIEW[Human Review & Approval]
```

*Conceptual diagram. Component boundaries, integration contracts, and deployment choices are subject to implementation and evaluation.*

## Knowledge Base & Data Architecture

The initial database design proposes **PostgreSQL** as the relational system of record, with **pgvector** for embedding storage and vector similarity search. A separate graph database is **not required by the initial design**.

**Database vs. knowledge base:** PostgreSQL is the storage technology; the **knowledge base** is the connected collection of structured records, document evidence, relationships, and provenance made available through the application's services. RAG is the **retrieval-and-generation workflow**, not another database.

### Data to Be Managed

| Data category | Examples |
|---|---|
| **Tender records** | Tender IDs, buyers, dates, statuses, revisions, and requirements |
| **Company profiles** | Buyer and competitor identities, verified identifiers, aliases, and relationships |
| **Historical offers** | Submitting company, tender, quoted products, quantities, prices, and commercial terms |
| **Outcomes and awards** | Known winning/losing outcomes, accepted offers, dates, and supporting evidence |
| **Source documents** | File references, document types, checksums, revisions, access rules, and processing status |
| **Searchable evidence** | Extracted passages, chunks, embeddings, page/section metadata, and source offsets |
| **Review and provenance** | Original values, normalized values, uncertainty flags, reviewer corrections, and evidence links |

### Retrieval Strategy

| Request | Intended approach |
|---|---|
| “Which tenders did Competitor X win?” | Structured queries over verified historical records |
| “What did Buyer Y request in earlier tenders?” | Structured filters, optionally combined with evidence retrieval |
| “What are the delivery conditions in this PDF?” | Document-scoped keyword + semantic retrieval (hybrid RAG) |
| “Which clause supports this answer?” | Source-linked evidence with document/revision/page references |

Retrieval should respect **tender identity, document revision, access permissions, and source provenance**. If evidence is missing or contradictory, the system should say so rather than present unsupported certainty.

## Proposed Technology & Research Directions

These are **candidates or design baselines**, not a finalized or verified production stack.

| Area | Approach under consideration |
|---|---|
| Relational storage | PostgreSQL |
| Vector storage and similarity | pgvector |
| OCR benchmarking | Tesseract OCR, PaddleOCR, EasyOCR |
| Document extraction | Layout/table recovery and schema-constrained extraction |
| Knowledge retrieval | SQL, lexical search, embeddings, and hybrid retrieval |
| Question answering | Retrieval-Augmented Generation with source grounding |
| Technical product matching | Hybrid candidate retrieval and requirement-aware deviation analysis |
| Commercial selection | Greedy baseline, mixed-integer optimization (MILP), and CP-SAT comparison |
| Reviewability | Provenance tracking, validation rules, and human approval |

The final selections should follow testing on permitted company documents, integration constraints, confidentiality requirements, and evaluation results.

## Validation & Evaluation

BidLens is intended to be evaluated **module by module and end to end**, rather than judged only by the fluency of its generated answers.

| Area | Example measures |
|---|---|
| OCR | Character/word error rates, critical-field accuracy, table accuracy |
| Structured extraction | Field-level precision/recall/F1, item completeness, source support |
| Retrieval / RAG | Recall@K, ranking quality, citation support, answer faithfulness |
| Entity resolution | Precision/recall/F1, false merges, unresolved-match handling |
| Bid decision support | Agreement with expert references, missed mandatory-risk checks, explanation usefulness |
| Product matching | Candidate Recall@K, attribute comparison accuracy, ranking quality |
| Commercial evaluation | Constraint feasibility, cost/margin correctness, optimization quality, scenario sensitivity |

**No project-specific performance numbers are claimed until measured.**

## Privacy, Safety & Human Oversight

- Prefer **local document processing** when required by company confidentiality policy.
- Apply access controls so users cannot retrieve unauthorized tenders or company records.
- Preserve source document identifiers, page references, and revision history.
- Keep unverified values, inferred matches, and missing outcomes distinguishable from confirmed facts.
- Treat mandatory technical and contractual restrictions as constraints, not preferences that a high score can override.
- Require human verification of consequential recommendations and draft offers.
- Do not present estimated bid competitiveness as a calibrated win probability without supporting data.

## Development Status

The project is currently in the **research and diagram/design phase**. The team is documenting use cases, data relationships, activity flows, sequence flows, state transitions, and candidate approaches before finalizing implementation details.

### Current design priorities

- [ ] Confirm requirements, document access, and evaluation criteria with the partner company.
- [ ] Finalize database entities, constraints, and provenance rules.
- [ ] Validate live-document and historical-document ingestion workflows.
- [ ] Benchmark OCR and extraction approaches on representative documents.
- [ ] Implement scoped retrieval and evidence-grounded document chat.
- [ ] Evaluate decision support, product matching, and commercial optimization on held-out tenders.
- [ ] Test the integrated workflow with expert reviewers.

### Running the Project

Installation, configuration, service startup, and deployment instructions will be documented once the repository contains a runnable implementation. **No setup commands are provided here because the final application stack and directory structure have not yet been confirmed.**

## Project Documentation

The project's **BidLens Literature Review** provides the research basis, design alternatives, evaluation proposals, and a comparative analysis of related systems. UML design artifacts under development include:

- **Activity diagrams:** Live Tender Upload and Historical Document Upload.
- **Sequence diagrams:** Live Tender Upload and Historical Document Upload.
- **State machine diagrams:** Document Lifecycle and Historical Offer Outcome.

These diagrams describe the intended workflows; implementation details may evolve as interfaces and requirements are validated.

## Scope Notes

- BidLens is a **supplier-side decision-support** system, not an automatic procurement authority.
- A product-retrieval similarity score is **not** an official tender technical score.
- Supplier quotations represent **purchasing costs**, not necessarily customer selling prices.
- Commercial optimization cannot assert verified profit margins without approved revenue and cost inputs.
- Historical `Won`/`Lost` records support analysis; they do not establish a reliable future win probability by themselves.

## Project Team & License

Developed as a **graduation project** for academic research and system design. Team, institution, contribution guidelines, and licensing details can be added once approved by the project owners.

---

<p align="center"><strong>BidLens — Every recommendation should be explainable. Every critical fact should be traceable.</strong></p>
