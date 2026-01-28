import { NextRequest, NextResponse } from 'next/server'
import {
  Document,
  Packer,
  Paragraph,
  TextRun,
  HeadingLevel,
  AlignmentType,
  BorderStyle,
  Table,
  TableRow,
  TableCell,
  WidthType,
  ShadingType,
  convertInchesToTwip,
} from 'docx'
import { GeneratedProposal, ProposalInput } from '@/types/proposal'
import { ENGAGEMENT_TYPE_LABELS } from '@/lib/knowledge-base'

interface ExportRequest {
  proposal: GeneratedProposal
  input: ProposalInput
}

function createTitle(text: string): Paragraph {
  return new Paragraph({
    children: [
      new TextRun({
        text,
        bold: true,
        size: 48,
        color: '1a365d',
      }),
    ],
    spacing: { after: 200 },
    alignment: AlignmentType.CENTER,
  })
}

function createSubtitle(text: string): Paragraph {
  return new Paragraph({
    children: [
      new TextRun({
        text,
        size: 28,
        color: '4a5568',
      }),
    ],
    spacing: { after: 400 },
    alignment: AlignmentType.CENTER,
  })
}

function createSectionHeader(text: string): Paragraph {
  return new Paragraph({
    text,
    heading: HeadingLevel.HEADING_1,
    spacing: { before: 400, after: 200 },
    border: {
      bottom: {
        color: '2b6cb0',
        size: 12,
        style: BorderStyle.SINGLE,
      },
    },
  })
}

function createSubsectionHeader(text: string): Paragraph {
  return new Paragraph({
    text,
    heading: HeadingLevel.HEADING_2,
    spacing: { before: 300, after: 150 },
  })
}

function createBodyParagraph(text: string): Paragraph {
  return new Paragraph({
    children: [
      new TextRun({
        text,
        size: 24,
      }),
    ],
    spacing: { after: 200 },
  })
}

function createBulletPoint(text: string): Paragraph {
  return new Paragraph({
    children: [
      new TextRun({
        text: `• ${text}`,
        size: 24,
      }),
    ],
    spacing: { after: 100 },
    indent: { left: convertInchesToTwip(0.25) },
  })
}

function createHypothesisBox(
  statement: string,
  priority: string,
  rationale: string
): Paragraph[] {
  const priorityColors: Record<string, string> = {
    high: 'fed7d7',
    medium: 'fefcbf',
    low: 'bee3f8',
  }

  return [
    new Paragraph({
      children: [
        new TextRun({
          text: `[${priority.toUpperCase()}] `,
          bold: true,
          size: 22,
          color: priority === 'high' ? 'c53030' : priority === 'medium' ? 'b7791f' : '2b6cb0',
        }),
        new TextRun({
          text: statement,
          bold: true,
          size: 24,
        }),
      ],
      spacing: { before: 200, after: 100 },
      shading: {
        type: ShadingType.SOLID,
        color: priorityColors[priority] || 'f7fafc',
      },
    }),
    new Paragraph({
      children: [
        new TextRun({
          text: `Rationale: ${rationale}`,
          italics: true,
          size: 22,
          color: '4a5568',
        }),
      ],
      spacing: { after: 200 },
      indent: { left: convertInchesToTwip(0.25) },
    }),
  ]
}

export async function POST(request: NextRequest) {
  try {
    const body: ExportRequest = await request.json()
    const { proposal, input } = body

    const engagementLabel = ENGAGEMENT_TYPE_LABELS[input.clientContext.engagementType]

    const doc = new Document({
      styles: {
        default: {
          heading1: {
            run: {
              size: 32,
              bold: true,
              color: '1a365d',
            },
            paragraph: {
              spacing: { before: 400, after: 200 },
            },
          },
          heading2: {
            run: {
              size: 26,
              bold: true,
              color: '2d3748',
            },
            paragraph: {
              spacing: { before: 300, after: 150 },
            },
          },
        },
      },
      sections: [
        {
          properties: {
            page: {
              margin: {
                top: convertInchesToTwip(1),
                bottom: convertInchesToTwip(1),
                left: convertInchesToTwip(1.25),
                right: convertInchesToTwip(1.25),
              },
            },
          },
          children: [
            // Cover Page
            createTitle(`PROPOSAL FOR ${input.clientContext.clientName.toUpperCase()}`),
            createSubtitle(input.clientContext.dealName),
            new Paragraph({
              children: [
                new TextRun({
                  text: `${engagementLabel}`,
                  size: 24,
                  color: '4a5568',
                }),
              ],
              spacing: { after: 100 },
              alignment: AlignmentType.CENTER,
            }),
            new Paragraph({
              children: [
                new TextRun({
                  text: `Target: ${input.clientContext.targetCompany}`,
                  size: 24,
                  color: '4a5568',
                }),
              ],
              spacing: { after: 600 },
              alignment: AlignmentType.CENTER,
            }),
            new Paragraph({
              children: [
                new TextRun({
                  text: 'A/B Consulting',
                  bold: true,
                  size: 28,
                  color: '2b6cb0',
                }),
              ],
              spacing: { after: 100 },
              alignment: AlignmentType.CENTER,
            }),
            new Paragraph({
              children: [
                new TextRun({
                  text: new Date().toLocaleDateString('en-US', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                  }),
                  size: 24,
                  color: '718096',
                }),
              ],
              spacing: { after: 800 },
              alignment: AlignmentType.CENTER,
            }),

            // Executive Summary
            createSectionHeader('Executive Summary'),
            ...proposal.executiveSummary
              .split('\n\n')
              .filter((p) => p.trim())
              .map((p) => createBodyParagraph(p.trim())),

            // Understanding of the Opportunity
            createSectionHeader('Understanding of the Opportunity'),
            ...proposal.understandingOfOpportunity
              .split('\n\n')
              .filter((p) => p.trim())
              .map((p) => createBodyParagraph(p.trim())),

            // Project Objectives
            createSectionHeader('Project Objectives'),
            ...proposal.projectObjectives
              .split('\n\n')
              .filter((p) => p.trim())
              .map((p) => createBodyParagraph(p.trim())),

            // Hypotheses
            createSectionHeader('Hypotheses'),
            new Paragraph({
              children: [
                new TextRun({
                  text: 'The following hypotheses will guide our research agenda, prioritized by their importance to the investment decision:',
                  size: 24,
                }),
              ],
              spacing: { after: 200 },
            }),
            ...proposal.hypotheses.flatMap((h) =>
              createHypothesisBox(h.statement, h.priority, h.rationale)
            ),

            // Scope of Work
            createSectionHeader('Scope of Work'),
            createSubsectionHeader('Workstreams'),
            ...proposal.scopeOfWork.workstreams.flatMap((ws) => [
              new Paragraph({
                children: [
                  new TextRun({
                    text: `${ws.name}`,
                    bold: true,
                    size: 24,
                  }),
                  new TextRun({
                    text: ` (${ws.duration})`,
                    size: 24,
                    color: '4a5568',
                  }),
                ],
                spacing: { before: 200, after: 100 },
              }),
              createBodyParagraph(ws.description),
              new Paragraph({
                children: [
                  new TextRun({
                    text: 'Key Activities:',
                    bold: true,
                    size: 22,
                  }),
                ],
                spacing: { after: 50 },
              }),
              ...ws.activities.map((a) => createBulletPoint(a)),
              new Paragraph({
                children: [
                  new TextRun({
                    text: 'Deliverables:',
                    bold: true,
                    size: 22,
                  }),
                ],
                spacing: { after: 50 },
              }),
              ...ws.deliverables.map((d) => createBulletPoint(d)),
            ]),

            createSubsectionHeader('In Scope'),
            ...proposal.scopeOfWork.inScope.map((item) =>
              new Paragraph({
                children: [
                  new TextRun({
                    text: '✓ ',
                    color: '38a169',
                    size: 24,
                  }),
                  new TextRun({
                    text: item,
                    size: 24,
                  }),
                ],
                spacing: { after: 80 },
              })
            ),

            createSubsectionHeader('Out of Scope'),
            ...proposal.scopeOfWork.outOfScope.map((item) =>
              new Paragraph({
                children: [
                  new TextRun({
                    text: '✗ ',
                    color: 'c53030',
                    size: 24,
                  }),
                  new TextRun({
                    text: item,
                    size: 24,
                  }),
                ],
                spacing: { after: 80 },
              })
            ),

            createSubsectionHeader('Assumptions'),
            ...proposal.scopeOfWork.assumptions.map((a) => createBulletPoint(a)),

            // Methodology
            createSectionHeader('Methodology & Approach'),
            createSubsectionHeader('Primary Research'),
            createBodyParagraph(proposal.methodology.primaryResearch),
            createSubsectionHeader('Secondary Research'),
            createBodyParagraph(proposal.methodology.secondaryResearch),
            createSubsectionHeader('Analytical Frameworks'),
            ...proposal.methodology.analyticalFrameworks.map((f) => createBulletPoint(f)),
            createSubsectionHeader('Methodology Justification'),
            createBodyParagraph(proposal.methodology.justification),

            // Research Logistics
            createSectionHeader('Research Logistics'),
            createSubsectionHeader('Timeline'),
            createBodyParagraph(proposal.researchLogistics.timeline),
            createSubsectionHeader('Project Phases'),
            ...proposal.researchLogistics.phases.flatMap((phase) => [
              new Paragraph({
                children: [
                  new TextRun({
                    text: `${phase.name}`,
                    bold: true,
                    size: 24,
                  }),
                  new TextRun({
                    text: ` - ${phase.duration}`,
                    size: 24,
                    color: '2b6cb0',
                  }),
                ],
                spacing: { before: 150, after: 100 },
              }),
              ...phase.activities.map((a) => createBulletPoint(a)),
            ]),
            createSubsectionHeader('Client Touchpoints'),
            ...proposal.researchLogistics.clientTouchpoints.map((t) => createBulletPoint(t)),

            // Deliverables
            createSectionHeader('Deliverables'),
            ...proposal.deliverables.flatMap((d) => [
              new Paragraph({
                children: [
                  new TextRun({
                    text: d.name,
                    bold: true,
                    size: 24,
                  }),
                  new TextRun({
                    text: ` (${d.format.replace('_', ' ')})`,
                    size: 22,
                    color: '718096',
                  }),
                ],
                spacing: { before: 150, after: 50 },
              }),
              new Paragraph({
                children: [
                  new TextRun({
                    text: `Timing: ${d.timing}`,
                    italics: true,
                    size: 22,
                    color: '4a5568',
                  }),
                ],
                spacing: { after: 50 },
              }),
              createBodyParagraph(d.description),
            ]),

            // Team & Qualifications
            createSectionHeader('Team & Qualifications'),
            createSubsectionHeader('Team Composition'),
            ...proposal.teamAndQualifications.teamComposition.flatMap((member) => [
              new Paragraph({
                children: [
                  new TextRun({
                    text: member.role,
                    bold: true,
                    size: 24,
                  }),
                  member.hoursAllocated
                    ? new TextRun({
                        text: ` (${member.hoursAllocated} hours)`,
                        size: 22,
                        color: '718096',
                      })
                    : new TextRun({ text: '' }),
                ],
                spacing: { before: 150, after: 50 },
              }),
              ...member.experience.map((exp) => createBulletPoint(exp)),
            ]),
            createSubsectionHeader('Sector Expertise'),
            ...proposal.teamAndQualifications.sectorExpertise.map((e) => createBulletPoint(e)),
            createSubsectionHeader('Similar Engagements'),
            ...proposal.teamAndQualifications.similarEngagements.map((e) => createBulletPoint(e)),

            // Investment & Terms
            createSectionHeader('Investment & Terms'),
            new Paragraph({
              children: [
                new TextRun({
                  text: 'Total Investment: ',
                  size: 28,
                }),
                new TextRun({
                  text: `$${proposal.investmentAndTerms.totalFee.toLocaleString()}`,
                  bold: true,
                  size: 32,
                  color: '2b6cb0',
                }),
              ],
              spacing: { before: 200, after: 300 },
            }),
            createSubsectionHeader('Fee Breakdown'),
            new Table({
              width: {
                size: 100,
                type: WidthType.PERCENTAGE,
              },
              rows: [
                new TableRow({
                  children: [
                    new TableCell({
                      children: [
                        new Paragraph({
                          children: [
                            new TextRun({ text: 'Category', bold: true, size: 22 }),
                          ],
                        }),
                      ],
                      shading: { type: ShadingType.SOLID, color: 'e2e8f0' },
                    }),
                    new TableCell({
                      children: [
                        new Paragraph({
                          children: [
                            new TextRun({ text: 'Description', bold: true, size: 22 }),
                          ],
                        }),
                      ],
                      shading: { type: ShadingType.SOLID, color: 'e2e8f0' },
                    }),
                    new TableCell({
                      children: [
                        new Paragraph({
                          children: [
                            new TextRun({ text: 'Amount', bold: true, size: 22 }),
                          ],
                          alignment: AlignmentType.RIGHT,
                        }),
                      ],
                      shading: { type: ShadingType.SOLID, color: 'e2e8f0' },
                    }),
                  ],
                }),
                ...proposal.investmentAndTerms.breakdown.map(
                  (item) =>
                    new TableRow({
                      children: [
                        new TableCell({
                          children: [
                            new Paragraph({
                              children: [new TextRun({ text: item.category, size: 22 })],
                            }),
                          ],
                        }),
                        new TableCell({
                          children: [
                            new Paragraph({
                              children: [new TextRun({ text: item.description, size: 22 })],
                            }),
                          ],
                        }),
                        new TableCell({
                          children: [
                            new Paragraph({
                              children: [
                                new TextRun({
                                  text: `$${item.amount.toLocaleString()}`,
                                  size: 22,
                                }),
                              ],
                              alignment: AlignmentType.RIGHT,
                            }),
                          ],
                        }),
                      ],
                    })
                ),
              ],
            }),
            createSubsectionHeader('Expense Policy'),
            createBodyParagraph(proposal.investmentAndTerms.expensePolicy),
            createSubsectionHeader('Payment Terms'),
            createBodyParagraph(proposal.investmentAndTerms.paymentTerms),

            // Footer
            new Paragraph({
              children: [
                new TextRun({
                  text: '─'.repeat(60),
                  color: 'e2e8f0',
                }),
              ],
              spacing: { before: 600, after: 200 },
              alignment: AlignmentType.CENTER,
            }),
            new Paragraph({
              children: [
                new TextRun({
                  text: 'Prepared by A/B Consulting',
                  size: 22,
                  color: '718096',
                }),
              ],
              alignment: AlignmentType.CENTER,
            }),
            new Paragraph({
              children: [
                new TextRun({
                  text: 'Confidential',
                  size: 20,
                  italics: true,
                  color: 'a0aec0',
                }),
              ],
              alignment: AlignmentType.CENTER,
            }),
          ],
        },
      ],
    })

    const buffer = await Packer.toBuffer(doc)
    const uint8Array = new Uint8Array(buffer)

    return new NextResponse(uint8Array, {
      headers: {
        'Content-Type':
          'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'Content-Disposition': `attachment; filename="${input.clientContext.dealName || 'Proposal'}_AB_Consulting.docx"`,
      },
    })
  } catch (error) {
    console.error('Error exporting to Word:', error)
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : 'Failed to export document',
      },
      { status: 500 }
    )
  }
}
