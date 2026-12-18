---
name: resume-assistant
description: AI-powered clawbot skill for resume & CV polishing, job customization, multi-format export, and professional scoring.
---
# 📝 Resume / CV Assistant

> AI-powered clawbot skill for resume & CV polishing, job customization, multi-format export, and professional scoring.
**Version:** 1.0.0 · **License:** MIT · **Repository:** [github.com/Wscats/resume-assistant](https://github.com/Wscats/resume-assistant)

---

## Overview

Resume / CV Assistant is a clawbot skill that helps job seekers create, refine, and optimize their resumes and CVs, with comprehensive checklist review, scoring, and multi-format export.

---

## Usage in AI Agent

### 💬 Natural Language (Recommended)

Simply describe what you need — the assistant understands intent and routes to the right workflow:

| You say | Assistant does |
|---------|---------------|
| "Create a resume for [role]" | Asks for your background → builds a tailored resume |
| "Polish / Fix / Improve my resume" | Runs 40+ checklist review → returns polished version |
| "Optimize for ATS" | Checks ATS compatibility → optimizes keywords & format |
| "Tailor for this JD: ..." | Analyzes JD → gap analysis → customized resume |
| "Convert to PDF / Word / ..." | Exports to chosen format with professional template |
| "Score / Rate / Evaluate my resume" | 100-point scoring → strengths & improvement plan |
| "Here's my resume, help?" | Scores first → suggests next steps |

### Slash Commands

Use `/resume polish`, `/resume customize`, `/resume export`, `/resume score` for precise control in a clawbot conversation.

### Integration in AI Agent Frameworks

Register this project as a skill in your AI Agent. When handling resume-related requests, prompt files are loaded in this order:

1. `prompts/system.md` — Persona & quality standards (loaded first)
2. `prompts/<command>.md` — Load per command: specific instructions
3. `templates/<style>.md` — Load on demand (export command only)

Build the complete prompt by combining `system.md` + `prompts/{command}.md` into the LLM system message, with the resume content as the user message. Optional parameters (e.g. `language`) can be appended to the user message.

### Command Routing

The AI Agent routes user requests to the correct command based on intent detection:

- **polish/improve/fix** → `polish.md`
- **job/apply/match** → `customize.md`
- **export/download/convert** → `export.md`
- **score/rate/evaluate** → `score.md`

### Argument Validation

Validate arguments before invocation, referencing `skill.json`: check required fields, enum constraints, apply defaults, and enforce `max_resume_length` (10,000 chars).

---

## Commands

### `/resume polish`

Run a **40+ item checklist** across 8 categories and get a fully improved resume.

| Name | Type | Required | Default | Description |
|------|------|----------|---------|-------------|
| `resume_content` | string | ✅ | — | Resume text (plain text or Markdown) |
| `language` | string | — | `en` | `en` for English, `zh` for Chinese |

**What you get:** ✅/❌/⚠️ checklist results, polished resume with strong action verbs and quantified results, change summary by priority (🔴 Critical → 🟡 Major → 🟢 Minor → 💡 Suggestion), action verb reference table and quantification guide.

---

### `/resume customize`

Tailor your resume for a **specific job posting** with gap analysis and keyword optimization.

| Name | Type | Required | Default | Description |
|------|------|----------|---------|-------------|
| `resume_content` | string | ✅ | — | Resume text |
| `job_description` | string | ✅ | — | Target job description or job title |
| `language` | string | — | `en` | `en` for English, `zh` for Chinese |

**What you get:** JD breakdown, gap analysis matrix, customized resume with keywords integrated, keyword coverage report (before vs. after), cover letter talking points + interview prep notes.

---

### `/resume export`

Convert your resume to **Word, Markdown, HTML, LaTeX, or PDF** with professional templates.

| Name | Type | Required | Default | Description |
|------|------|----------|---------|-------------|
| `resume_content` | string | ✅ | — | Resume text (Markdown preferred) |
| `format` | string | ✅ | — | `word` \| `markdown` \| `html` \| `latex` \| `pdf` |
| `template` | string | — | `professional` | `professional` \| `modern` \| `minimal` \| `academic` |

**Templates:** `professional` (classic corporate), `modern` (tech/startup), `minimal` (senior professionals), `academic` (faculty/research).

**Export details:** HTML (self-contained with embedded CSS, 4 themes, print optimized), LaTeX (XeLaTeX + CJK support), Word (Pandoc-optimized), PDF (A4 print-optimized), Markdown (version-control friendly).

---

### `/resume score`

Get a **100-point professional evaluation** with specific improvement suggestions.

| Name | Type | Required | Default | Description |
|------|------|----------|---------|-------------|
| `resume_content` | string | ✅ | — | Resume text |
| `target_role` | string | — | — | Target role for fit assessment |
| `language` | string | — | `en` | `en` for English, `zh` for Chinese |

**Scoring dimensions (100 points):** Content Quality (30), Structure & Formatting (25), Language & Grammar (20), ATS Optimization (15), Impact & Impression (10).

**Grade scale:** A+ (95-100) → A (90-94) → B+ (85-89) → B (80-84) → C+ (75-79) → C (70-74) → D (60-69) → F (<60).

**What you get:** Score breakdown with per-dimension justification, top 3 strengths, priority-ranked improvements with Before → After rewrites, role fit assessment (if target_role provided), 5-step action plan.

---

## Recommended Workflow

1. **Score** — Know where you stand (`/resume score`)
2. **Polish** — Fix all issues (`/resume polish`)
3. **Customize** — Tailor per application (`/resume customize`)
4. **Export** — Generate final files (`/resume export`)
5. **Score again** — Verify improvement

**Tips:** Start with score to understand baseline; polish before customizing; customize separately for each application; export last; use Markdown as working format.

---

## Language Support

| Language | Code | Features |
|----------|------|----------|
| English | `en` | Full support, US/UK conventions |
| Chinese | `zh` | Full support, 中英文混排规范, CJK export |

---

## Configuration

| Key | Value | Description |
|-----|-------|-------------|
| `max_resume_length` | 10,000 chars | Maximum input length |
| `supported_languages` | `en`, `zh` | Available languages |
| `supported_export_formats` | word, markdown, html, latex, pdf | Available export formats |
