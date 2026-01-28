import { NextRequest, NextResponse } from 'next/server'
import Anthropic from '@anthropic-ai/sdk'
import { ProposalInput, GeneratedProposal } from '@/types/proposal'
import { AB_POSITIONING, ENGAGEMENT_TYPE_LABELS } from '@/lib/knowledge-base'

const anthropic = new Anthropic()

interface RegenerateSectionRequest {
  input: ProposalInput
  currentProposal: GeneratedProposal
  sectionToRegenerate: string
}

const SECTION_PROMPTS: Record<string, (input: ProposalInput, current: GeneratedProposal) => string> = {
  executiveSummary: (input, current) => `
Regenerate the Executive Summary section for this consulting proposal.

Context:
- Client: ${input.clientContext.clientName}
- Deal: ${input.clientContext.dealName}
- Target: ${input.clientContext.targetCompany}
- Sector: ${input.clientContext.targetSector}
- Engagement Type: ${ENGAGEMENT_TYPE_LABELS[input.clientContext.engagementType]}
- Investment Thesis: ${input.clientContext.investmentThesis}
- Core Objectives: ${input.scopeDefinition.coreObjectives}

Current version (for reference, create something different):
${current.executiveSummary}

Write a new 2-3 paragraph executive summary that:
1. Opens by acknowledging the opportunity and demonstrating understanding
2. Clearly articulates what A/B Consulting will deliver and why it matters
3. Provides a high-level overview of the approach
4. Closes with confidence and a subtle call to action

Return ONLY the executive summary text, no JSON or other formatting.`,

  understandingOfOpportunity: (input, current) => `
Regenerate the Understanding of the Opportunity section.

Context:
- Client: ${input.clientContext.clientName}
- Target: ${input.clientContext.targetCompany}
- Sector: ${input.clientContext.targetSector}
- Investment Thesis: ${input.clientContext.investmentThesis}
- Deal Stage: ${input.clientContext.dealStage}
- Why A/B: ${input.relationshipContext.whyABConsulting}

Current version:
${current.understandingOfOpportunity}

Write a new 3-4 paragraph section that:
1. Restates the investment thesis in our own words (not just parroting)
2. Demonstrates sector knowledge and relevant dynamics
3. Acknowledges specific concerns or risks they may have
4. Shows relevant A/B experience without being boastful

Return ONLY the text, no JSON or other formatting.`,

  projectObjectives: (input, current) => `
Regenerate the Project Objectives section.

Context:
- Core Objectives: ${input.scopeDefinition.coreObjectives}
- Specific Questions: ${input.scopeDefinition.specificQuestions.join('; ')}
- Engagement Type: ${ENGAGEMENT_TYPE_LABELS[input.clientContext.engagementType]}

Current version:
${current.projectObjectives}

Write a clear statement of primary and secondary objectives that:
1. Maps objectives to their key questions
2. Defines what success looks like
3. Is specific and measurable where possible

Return ONLY the text, no JSON or other formatting.`,

  hypotheses: (input, current) => `
Regenerate the Hypotheses section.

Context:
- Investment Thesis: ${input.clientContext.investmentThesis}
- Core Objectives: ${input.scopeDefinition.coreObjectives}
- Specific Questions: ${input.scopeDefinition.specificQuestions.join('; ')}
- Sector: ${input.clientContext.targetSector}

Current hypotheses:
${current.hypotheses.map((h) => `- [${h.priority}] ${h.statement}: ${h.rationale}`).join('\n')}

Generate 4-6 new testable hypotheses. Return as JSON array:
[
  {
    "statement": "Testable hypothesis statement",
    "priority": "high|medium|low",
    "rationale": "Why this matters to the investment decision"
  }
]

Return ONLY the JSON array.`,

  scopeOfWork: (input, current) => `
Regenerate the Scope of Work section.

Context:
- Engagement Type: ${ENGAGEMENT_TYPE_LABELS[input.clientContext.engagementType]}
- Duration: ${input.projectLogistics.duration}
- In Scope: ${input.scopeDefinition.inScope.join('; ')}
- Out of Scope: ${input.scopeDefinition.outOfScope.join('; ')}
- Core Objectives: ${input.scopeDefinition.coreObjectives}

Return as JSON:
{
  "workstreams": [
    {
      "name": "Workstream name",
      "description": "Description",
      "activities": ["Activity 1", "Activity 2"],
      "deliverables": ["Deliverable 1"],
      "duration": "X weeks"
    }
  ],
  "inScope": ["Item 1"],
  "outOfScope": ["Item 1"],
  "assumptions": ["Assumption 1"]
}

Return ONLY the JSON.`,

  methodology: (input, current) => `
Regenerate the Methodology section.

Context:
- Engagement Type: ${ENGAGEMENT_TYPE_LABELS[input.clientContext.engagementType]}
- Primary Research Preferences: ${input.researchPreferences.primaryResearch.join(', ')}
- Secondary Research Preferences: ${input.researchPreferences.secondaryResearch.join(', ')}
- Constraints: ${input.researchPreferences.methodologyConstraints}

Return as JSON:
{
  "primaryResearch": "Description of primary research approach with interview targets",
  "secondaryResearch": "Description of secondary research components",
  "analyticalFrameworks": ["Framework 1", "Framework 2"],
  "justification": "Why this methodology is appropriate for this engagement"
}

Return ONLY the JSON.`,

  researchLogistics: (input, current) => `
Regenerate the Research Logistics section.

Context:
- Start Date: ${input.projectLogistics.startDate}
- Duration: ${input.projectLogistics.duration}
- Key Milestones: ${input.projectLogistics.keyMilestones.join('; ')}
- Decision Timeline: ${input.projectLogistics.decisionTimeline}

Return as JSON:
{
  "timeline": "Overall timeline description",
  "phases": [
    {
      "name": "Phase name",
      "duration": "X days/weeks",
      "activities": ["Activity 1", "Activity 2"]
    }
  ],
  "clientTouchpoints": ["Touchpoint 1", "Touchpoint 2"]
}

Return ONLY the JSON.`,

  deliverables: (input, current) => `
Regenerate the Deliverables section.

Context:
- Deliverable Formats: ${input.projectLogistics.deliverableFormats.join(', ')}
- Engagement Type: ${ENGAGEMENT_TYPE_LABELS[input.clientContext.engagementType]}
- Duration: ${input.projectLogistics.duration}

Return as JSON array:
[
  {
    "name": "Deliverable name",
    "format": "word_memo|powerpoint|excel_model",
    "description": "What this deliverable contains",
    "timing": "When delivered"
  }
]

Return ONLY the JSON array.`,

  teamAndQualifications: (input, current) => `
Regenerate the Team & Qualifications section.

Context:
- Sector: ${input.clientContext.targetSector}
- Engagement Type: ${ENGAGEMENT_TYPE_LABELS[input.clientContext.engagementType]}
- Why A/B: ${input.relationshipContext.whyABConsulting}

Return as JSON:
{
  "teamComposition": [
    {
      "role": "Partner",
      "experience": ["Experience point 1", "Point 2"],
      "hoursAllocated": 40
    }
  ],
  "sectorExpertise": ["Expertise 1", "Expertise 2"],
  "similarEngagements": ["Engagement description 1"]
}

Return ONLY the JSON.`,

  investmentAndTerms: (input, current) => `
Regenerate the Investment & Terms section.

Context:
- Budget Range: ${input.projectLogistics.budgetRange}
- Duration: ${input.projectLogistics.duration}
- Engagement Type: ${ENGAGEMENT_TYPE_LABELS[input.clientContext.engagementType]}

Return as JSON:
{
  "totalFee": 100000,
  "breakdown": [
    {
      "category": "Professional Fees",
      "description": "Description",
      "amount": 75000
    }
  ],
  "expensePolicy": "Expense policy description",
  "paymentTerms": "Payment terms (e.g., 50% upon engagement, 50% upon completion)"
}

Return ONLY the JSON.`,
}

export async function POST(request: NextRequest) {
  try {
    const body: RegenerateSectionRequest = await request.json()
    const { input, currentProposal, sectionToRegenerate } = body

    if (!SECTION_PROMPTS[sectionToRegenerate]) {
      return NextResponse.json(
        { error: `Unknown section: ${sectionToRegenerate}` },
        { status: 400 }
      )
    }

    const sectionPrompt = SECTION_PROMPTS[sectionToRegenerate](input, currentProposal)

    const message = await anthropic.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 4000,
      system: `You are an expert proposal writer for A/B Consulting. ${AB_POSITIONING.firmOverview}

Write in a confident but not arrogant tone. Be specific and avoid generic consulting jargon.`,
      messages: [
        {
          role: 'user',
          content: sectionPrompt,
        },
      ],
    })

    const responseText =
      message.content[0].type === 'text' ? message.content[0].text : ''

    // Create updated proposal
    const updatedProposal = { ...currentProposal, updatedAt: new Date().toISOString() }

    // Handle different section types
    const jsonSections = [
      'hypotheses',
      'scopeOfWork',
      'methodology',
      'researchLogistics',
      'deliverables',
      'teamAndQualifications',
      'investmentAndTerms',
    ]

    if (jsonSections.includes(sectionToRegenerate)) {
      try {
        const jsonMatch = responseText.match(/[\[{][\s\S]*[\]}]/)
        if (jsonMatch) {
          const parsed = JSON.parse(jsonMatch[0])
          ;(updatedProposal as Record<string, unknown>)[sectionToRegenerate] = parsed
        }
      } catch (parseError) {
        console.error('Failed to parse section JSON:', parseError)
        return NextResponse.json(
          { error: 'Failed to regenerate section. Please try again.' },
          { status: 500 }
        )
      }
    } else {
      // Text sections
      ;(updatedProposal as Record<string, unknown>)[sectionToRegenerate] = responseText.trim()
    }

    return NextResponse.json({ success: true, proposal: updatedProposal })
  } catch (error) {
    console.error('Error regenerating section:', error)
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : 'Failed to regenerate section',
      },
      { status: 500 }
    )
  }
}
