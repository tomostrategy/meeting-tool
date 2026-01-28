import { NextRequest, NextResponse } from 'next/server'
import Anthropic from '@anthropic-ai/sdk'
import { v4 as uuidv4 } from 'uuid'
import { ProposalInput, GeneratedProposal, EngagementType } from '@/types/proposal'
import {
  AB_POSITIONING,
  METHODOLOGY_RECOMMENDATIONS,
  PRICING_GUIDANCE,
  GOLD_STANDARD_EXAMPLES,
  ENGAGEMENT_TYPE_LABELS,
  DEAL_STAGE_CONTEXT,
} from '@/lib/knowledge-base'

const anthropic = new Anthropic()

function buildSystemPrompt(): string {
  return `You are an expert proposal writer for A/B Consulting (Studio AB), a boutique management consulting firm specializing in commercial due diligence, growth strategy, and market assessment for private equity firms and their portfolio companies.

## About A/B Consulting
${AB_POSITIONING.firmOverview}

## Key Value Propositions
${AB_POSITIONING.valuePropositions.map((v) => `- ${v}`).join('\n')}

## Differentiators
${AB_POSITIONING.differentiators.map((d) => `- ${d}`).join('\n')}

## Writing Style Guidelines
1. Be confident but not arrogant - demonstrate expertise without being condescending
2. Focus on the client's perspective and needs, not just our capabilities
3. Use specific, concrete language rather than generic consulting jargon
4. Frame insights as hypotheses to be tested, showing intellectual rigor
5. Quantify where possible (interview counts, timeline, market sizes)
6. Connect methodology choices to the specific questions being answered
7. Avoid buzzwords and empty phrases like "leverage synergies" or "best-in-class solutions"
8. Write in active voice with clear, direct sentences
9. Show deep understanding of the client's industry and situation
10. Be realistic about what can be accomplished - don't overpromise

## Gold Standard Examples
Here are examples of high-quality proposal sections for reference:

${GOLD_STANDARD_EXAMPLES.map((ex) => `### ${ex.sector} - ${ex.engagementType}
Executive Summary:
${ex.executiveSummary}

Sample Hypotheses:
${ex.hypotheses.map((h) => `- [${h.priority.toUpperCase()}] ${h.statement}`).join('\n')}`).join('\n\n')}

When generating proposals, output valid JSON that matches the exact structure specified. Do not include any text outside the JSON.`
}

function buildUserPrompt(input: ProposalInput): string {
  const engagementType = input.clientContext.engagementType
  const methodology = METHODOLOGY_RECOMMENDATIONS[engagementType]
  const pricing = PRICING_GUIDANCE[engagementType]
  const dealStageInfo = DEAL_STAGE_CONTEXT[input.clientContext.dealStage]
  const engagementLabel = ENGAGEMENT_TYPE_LABELS[engagementType]

  return `Generate a comprehensive consulting proposal based on the following inputs. Return ONLY valid JSON matching the specified structure.

## Client Context
- Client: ${input.clientContext.clientName}
- Deal Name: ${input.clientContext.dealName}
- Target Company: ${input.clientContext.targetCompany}
- Target Sector: ${input.clientContext.targetSector}
- Engagement Type: ${engagementLabel}
- Deal Stage: ${input.clientContext.dealStage.replace('_', ' ')}
- Investment Thesis: ${input.clientContext.investmentThesis}

## Deal Stage Context
- Urgency Level: ${dealStageInfo.urgency}
- Typical Focus: ${dealStageInfo.focus}
- Deliverable Style: ${dealStageInfo.deliverableStyle}

## Scope Definition
- Core Objectives: ${input.scopeDefinition.coreObjectives}
- Specific Questions: ${input.scopeDefinition.specificQuestions.length > 0 ? input.scopeDefinition.specificQuestions.join('; ') : 'Not specified'}
- In Scope: ${input.scopeDefinition.inScope.length > 0 ? input.scopeDefinition.inScope.join('; ') : 'To be defined'}
- Out of Scope: ${input.scopeDefinition.outOfScope.length > 0 ? input.scopeDefinition.outOfScope.join('; ') : 'To be defined'}
- Sector Constraints: ${input.scopeDefinition.sectorConstraints || 'None specified'}

## Research Preferences
- Primary Research: ${input.researchPreferences.primaryResearch.length > 0 ? input.researchPreferences.primaryResearch.join(', ') : 'Standard approach'}
- Secondary Research: ${input.researchPreferences.secondaryResearch.length > 0 ? input.researchPreferences.secondaryResearch.join(', ') : 'Standard approach'}
- Methodology Constraints: ${input.researchPreferences.methodologyConstraints || 'None'}

## Methodology Recommendations for ${engagementLabel}
- Expert Interviews: ${methodology.recommended.expertInterviews.min}-${methodology.recommended.expertInterviews.max} interviews
  Focus areas: ${methodology.recommended.expertInterviews.focus.join(', ')}
- Customer Calls: ${methodology.recommended.customerCalls.min}-${methodology.recommended.customerCalls.max} calls
  Focus areas: ${methodology.recommended.customerCalls.focus.join(', ')}
- Recommended Frameworks: ${methodology.recommended.frameworks.join(', ')}
- Secondary Research: ${methodology.recommended.secondaryResearch.join(', ')}

## Project Logistics
- Start Date: ${input.projectLogistics.startDate || 'Flexible'}
- Duration: ${input.projectLogistics.duration || pricing.duration}
- Key Milestones: ${input.projectLogistics.keyMilestones.length > 0 ? input.projectLogistics.keyMilestones.join('; ') : 'Standard milestones'}
- Budget Range: ${input.projectLogistics.budgetRange || `$${pricing.typicalRange.min.toLocaleString()}-$${pricing.typicalRange.max.toLocaleString()}`}
- Deliverable Formats: ${input.projectLogistics.deliverableFormats.join(', ')}
- Decision Timeline: ${input.projectLogistics.decisionTimeline || 'Not specified'}

## Relationship Context
- Why A/B Consulting: ${input.relationshipContext.whyABConsulting || 'Not specified'}
- Referral Source: ${input.relationshipContext.referralSource || 'Not specified'}
- Key Stakeholders: ${input.relationshipContext.keyStakeholders.length > 0 ? input.relationshipContext.keyStakeholders.join(', ') : 'Not specified'}
- Evaluation Criteria: ${input.relationshipContext.evaluationCriteria || 'Not specified'}

## Pricing Guidance
- Typical Range: $${pricing.typicalRange.min.toLocaleString()}-$${pricing.typicalRange.max.toLocaleString()}
- Duration: ${pricing.duration}
- Partner Hours: ${pricing.staffingModel.partnerHours.min}-${pricing.staffingModel.partnerHours.max}
- Manager Hours: ${pricing.staffingModel.managerHours.min}-${pricing.staffingModel.managerHours.max}
- Associate Hours: ${pricing.staffingModel.associateHours.min}-${pricing.staffingModel.associateHours.max}
- Expert Network Budget: $${pricing.expertNetworkBudget.min.toLocaleString()}-$${pricing.expertNetworkBudget.max.toLocaleString()}

${input.uploadedDocuments.length > 0 ? `## Uploaded Documents
${input.uploadedDocuments.map((doc) => `- ${doc.name} (${doc.type}): ${doc.content.substring(0, 500)}...`).join('\n')}` : ''}

Generate a proposal with the following JSON structure:
{
  "executiveSummary": "2-3 paragraphs demonstrating deep understanding and clear value proposition",
  "understandingOfOpportunity": "3-4 paragraphs restating their thesis and showing sector knowledge",
  "projectObjectives": "Clear statement of primary and secondary objectives with success criteria",
  "hypotheses": [
    {
      "statement": "Testable hypothesis statement",
      "priority": "high|medium|low",
      "rationale": "Why this hypothesis matters"
    }
  ],
  "scopeOfWork": {
    "workstreams": [
      {
        "name": "Workstream name",
        "description": "What this workstream covers",
        "activities": ["Activity 1", "Activity 2"],
        "deliverables": ["Deliverable 1"],
        "duration": "X weeks"
      }
    ],
    "inScope": ["Item 1", "Item 2"],
    "outOfScope": ["Item 1", "Item 2"],
    "assumptions": ["Assumption 1", "Assumption 2"]
  },
  "methodology": {
    "primaryResearch": "Description of primary research approach",
    "secondaryResearch": "Description of secondary research",
    "analyticalFrameworks": ["Framework 1", "Framework 2"],
    "justification": "Why this methodology is appropriate"
  },
  "researchLogistics": {
    "timeline": "Overall timeline description",
    "phases": [
      {
        "name": "Phase name",
        "duration": "X days/weeks",
        "activities": ["Activity 1", "Activity 2"]
      }
    ],
    "clientTouchpoints": ["Kickoff call", "Weekly updates", "Final presentation"]
  },
  "deliverables": [
    {
      "name": "Deliverable name",
      "format": "word_memo|powerpoint|excel_model",
      "description": "What this deliverable contains",
      "timing": "When delivered"
    }
  ],
  "teamAndQualifications": {
    "teamComposition": [
      {
        "role": "Partner",
        "experience": ["Relevant experience point 1", "Point 2"],
        "hoursAllocated": 40
      }
    ],
    "sectorExpertise": ["Expertise area 1", "Expertise area 2"],
    "similarEngagements": ["Engagement description 1", "Engagement description 2"]
  },
  "investmentAndTerms": {
    "totalFee": 100000,
    "breakdown": [
      {
        "category": "Professional Fees",
        "description": "Description",
        "amount": 75000
      }
    ],
    "expensePolicy": "Expense policy description",
    "paymentTerms": "Payment terms description"
  }
}

Important:
- Generate 4-6 testable hypotheses prioritized by importance
- Create 3-5 logical workstreams
- Include 3-4 project phases
- Propose a realistic fee based on scope and pricing guidance
- Make all content specific to this client and situation, not generic
- Return ONLY the JSON, no other text`
}

export async function POST(request: NextRequest) {
  try {
    const input: ProposalInput = await request.json()

    if (!input.clientContext.clientName) {
      return NextResponse.json(
        { error: 'Client name is required' },
        { status: 400 }
      )
    }

    const systemPrompt = buildSystemPrompt()
    const userPrompt = buildUserPrompt(input)

    const message = await anthropic.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 8000,
      system: systemPrompt,
      messages: [
        {
          role: 'user',
          content: userPrompt,
        },
      ],
    })

    const responseText =
      message.content[0].type === 'text' ? message.content[0].text : ''

    // Parse the JSON response
    let proposalData
    try {
      // Try to extract JSON from the response
      const jsonMatch = responseText.match(/\{[\s\S]*\}/)
      if (jsonMatch) {
        proposalData = JSON.parse(jsonMatch[0])
      } else {
        throw new Error('No JSON found in response')
      }
    } catch (parseError) {
      console.error('Failed to parse proposal JSON:', parseError)
      console.error('Raw response:', responseText)
      return NextResponse.json(
        { error: 'Failed to parse generated proposal. Please try again.' },
        { status: 500 }
      )
    }

    // Construct the full proposal object
    const proposal: GeneratedProposal = {
      id: uuidv4(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      input,
      executiveSummary: proposalData.executiveSummary || '',
      understandingOfOpportunity: proposalData.understandingOfOpportunity || '',
      projectObjectives: proposalData.projectObjectives || '',
      hypotheses: proposalData.hypotheses || [],
      scopeOfWork: proposalData.scopeOfWork || {
        workstreams: [],
        inScope: [],
        outOfScope: [],
        assumptions: [],
      },
      methodology: proposalData.methodology || {
        primaryResearch: '',
        secondaryResearch: '',
        analyticalFrameworks: [],
        justification: '',
      },
      researchLogistics: proposalData.researchLogistics || {
        timeline: '',
        phases: [],
        clientTouchpoints: [],
      },
      deliverables: proposalData.deliverables || [],
      teamAndQualifications: proposalData.teamAndQualifications || {
        teamComposition: [],
        sectorExpertise: [],
        similarEngagements: [],
      },
      investmentAndTerms: proposalData.investmentAndTerms || {
        totalFee: 0,
        breakdown: [],
        expensePolicy: '',
        paymentTerms: '',
      },
    }

    return NextResponse.json({ success: true, proposal })
  } catch (error) {
    console.error('Error generating proposal:', error)
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : 'Failed to generate proposal',
      },
      { status: 500 }
    )
  }
}
