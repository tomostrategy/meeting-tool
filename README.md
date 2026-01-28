# A/B Consulting Proposal Development Tool

An AI-powered web application that enables A/B Consulting to generate high-quality consulting proposals with minimal iteration needed after initial prompting.

## Features

### Core Functionality

- **Structured Input Form**: Multi-step form capturing all client/deal context including:
  - Client & Deal Context (client name, target company, engagement type, investment thesis)
  - Scope Definition (objectives, specific questions, in/out of scope items)
  - Research Preferences (primary & secondary research methods)
  - Project Logistics (timeline, budget, deliverable formats)
  - Relationship Context (referral source, key stakeholders, evaluation criteria)
  - Supporting Documents (file upload for CIM, RFP, transcripts)

- **AI-Powered Proposal Generation**: Leverages Claude to generate comprehensive proposals including:
  - Executive Summary
  - Understanding of the Opportunity
  - Project Objectives
  - Testable Hypotheses
  - Scope of Work with Workstreams
  - Methodology & Approach
  - Research Logistics & Timeline
  - Deliverables
  - Team & Qualifications
  - Investment & Terms

- **Knowledge Base Integration**: Built-in gold standard templates and methodology recommendations for:
  - Commercial Due Diligence (CDD)
  - Growth Strategy
  - Market Assessment
  - Value Creation

- **Section Regeneration**: Ability to regenerate individual proposal sections

- **Word Document Export**: Professional-quality .docx export with proper formatting

- **Inline Editing**: Click-to-edit functionality for fine-tuning generated content

## Tech Stack

- **Frontend**: Next.js 14 with TypeScript
- **Styling**: Tailwind CSS
- **AI**: Anthropic Claude API
- **Document Generation**: docx library
- **Icons**: Lucide React

## Getting Started

### Prerequisites

- Node.js 18.x or higher
- npm or yarn
- Anthropic API key

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd meeting-tool
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
```bash
cp .env.example .env.local
```

4. Add your Anthropic API key to `.env.local`:
```
ANTHROPIC_API_KEY=your_api_key_here
```

5. Run the development server:
```bash
npm run dev
```

6. Open [http://localhost:3000](http://localhost:3000) in your browser.

### Production Build

```bash
npm run build
npm run start
```

## Usage

1. **Fill Out the Form**: Navigate through the 6-step form to provide context about the client, deal, scope, research preferences, logistics, and any supporting documents.

2. **Generate Proposal**: Click "Generate Proposal" to have AI create a comprehensive proposal based on your inputs.

3. **Review & Edit**: Review the generated proposal in the preview interface. Click on any text section to edit inline.

4. **Regenerate Sections**: Use the refresh icon on any section to regenerate just that portion with a different approach.

5. **Export**: Download the final proposal as a professionally formatted Word document.

## Project Structure

```
meeting-tool/
├── app/
│   ├── api/
│   │   ├── generate-proposal/   # Main proposal generation endpoint
│   │   ├── regenerate-section/  # Section regeneration endpoint
│   │   └── export-word/         # Word document export endpoint
│   ├── globals.css              # Global styles and Tailwind
│   ├── layout.tsx               # Root layout
│   └── page.tsx                 # Main application page
├── components/
│   ├── Header.tsx               # Application header
│   ├── ProposalForm.tsx         # Multi-step input form
│   └── ProposalPreview.tsx      # Proposal preview and editing
├── lib/
│   └── knowledge-base.ts        # Templates, methodology, pricing guidance
├── types/
│   └── proposal.ts              # TypeScript type definitions
└── package.json
```

## API Endpoints

### POST /api/generate-proposal
Generates a complete proposal from input data.

### POST /api/regenerate-section
Regenerates a specific section of an existing proposal.

### POST /api/export-word
Exports a proposal to a Word document.

## Methodology Recommendations

The tool includes built-in methodology recommendations based on engagement type:

| Engagement Type | Expert Interviews | Customer Calls | Duration | Fee Range |
|----------------|-------------------|----------------|----------|-----------|
| CDD | 15-25 | 5-10 | 3-4 weeks | $75K-$150K |
| Growth Strategy | 10-20 | 8-15 | 4-6 weeks | $100K-$200K |
| Market Assessment | 12-20 | 3-8 | 3-4 weeks | $60K-$120K |
| Value Creation | 8-15 | 5-12 | 4-8 weeks | $80K-$175K |

## Success Criteria

- Generate first draft proposals in <5 minutes
- Require <30% manual editing to be client-ready
- Methodology recommendations appropriate for 90%+ of use cases
- Support 75%+ AI-led proposal drafting

## Future Enhancements (Phase 2)

- [ ] PowerPoint export
- [ ] CIM/document parsing for auto-population
- [ ] HubSpot integration for deal context
- [ ] Meeting transcript integration (Granola/Otter)
- [ ] Proposal win tracking and feedback loop
- [ ] Template management

## License

Proprietary - A/B Consulting
