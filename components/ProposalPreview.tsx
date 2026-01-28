'use client'

import { useState } from 'react'
import { GeneratedProposal, ProposalInput } from '@/types/proposal'
import {
  Download,
  RefreshCw,
  ChevronDown,
  ChevronUp,
  Edit3,
  Check,
  X,
  FileText,
  Clipboard,
} from 'lucide-react'

interface ProposalPreviewProps {
  proposal: GeneratedProposal
  input: ProposalInput
  onRegenerateSection: (sectionKey: string) => void
}

interface SectionProps {
  title: string
  sectionKey: string
  children: React.ReactNode
  onRegenerate: () => void
  isRegenerating?: boolean
}

function ProposalSection({
  title,
  sectionKey,
  children,
  onRegenerate,
  isRegenerating,
}: SectionProps) {
  const [isExpanded, setIsExpanded] = useState(true)

  return (
    <div className="border border-gray-200 rounded-lg overflow-hidden">
      <div
        className="flex items-center justify-between p-4 bg-gray-50 cursor-pointer"
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <h3 className="font-semibold text-gray-900">{title}</h3>
        <div className="flex items-center gap-2">
          <button
            onClick={(e) => {
              e.stopPropagation()
              onRegenerate()
            }}
            disabled={isRegenerating}
            className="p-1.5 text-gray-500 hover:text-primary-600 hover:bg-white rounded transition-colors"
            title="Regenerate this section"
          >
            <RefreshCw className={`w-4 h-4 ${isRegenerating ? 'animate-spin' : ''}`} />
          </button>
          {isExpanded ? (
            <ChevronUp className="w-5 h-5 text-gray-400" />
          ) : (
            <ChevronDown className="w-5 h-5 text-gray-400" />
          )}
        </div>
      </div>
      {isExpanded && <div className="p-4 prose-proposal">{children}</div>}
    </div>
  )
}

interface EditableTextProps {
  value: string
  onChange: (value: string) => void
  multiline?: boolean
}

function EditableText({ value, onChange, multiline = false }: EditableTextProps) {
  const [isEditing, setIsEditing] = useState(false)
  const [editValue, setEditValue] = useState(value)

  const handleSave = () => {
    onChange(editValue)
    setIsEditing(false)
  }

  const handleCancel = () => {
    setEditValue(value)
    setIsEditing(false)
  }

  if (isEditing) {
    return (
      <div className="relative">
        {multiline ? (
          <textarea
            className="w-full p-2 border border-primary-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 min-h-[100px]"
            value={editValue}
            onChange={(e) => setEditValue(e.target.value)}
            autoFocus
          />
        ) : (
          <input
            type="text"
            className="w-full p-2 border border-primary-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
            value={editValue}
            onChange={(e) => setEditValue(e.target.value)}
            autoFocus
          />
        )}
        <div className="flex items-center gap-1 mt-2">
          <button
            onClick={handleSave}
            className="p-1 text-green-600 hover:bg-green-50 rounded"
          >
            <Check className="w-4 h-4" />
          </button>
          <button
            onClick={handleCancel}
            className="p-1 text-red-600 hover:bg-red-50 rounded"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>
    )
  }

  return (
    <div
      className="group relative cursor-pointer hover:bg-primary-50 rounded p-1 -m-1"
      onClick={() => setIsEditing(true)}
    >
      {multiline ? (
        <div className="whitespace-pre-wrap">{value}</div>
      ) : (
        <span>{value}</span>
      )}
      <Edit3 className="w-3 h-3 text-gray-400 opacity-0 group-hover:opacity-100 absolute top-1 right-1" />
    </div>
  )
}

export function ProposalPreview({
  proposal,
  input,
  onRegenerateSection,
}: ProposalPreviewProps) {
  const [regeneratingSection, setRegeneratingSection] = useState<string | null>(null)
  const [localProposal, setLocalProposal] = useState<GeneratedProposal>(proposal)
  const [isExporting, setIsExporting] = useState(false)
  const [copySuccess, setCopySuccess] = useState(false)

  const handleRegenerate = async (sectionKey: string) => {
    setRegeneratingSection(sectionKey)
    await onRegenerateSection(sectionKey)
    setRegeneratingSection(null)
  }

  const updateProposalField = (field: keyof GeneratedProposal, value: string) => {
    setLocalProposal((prev) => ({
      ...prev,
      [field]: value,
    }))
  }

  const handleExportWord = async () => {
    setIsExporting(true)
    try {
      const response = await fetch('/api/export-word', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          proposal: localProposal,
          input,
        }),
      })

      if (!response.ok) {
        throw new Error('Failed to export document')
      }

      const blob = await response.blob()
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `${input.clientContext.dealName || 'Proposal'}_AB_Consulting.docx`
      document.body.appendChild(a)
      a.click()
      window.URL.revokeObjectURL(url)
      document.body.removeChild(a)
    } catch (error) {
      console.error('Export failed:', error)
      alert('Failed to export document. Please try again.')
    } finally {
      setIsExporting(false)
    }
  }

  const handleCopyToClipboard = async () => {
    const plainText = generatePlainText()
    try {
      await navigator.clipboard.writeText(plainText)
      setCopySuccess(true)
      setTimeout(() => setCopySuccess(false), 2000)
    } catch (error) {
      console.error('Copy failed:', error)
    }
  }

  const generatePlainText = () => {
    return `
PROPOSAL FOR ${input.clientContext.clientName.toUpperCase()}
${input.clientContext.dealName}
A/B Consulting

================================================================================

EXECUTIVE SUMMARY
--------------------------------------------------------------------------------
${localProposal.executiveSummary}

UNDERSTANDING OF THE OPPORTUNITY
--------------------------------------------------------------------------------
${localProposal.understandingOfOpportunity}

PROJECT OBJECTIVES
--------------------------------------------------------------------------------
${localProposal.projectObjectives}

HYPOTHESES
--------------------------------------------------------------------------------
${localProposal.hypotheses.map((h, i) => `${i + 1}. [${h.priority.toUpperCase()}] ${h.statement}\n   Rationale: ${h.rationale}`).join('\n\n')}

SCOPE OF WORK
--------------------------------------------------------------------------------
Workstreams:
${localProposal.scopeOfWork.workstreams.map((w) => `
• ${w.name} (${w.duration})
  ${w.description}
  Activities: ${w.activities.join(', ')}
  Deliverables: ${w.deliverables.join(', ')}
`).join('\n')}

In Scope:
${localProposal.scopeOfWork.inScope.map((s) => `• ${s}`).join('\n')}

Out of Scope:
${localProposal.scopeOfWork.outOfScope.map((s) => `• ${s}`).join('\n')}

Assumptions:
${localProposal.scopeOfWork.assumptions.map((a) => `• ${a}`).join('\n')}

METHODOLOGY & APPROACH
--------------------------------------------------------------------------------
Primary Research:
${localProposal.methodology.primaryResearch}

Secondary Research:
${localProposal.methodology.secondaryResearch}

Analytical Frameworks:
${localProposal.methodology.analyticalFrameworks.map((f) => `• ${f}`).join('\n')}

Justification:
${localProposal.methodology.justification}

RESEARCH LOGISTICS
--------------------------------------------------------------------------------
Timeline: ${localProposal.researchLogistics.timeline}

Phases:
${localProposal.researchLogistics.phases.map((p) => `
${p.name} (${p.duration})
${p.activities.map((a) => `  • ${a}`).join('\n')}
`).join('\n')}

Client Touchpoints:
${localProposal.researchLogistics.clientTouchpoints.map((t) => `• ${t}`).join('\n')}

DELIVERABLES
--------------------------------------------------------------------------------
${localProposal.deliverables.map((d) => `
• ${d.name} (${d.format}) - ${d.timing}
  ${d.description}
`).join('\n')}

TEAM & QUALIFICATIONS
--------------------------------------------------------------------------------
Team Composition:
${localProposal.teamAndQualifications.teamComposition.map((m) => `
• ${m.role}${m.name ? ` - ${m.name}` : ''}
  ${m.experience.join('; ')}
`).join('\n')}

Sector Expertise:
${localProposal.teamAndQualifications.sectorExpertise.map((e) => `• ${e}`).join('\n')}

Similar Engagements:
${localProposal.teamAndQualifications.similarEngagements.map((e) => `• ${e}`).join('\n')}

INVESTMENT & TERMS
--------------------------------------------------------------------------------
Total Fee: $${localProposal.investmentAndTerms.totalFee.toLocaleString()}

Breakdown:
${localProposal.investmentAndTerms.breakdown.map((b) => `• ${b.category}: $${b.amount.toLocaleString()} - ${b.description}`).join('\n')}

Expense Policy:
${localProposal.investmentAndTerms.expensePolicy}

Payment Terms:
${localProposal.investmentAndTerms.paymentTerms}

================================================================================
Prepared by A/B Consulting
    `.trim()
  }

  return (
    <div className="space-y-6">
      {/* Header with export options */}
      <div className="card">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-semibold text-gray-900">
              Proposal for {input.clientContext.clientName}
            </h2>
            <p className="text-sm text-gray-500 mt-1">
              {input.clientContext.dealName} | {input.clientContext.targetCompany}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={handleCopyToClipboard}
              className="btn-secondary inline-flex items-center gap-2"
            >
              {copySuccess ? (
                <>
                  <Check className="w-4 h-4 text-green-600" />
                  Copied!
                </>
              ) : (
                <>
                  <Clipboard className="w-4 h-4" />
                  Copy Text
                </>
              )}
            </button>
            <button
              onClick={handleExportWord}
              disabled={isExporting}
              className="btn-primary inline-flex items-center gap-2"
            >
              {isExporting ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  Exporting...
                </>
              ) : (
                <>
                  <Download className="w-4 h-4" />
                  Export to Word
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Proposal Sections */}
      <div className="space-y-4">
        <ProposalSection
          title="Executive Summary"
          sectionKey="executiveSummary"
          onRegenerate={() => handleRegenerate('executiveSummary')}
          isRegenerating={regeneratingSection === 'executiveSummary'}
        >
          <EditableText
            value={localProposal.executiveSummary}
            onChange={(value) => updateProposalField('executiveSummary', value)}
            multiline
          />
        </ProposalSection>

        <ProposalSection
          title="Understanding of the Opportunity"
          sectionKey="understandingOfOpportunity"
          onRegenerate={() => handleRegenerate('understandingOfOpportunity')}
          isRegenerating={regeneratingSection === 'understandingOfOpportunity'}
        >
          <EditableText
            value={localProposal.understandingOfOpportunity}
            onChange={(value) => updateProposalField('understandingOfOpportunity', value)}
            multiline
          />
        </ProposalSection>

        <ProposalSection
          title="Project Objectives"
          sectionKey="projectObjectives"
          onRegenerate={() => handleRegenerate('projectObjectives')}
          isRegenerating={regeneratingSection === 'projectObjectives'}
        >
          <EditableText
            value={localProposal.projectObjectives}
            onChange={(value) => updateProposalField('projectObjectives', value)}
            multiline
          />
        </ProposalSection>

        <ProposalSection
          title="Hypotheses"
          sectionKey="hypotheses"
          onRegenerate={() => handleRegenerate('hypotheses')}
          isRegenerating={regeneratingSection === 'hypotheses'}
        >
          <div className="space-y-4">
            {localProposal.hypotheses.map((hypothesis, index) => (
              <div
                key={index}
                className={`p-4 rounded-lg border-l-4 ${
                  hypothesis.priority === 'high'
                    ? 'border-red-500 bg-red-50'
                    : hypothesis.priority === 'medium'
                    ? 'border-yellow-500 bg-yellow-50'
                    : 'border-blue-500 bg-blue-50'
                }`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <span
                      className={`inline-block px-2 py-0.5 text-xs font-medium rounded mb-2 ${
                        hypothesis.priority === 'high'
                          ? 'bg-red-200 text-red-800'
                          : hypothesis.priority === 'medium'
                          ? 'bg-yellow-200 text-yellow-800'
                          : 'bg-blue-200 text-blue-800'
                      }`}
                    >
                      {hypothesis.priority.toUpperCase()}
                    </span>
                    <p className="font-medium text-gray-900">{hypothesis.statement}</p>
                    <p className="text-sm text-gray-600 mt-1">{hypothesis.rationale}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </ProposalSection>

        <ProposalSection
          title="Scope of Work"
          sectionKey="scopeOfWork"
          onRegenerate={() => handleRegenerate('scopeOfWork')}
          isRegenerating={regeneratingSection === 'scopeOfWork'}
        >
          <div className="space-y-6">
            <div>
              <h4 className="font-medium text-gray-900 mb-3">Workstreams</h4>
              <div className="space-y-4">
                {localProposal.scopeOfWork.workstreams.map((workstream, index) => (
                  <div key={index} className="p-4 bg-gray-50 rounded-lg">
                    <div className="flex items-center justify-between mb-2">
                      <h5 className="font-medium text-gray-900">{workstream.name}</h5>
                      <span className="text-sm text-gray-500">{workstream.duration}</span>
                    </div>
                    <p className="text-sm text-gray-600 mb-3">{workstream.description}</p>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-xs font-medium text-gray-500 uppercase mb-1">
                          Activities
                        </p>
                        <ul className="text-sm text-gray-700 space-y-1">
                          {workstream.activities.map((activity, i) => (
                            <li key={i}>• {activity}</li>
                          ))}
                        </ul>
                      </div>
                      <div>
                        <p className="text-xs font-medium text-gray-500 uppercase mb-1">
                          Deliverables
                        </p>
                        <ul className="text-sm text-gray-700 space-y-1">
                          {workstream.deliverables.map((deliverable, i) => (
                            <li key={i}>• {deliverable}</li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-6">
              <div>
                <h4 className="font-medium text-gray-900 mb-2">In Scope</h4>
                <ul className="space-y-1">
                  {localProposal.scopeOfWork.inScope.map((item, i) => (
                    <li key={i} className="text-sm text-green-700 flex items-start gap-2">
                      <span className="text-green-500">✓</span>
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <h4 className="font-medium text-gray-900 mb-2">Out of Scope</h4>
                <ul className="space-y-1">
                  {localProposal.scopeOfWork.outOfScope.map((item, i) => (
                    <li key={i} className="text-sm text-red-700 flex items-start gap-2">
                      <span className="text-red-500">✗</span>
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div>
              <h4 className="font-medium text-gray-900 mb-2">Assumptions</h4>
              <ul className="space-y-1">
                {localProposal.scopeOfWork.assumptions.map((assumption, i) => (
                  <li key={i} className="text-sm text-gray-700">
                    • {assumption}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </ProposalSection>

        <ProposalSection
          title="Methodology & Approach"
          sectionKey="methodology"
          onRegenerate={() => handleRegenerate('methodology')}
          isRegenerating={regeneratingSection === 'methodology'}
        >
          <div className="space-y-4">
            <div>
              <h4 className="font-medium text-gray-900 mb-2">Primary Research</h4>
              <p className="text-gray-700">{localProposal.methodology.primaryResearch}</p>
            </div>
            <div>
              <h4 className="font-medium text-gray-900 mb-2">Secondary Research</h4>
              <p className="text-gray-700">{localProposal.methodology.secondaryResearch}</p>
            </div>
            <div>
              <h4 className="font-medium text-gray-900 mb-2">Analytical Frameworks</h4>
              <div className="flex flex-wrap gap-2">
                {localProposal.methodology.analyticalFrameworks.map((framework, i) => (
                  <span
                    key={i}
                    className="px-3 py-1 bg-primary-100 text-primary-800 rounded-full text-sm"
                  >
                    {framework}
                  </span>
                ))}
              </div>
            </div>
            <div>
              <h4 className="font-medium text-gray-900 mb-2">Methodology Justification</h4>
              <p className="text-gray-700">{localProposal.methodology.justification}</p>
            </div>
          </div>
        </ProposalSection>

        <ProposalSection
          title="Research Logistics"
          sectionKey="researchLogistics"
          onRegenerate={() => handleRegenerate('researchLogistics')}
          isRegenerating={regeneratingSection === 'researchLogistics'}
        >
          <div className="space-y-4">
            <div>
              <h4 className="font-medium text-gray-900 mb-2">Timeline Overview</h4>
              <p className="text-gray-700">{localProposal.researchLogistics.timeline}</p>
            </div>

            <div>
              <h4 className="font-medium text-gray-900 mb-3">Project Phases</h4>
              <div className="space-y-3">
                {localProposal.researchLogistics.phases.map((phase, index) => (
                  <div key={index} className="p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center justify-between mb-2">
                      <h5 className="font-medium text-gray-900">{phase.name}</h5>
                      <span className="text-sm text-primary-600">{phase.duration}</span>
                    </div>
                    <ul className="text-sm text-gray-600 space-y-1">
                      {phase.activities.map((activity, i) => (
                        <li key={i}>• {activity}</li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h4 className="font-medium text-gray-900 mb-2">Client Touchpoints</h4>
              <ul className="space-y-1">
                {localProposal.researchLogistics.clientTouchpoints.map((touchpoint, i) => (
                  <li key={i} className="text-sm text-gray-700">
                    • {touchpoint}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </ProposalSection>

        <ProposalSection
          title="Deliverables"
          sectionKey="deliverables"
          onRegenerate={() => handleRegenerate('deliverables')}
          isRegenerating={regeneratingSection === 'deliverables'}
        >
          <div className="space-y-3">
            {localProposal.deliverables.map((deliverable, index) => (
              <div key={index} className="p-4 bg-gray-50 rounded-lg">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-3">
                    <FileText className="w-5 h-5 text-primary-600" />
                    <h5 className="font-medium text-gray-900">{deliverable.name}</h5>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs px-2 py-1 bg-gray-200 rounded">
                      {deliverable.format.replace('_', ' ')}
                    </span>
                    <span className="text-sm text-gray-500">{deliverable.timing}</span>
                  </div>
                </div>
                <p className="text-sm text-gray-600">{deliverable.description}</p>
              </div>
            ))}
          </div>
        </ProposalSection>

        <ProposalSection
          title="Team & Qualifications"
          sectionKey="teamAndQualifications"
          onRegenerate={() => handleRegenerate('teamAndQualifications')}
          isRegenerating={regeneratingSection === 'teamAndQualifications'}
        >
          <div className="space-y-6">
            <div>
              <h4 className="font-medium text-gray-900 mb-3">Team Composition</h4>
              <div className="space-y-3">
                {localProposal.teamAndQualifications.teamComposition.map((member, index) => (
                  <div key={index} className="p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center justify-between mb-1">
                      <h5 className="font-medium text-gray-900">{member.role}</h5>
                      {member.hoursAllocated && (
                        <span className="text-sm text-gray-500">
                          {member.hoursAllocated} hours
                        </span>
                      )}
                    </div>
                    {member.name && (
                      <p className="text-sm text-primary-600 mb-1">{member.name}</p>
                    )}
                    <ul className="text-sm text-gray-600">
                      {member.experience.map((exp, i) => (
                        <li key={i}>• {exp}</li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h4 className="font-medium text-gray-900 mb-2">Sector Expertise</h4>
              <div className="flex flex-wrap gap-2">
                {localProposal.teamAndQualifications.sectorExpertise.map((expertise, i) => (
                  <span
                    key={i}
                    className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm"
                  >
                    {expertise}
                  </span>
                ))}
              </div>
            </div>

            <div>
              <h4 className="font-medium text-gray-900 mb-2">Similar Engagements</h4>
              <ul className="space-y-2">
                {localProposal.teamAndQualifications.similarEngagements.map((engagement, i) => (
                  <li key={i} className="text-sm text-gray-700 p-2 bg-gray-50 rounded">
                    {engagement}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </ProposalSection>

        <ProposalSection
          title="Investment & Terms"
          sectionKey="investmentAndTerms"
          onRegenerate={() => handleRegenerate('investmentAndTerms')}
          isRegenerating={regeneratingSection === 'investmentAndTerms'}
        >
          <div className="space-y-6">
            <div className="p-4 bg-primary-50 rounded-lg">
              <p className="text-sm text-primary-600 font-medium">Total Investment</p>
              <p className="text-3xl font-bold text-primary-900">
                ${localProposal.investmentAndTerms.totalFee.toLocaleString()}
              </p>
            </div>

            <div>
              <h4 className="font-medium text-gray-900 mb-3">Fee Breakdown</h4>
              <div className="space-y-2">
                {localProposal.investmentAndTerms.breakdown.map((item, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between p-3 bg-gray-50 rounded"
                  >
                    <div>
                      <p className="font-medium text-gray-900">{item.category}</p>
                      <p className="text-sm text-gray-500">{item.description}</p>
                    </div>
                    <p className="font-medium text-gray-900">
                      ${item.amount.toLocaleString()}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-6">
              <div>
                <h4 className="font-medium text-gray-900 mb-2">Expense Policy</h4>
                <p className="text-sm text-gray-700">
                  {localProposal.investmentAndTerms.expensePolicy}
                </p>
              </div>
              <div>
                <h4 className="font-medium text-gray-900 mb-2">Payment Terms</h4>
                <p className="text-sm text-gray-700">
                  {localProposal.investmentAndTerms.paymentTerms}
                </p>
              </div>
            </div>
          </div>
        </ProposalSection>
      </div>
    </div>
  )
}
