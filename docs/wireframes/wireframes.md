# Wireframes

## 1. Landing Page

```text
┌────────────────────────────────────────────────────────────┐
│ AI Document Reviewer                         Sign in  Start │
├────────────────────────────────────────────────────────────┤
│                                                            │
│  Review documents with grounded AI                         │
│  Upload, summarize, ask questions, compare versions,       │
│  and generate structured review reports.                   │
│                                                            │
│  [Get started] [View architecture]                         │
│                                                            │
│  ┌──────────────┐ ┌──────────────┐ ┌──────────────┐        │
│  │ Summaries    │ │ Risk review  │ │ Document chat│        │
│  └──────────────┘ └──────────────┘ └──────────────┘        │
└────────────────────────────────────────────────────────────┘
```

## 2. Login / Signup

```text
┌──────────────────────────────────────────┐
│ AI Document Reviewer                     │
├──────────────────────────────────────────┤
│              Welcome back                │
│  ┌────────────────────────────────────┐  │
│  │ Email                              │  │
│  │ Password                           │  │
│  │ [ Sign in ]                        │  │
│  │ Create account / Already have one  │  │
│  └────────────────────────────────────┘  │
└──────────────────────────────────────────┘
```

## 3. Dashboard

```text
┌────────────┬───────────────────────────────────────────────┐
│ Sidebar    │ Dashboard                         user@email  │
│ Dashboard  ├───────────────────────────────────────────────┤
│ Upload     │ [Upload document] [Run comparison]            │
│ Documents  │                                               │
│ Settings   │ Stats: Total | Processing | Reviewed | Errors │
│            │                                               │
│            │ ┌────────┐ ┌────────┐ ┌────────┐              │
│            │ │ Doc A  │ │ Doc B  │ │ Doc C  │              │
│            │ │ Badge  │ │ Badge  │ │ Badge  │              │
│            │ └────────┘ └────────┘ └────────┘              │
└────────────┴───────────────────────────────────────────────┘
```

## 4. Upload Document Page

```text
┌────────────┬───────────────────────────────────────────────┐
│ Sidebar    │ Upload Document                              │
├────────────┼───────────────────────────────────────────────┤
│            │ ┌───────────────────────────────────────────┐ │
│            │ │ Drop PDF, DOCX, or TXT here               │ │
│            │ │ Selected file details                     │ │
│            │ │ [Choose file] [Upload]                    │ │
│            │ └───────────────────────────────────────────┘ │
│            │ Recent uploads                               │
└────────────┴───────────────────────────────────────────────┘
```

## 5. Document Review Page

```text
┌────────────┬───────────────────────────────────────────────┐
│ Sidebar    │ Contract.pdf                         Reviewed │
├────────────┼───────────────────────────────────────────────┤
│            │ [Process] [Summarize] [Run Review] [Report]   │
│            │                                               │
│            │ ┌──────── Summary ────────┐ ┌──── Confidence ┐│
│            │ │ Generated summary       │ │ 82%            ││
│            │ └─────────────────────────┘ └────────────────┘│
│            │ Risks | Missing | Suggestions | Clauses        │
└────────────┴───────────────────────────────────────────────┘
```

## 6. AI Chat with Document Page

```text
┌────────────┬───────────────────────────────────────────────┐
│ Sidebar    │ Chat with Contract.pdf                        │
├────────────┼───────────────────────────────────────────────┤
│            │ Assistant: Ask me about the document.          │
│            │ User: What are the renewal terms?              │
│            │ Assistant: Based on section...                 │
│            │ Sources: chunk 4, chunk 8                      │
│            │                                               │
│            │ [Ask about this document................] [↑]  │
└────────────┴───────────────────────────────────────────────┘
```

## 7. Review Report Page

```text
┌────────────┬───────────────────────────────────────────────┐
│ Sidebar    │ Review Report                    [Download]   │
├────────────┼───────────────────────────────────────────────┤
│            │ Report preview                                │
│            │ - Summary                                     │
│            │ - Key points                                  │
│            │ - Risks                                       │
│            │ - Recommendations                             │
│            │ - Disclaimer                                  │
└────────────┴───────────────────────────────────────────────┘
```

## 8. Settings / API Key Page

```text
┌────────────┬───────────────────────────────────────────────┐
│ Sidebar    │ Settings                                      │
├────────────┼───────────────────────────────────────────────┤
│            │ Firebase configuration status                  │
│            │ Gemini API key configured on server            │
│            │ RAG service URL                                │
│            │ Local setup checklist                          │
└────────────┴───────────────────────────────────────────────┘
```

