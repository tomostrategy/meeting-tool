// Knowledge Base for A/B Consulting Proposal Generation
// Contains gold standard templates, methodology recommendations, and positioning language

import { EngagementType, MethodologyRecommendation } from '@/types/proposal'

// A/B Consulting positioning and value propositions
export const AB_POSITIONING = {
  firmOverview: `A/B Consulting (Studio AB) is a boutique management consulting firm that combines
deep sector expertise with rigorous analytical frameworks to deliver actionable insights for
private equity investors and corporate clients. Our team brings experience from top-tier
consulting firms and operating roles, enabling us to bridge strategy and execution.`,

  valuePropositions: [
    'Deep sector expertise across K-12 education, consumer goods, industrials, and technology',
    'Flexible, senior-led engagement model with direct partner involvement',
    'Proven track record supporting PE diligence and value creation initiatives',
    'Proprietary expert network and research capabilities',
    'Rapid turnaround without sacrificing analytical rigor',
  ],

  differentiators: [
    'Senior-led teams: Every engagement is staffed with experienced professionals, not junior associates learning on the job',
    'Sector depth: Our team has operated and advised within your target sectors, bringing firsthand market knowledge',
    'PE fluency: We understand the investment lens and tailor our work to support deal decisions',
    'Collaborative approach: We work alongside your deal teams, not as a black box vendor',
    'Value-focused: Our insights are designed to inform action, not just fill slides',
  ],
}

// Methodology recommendations by engagement type
export const METHODOLOGY_RECOMMENDATIONS: Record<EngagementType, MethodologyRecommendation> = {
  cdd: {
    engagementType: 'cdd',
    recommended: {
      expertInterviews: {
        min: 15,
        max: 25,
        focus: [
          'Industry experts and former executives',
          'Competitor executives (former)',
          'Channel partners and distributors',
          'Suppliers and vendors',
          'Industry analysts and consultants',
        ],
      },
      customerCalls: {
        min: 5,
        max: 10,
        focus: [
          'Top customers by revenue',
          'Recent churned customers',
          'Customers across different segments',
          'Reference customers provided by target',
        ],
      },
      frameworks: [
        'TAM/SAM/SOM market sizing',
        'Competitive positioning matrix',
        'Customer value analysis',
        'Unit economics validation',
        'Growth driver assessment',
      ],
      secondaryResearch: [
        'Market size and growth analysis',
        'Competitive landscape mapping',
        'Regulatory environment scan',
        'Industry trend analysis',
        'Public company benchmarking',
      ],
    },
    adjustments: {
      tightTimeline:
        'For compressed timelines, we prioritize expert interviews over customer calls and focus secondary research on critical unknowns only.',
      limitedBudget:
        'We can reduce interview counts while maintaining coverage across key stakeholder types, supplementing with targeted secondary research.',
      sectorSpecific:
        'Education sector engagements typically require district administrator interviews and understanding of procurement cycles.',
    },
  },

  growth_strategy: {
    engagementType: 'growth_strategy',
    recommended: {
      expertInterviews: {
        min: 10,
        max: 20,
        focus: [
          'Go-to-market executives',
          'Sales and marketing leaders',
          'Product strategy experts',
          'Channel and partnership specialists',
          'Industry growth advisors',
        ],
      },
      customerCalls: {
        min: 8,
        max: 15,
        focus: [
          'Power users and advocates',
          'Underserved segments',
          'Prospects who did not convert',
          'Customers in target growth segments',
        ],
      },
      frameworks: [
        'Customer segmentation analysis',
        'Market opportunity prioritization',
        'Competitive positioning strategy',
        'Go-to-market optimization',
        'Pricing strategy assessment',
        'Product roadmap alignment',
      ],
      secondaryResearch: [
        'Addressable market analysis',
        'Competitive intelligence',
        'Industry best practices',
        'Case studies from analogous markets',
        'Pricing benchmarking',
      ],
    },
    adjustments: {
      tightTimeline:
        'We focus on quick-win opportunities and existing customer expansion before new market entry.',
      limitedBudget:
        'Emphasis on customer interviews and internal data analysis over extensive expert network usage.',
      sectorSpecific:
        'B2B SaaS growth strategies require focus on expansion revenue, net retention, and product-led growth metrics.',
    },
  },

  market_assessment: {
    engagementType: 'market_assessment',
    recommended: {
      expertInterviews: {
        min: 12,
        max: 20,
        focus: [
          'Industry analysts',
          'Trade association executives',
          'Investment bankers covering the sector',
          'Former executives from key players',
          'Regulatory and policy experts',
        ],
      },
      customerCalls: {
        min: 3,
        max: 8,
        focus: [
          'End users across segments',
          'Buyers in enterprise accounts',
          'Channel partners providing market perspective',
        ],
      },
      frameworks: [
        'Industry structure analysis (Porter\'s Five Forces)',
        'Market segmentation and sizing',
        'Competitive dynamics mapping',
        'Trend and driver analysis',
        'Scenario planning',
      ],
      secondaryResearch: [
        'Comprehensive market sizing',
        'Industry reports and forecasts',
        'Regulatory landscape analysis',
        'Technology trend assessment',
        'M&A activity review',
      ],
    },
    adjustments: {
      tightTimeline:
        'We leverage existing market reports and focus expert interviews on filling specific knowledge gaps.',
      limitedBudget:
        'Greater reliance on secondary research with targeted expert validation.',
      sectorSpecific:
        'Regulated industries require dedicated focus on policy trajectory and compliance requirements.',
    },
  },

  value_creation: {
    engagementType: 'value_creation',
    recommended: {
      expertInterviews: {
        min: 8,
        max: 15,
        focus: [
          'Operating executives with relevant experience',
          'Functional experts (sales, ops, finance)',
          'Industry veterans who have led transformations',
          'Best-in-class operators from adjacent sectors',
        ],
      },
      customerCalls: {
        min: 5,
        max: 12,
        focus: [
          'Strategic accounts for expansion opportunities',
          'At-risk customers for retention insights',
          'New customer segments to validate expansion',
        ],
      },
      frameworks: [
        'Value creation waterfall',
        'Operational improvement assessment',
        'Revenue synergy identification',
        'Cost optimization analysis',
        '100-day plan development',
        'KPI and governance framework',
      ],
      secondaryResearch: [
        'Best practice benchmarking',
        'Comparable company analysis',
        'Industry operational metrics',
        'Technology and tools assessment',
      ],
    },
    adjustments: {
      tightTimeline:
        'We focus on highest-impact initiatives with clear implementation paths and quick wins.',
      limitedBudget:
        'Prioritize internal data analysis and management interviews over external research.',
      sectorSpecific:
        'Portfolio company value creation requires alignment with existing management capabilities and culture.',
    },
  },

  other: {
    engagementType: 'other',
    recommended: {
      expertInterviews: {
        min: 10,
        max: 20,
        focus: [
          'Subject matter experts relevant to the specific question',
          'Industry practitioners',
          'Academic or research experts',
          'Consultants with relevant project experience',
        ],
      },
      customerCalls: {
        min: 5,
        max: 10,
        focus: [
          'Stakeholders relevant to the research question',
          'End users and buyers',
          'Channel partners',
        ],
      },
      frameworks: [
        'Custom analytical framework based on research questions',
        'Hypothesis-driven research design',
        'Structured problem solving',
      ],
      secondaryResearch: [
        'Tailored research based on specific needs',
        'Industry and market analysis',
        'Competitive intelligence',
      ],
    },
    adjustments: {
      tightTimeline: 'Scope will be tailored based on timeline constraints.',
      limitedBudget: 'Research approach will be optimized for budget.',
      sectorSpecific: 'Methodology adjusted based on sector requirements.',
    },
  },
}

// Pricing guidance by engagement type
export const PRICING_GUIDANCE: Record<
  EngagementType,
  {
    typicalRange: { min: number; max: number }
    duration: string
    staffingModel: {
      partnerHours: { min: number; max: number }
      managerHours: { min: number; max: number }
      associateHours: { min: number; max: number }
    }
    expertNetworkBudget: { min: number; max: number }
  }
> = {
  cdd: {
    typicalRange: { min: 75000, max: 150000 },
    duration: '3-4 weeks',
    staffingModel: {
      partnerHours: { min: 30, max: 50 },
      managerHours: { min: 60, max: 100 },
      associateHours: { min: 80, max: 150 },
    },
    expertNetworkBudget: { min: 15000, max: 30000 },
  },
  growth_strategy: {
    typicalRange: { min: 100000, max: 200000 },
    duration: '4-6 weeks',
    staffingModel: {
      partnerHours: { min: 40, max: 70 },
      managerHours: { min: 80, max: 120 },
      associateHours: { min: 120, max: 200 },
    },
    expertNetworkBudget: { min: 10000, max: 25000 },
  },
  market_assessment: {
    typicalRange: { min: 60000, max: 120000 },
    duration: '3-4 weeks',
    staffingModel: {
      partnerHours: { min: 25, max: 40 },
      managerHours: { min: 50, max: 80 },
      associateHours: { min: 80, max: 120 },
    },
    expertNetworkBudget: { min: 12000, max: 25000 },
  },
  value_creation: {
    typicalRange: { min: 80000, max: 175000 },
    duration: '4-8 weeks',
    staffingModel: {
      partnerHours: { min: 35, max: 60 },
      managerHours: { min: 70, max: 120 },
      associateHours: { min: 100, max: 180 },
    },
    expertNetworkBudget: { min: 8000, max: 20000 },
  },
  other: {
    typicalRange: { min: 50000, max: 150000 },
    duration: '2-6 weeks',
    staffingModel: {
      partnerHours: { min: 20, max: 50 },
      managerHours: { min: 40, max: 100 },
      associateHours: { min: 60, max: 150 },
    },
    expertNetworkBudget: { min: 5000, max: 25000 },
  },
}

// Standard proposal section templates
export const SECTION_TEMPLATES = {
  executiveSummary: {
    structure: [
      'Opening: Acknowledge the opportunity and demonstrate understanding',
      'Core value: What A/B will deliver and why it matters to the client',
      'Approach overview: High-level summary of methodology',
      'Closing: Confidence statement and call to action',
    ],
    tone: 'Confident but not arrogant. Client-focused. Demonstrates deep understanding.',
    length: '2-3 paragraphs, approximately 200-300 words',
  },

  understandingOfOpportunity: {
    structure: [
      'Restate the investment thesis in our words',
      'Acknowledge the strategic rationale',
      'Reference relevant sector dynamics',
      'Identify key risks or questions to address',
      'Demonstrate relevant experience',
    ],
    tone: 'Insightful, showing we understand their perspective. Not just parroting back their words.',
    length: '3-4 paragraphs, approximately 300-400 words',
  },

  methodology: {
    structure: [
      'Primary research approach with specific interview targets',
      'Secondary research components',
      'Analytical frameworks to be applied',
      'Justification tied to their specific questions',
    ],
    tone: 'Methodical and thorough. Shows rigor without being academic.',
    length: 'Varies by complexity, typically 400-600 words',
  },
}

// Gold standard proposal examples (sanitized)
export const GOLD_STANDARD_EXAMPLES = [
  {
    id: 'cdd-edtech-example',
    engagementType: 'cdd' as EngagementType,
    sector: 'K-12 EdTech',
    description: 'Commercial due diligence for PE acquisition of K-12 learning platform',
    executiveSummary: `We understand that [Client] is evaluating an investment in [Target], a leading
provider of supplemental learning solutions to the K-12 market. This engagement represents an
opportunity to gain exposure to the growing demand for personalized learning tools, driven by
persistent achievement gaps and increasing district investment in technology-enabled instruction.

A/B Consulting proposes to conduct a comprehensive commercial due diligence engagement to validate
[Target]'s market position, competitive differentiation, and growth trajectory. Our work will focus
on the key questions you've identified: market size and growth dynamics, competitive sustainability,
customer retention drivers, and expansion opportunities.

Our team brings deep experience in the education sector, having supported multiple transactions and
growth strategy engagements for EdTech companies. We understand the unique dynamics of selling to
school districts, the impact of funding cycles, and the evolving competitive landscape.`,

    hypotheses: [
      {
        statement: 'The supplemental learning market is growing at 10-15% annually, driven by federal funding and achievement gap concerns',
        priority: 'high' as const,
        rationale: 'Validates the market tailwind underlying the investment thesis',
      },
      {
        statement: 'Target\'s high customer retention (>90%) reflects genuine product differentiation rather than switching costs',
        priority: 'high' as const,
        rationale: 'Critical for assessing sustainable competitive advantage',
      },
      {
        statement: 'There is significant whitespace opportunity in adjacent grade levels and subject areas',
        priority: 'medium' as const,
        rationale: 'Important for growth plan validation',
      },
    ],
  },

  {
    id: 'growth-strategy-consumer',
    engagementType: 'growth_strategy' as EngagementType,
    sector: 'Consumer Products',
    description: 'Growth strategy for DTC consumer brand expansion',
    executiveSummary: `[Client] has built a compelling direct-to-consumer brand with strong unit economics
and passionate customer loyalty. The question now is how to scale from a $50M business to $200M+
while maintaining the brand equity and customer experience that drove initial success.

A/B Consulting proposes to develop a comprehensive growth strategy addressing three core questions:
Where should [Client] focus its expansion efforts (channels, categories, geographies)? What
operational capabilities are required to support scale? And how should the organization evolve
to execute on this growth?

Our approach combines customer insight development, market opportunity sizing, and operational
assessment to deliver an actionable roadmap with clear priorities and sequencing.`,

    hypotheses: [
      {
        statement: 'Wholesale/retail channel expansion can 3x addressable market while maintaining 50%+ gross margins',
        priority: 'high' as const,
        rationale: 'Tests the viability of the primary growth vector',
      },
      {
        statement: 'Category extension into adjacent products can leverage existing customer relationships',
        priority: 'medium' as const,
        rationale: 'Validates expansion revenue opportunity',
      },
    ],
  },

  {
    id: 'market-assessment-industrials',
    engagementType: 'market_assessment' as EngagementType,
    sector: 'Industrials',
    description: 'Market assessment for industrial services consolidation play',
    executiveSummary: `[Client] is evaluating the industrial maintenance services market as a potential
platform investment thesis. The market appears fragmented with opportunities for consolidation,
but key questions remain around market structure, competitive dynamics, and value creation potential.

A/B Consulting proposes to conduct a comprehensive market assessment that maps the competitive
landscape, sizes the addressable market by segment, identifies the most attractive sub-sectors
for a buy-and-build strategy, and develops preliminary investment criteria for platform and
add-on acquisitions.

Our team has deep experience in industrial services, having advised on multiple transactions
and growth initiatives across facilities services, maintenance, and specialty contracting.`,

    hypotheses: [
      {
        statement: 'The market is more fragmented than it appears, with top 10 players holding <20% share',
        priority: 'high' as const,
        rationale: 'Validates consolidation opportunity',
      },
      {
        statement: 'Technology-enabled service delivery creates meaningful differentiation and pricing power',
        priority: 'medium' as const,
        rationale: 'Important for value creation thesis',
      },
    ],
  },
]

// Engagement type display names
export const ENGAGEMENT_TYPE_LABELS: Record<EngagementType, string> = {
  cdd: 'Commercial Due Diligence',
  growth_strategy: 'Growth Strategy',
  market_assessment: 'Market Assessment',
  value_creation: 'Value Creation',
  other: 'Custom Engagement',
}

// Deal stage descriptions
export const DEAL_STAGE_CONTEXT: Record<
  string,
  { urgency: string; focus: string; deliverableStyle: string }
> = {
  early_evaluation: {
    urgency: 'Moderate - typically 4-6 weeks of runway',
    focus: 'High-level market validation and quick assessment of key risks',
    deliverableStyle: 'Concise memo format with clear go/no-go guidance',
  },
  post_loi: {
    urgency: 'Higher - typically 3-4 weeks to exclusivity decision',
    focus: 'Deep dive on critical questions identified during preliminary review',
    deliverableStyle: 'Comprehensive analysis with clear recommendation',
  },
  exclusivity: {
    urgency: 'High - confirmatory diligence within 2-3 weeks',
    focus: 'Validation of prior findings and resolution of any open items',
    deliverableStyle: 'Focused deliverable addressing specific open questions',
  },
  post_close: {
    urgency: 'Flexible - aligned with value creation timeline',
    focus: 'Operational improvement and growth initiative support',
    deliverableStyle: 'Action-oriented recommendations with implementation roadmap',
  },
}
