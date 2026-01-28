'use client'

import { useState } from 'react'
import {
  ProposalInput,
  EngagementType,
  DealStage,
  PrimaryResearchType,
  SecondaryResearchType,
  DeliverableFormat,
  UploadedDocument,
} from '@/types/proposal'
import {
  Building2,
  Target,
  Search,
  Calendar,
  Users,
  Upload,
  ChevronRight,
  ChevronLeft,
  Sparkles,
  Plus,
  X,
  FileText,
} from 'lucide-react'
import { v4 as uuidv4 } from 'uuid'

interface ProposalFormProps {
  initialInput: ProposalInput
  onSubmit: (input: ProposalInput) => void
}

const ENGAGEMENT_TYPES: { value: EngagementType; label: string }[] = [
  { value: 'cdd', label: 'Commercial Due Diligence (CDD)' },
  { value: 'growth_strategy', label: 'Growth Strategy' },
  { value: 'market_assessment', label: 'Market Assessment' },
  { value: 'value_creation', label: 'Value Creation' },
  { value: 'other', label: 'Other' },
]

const DEAL_STAGES: { value: DealStage; label: string }[] = [
  { value: 'early_evaluation', label: 'Early Evaluation' },
  { value: 'post_loi', label: 'Post-LOI' },
  { value: 'exclusivity', label: 'Exclusivity' },
  { value: 'post_close', label: 'Post-Close' },
]

const PRIMARY_RESEARCH_OPTIONS: { value: PrimaryResearchType; label: string }[] = [
  { value: 'expert_interviews', label: 'Expert Interviews' },
  { value: 'customer_interviews', label: 'Customer Interviews' },
  { value: 'surveys', label: 'Surveys' },
  { value: 'competitor_calls', label: 'Competitor Calls' },
]

const SECONDARY_RESEARCH_OPTIONS: { value: SecondaryResearchType; label: string }[] = [
  { value: 'market_sizing', label: 'Market Sizing' },
  { value: 'competitive_landscape', label: 'Competitive Landscape' },
  { value: 'regulatory_review', label: 'Regulatory Review' },
]

const DELIVERABLE_FORMATS: { value: DeliverableFormat; label: string }[] = [
  { value: 'word_memo', label: 'Word Memo' },
  { value: 'powerpoint', label: 'PowerPoint Deck' },
  { value: 'excel_model', label: 'Excel Model' },
]

type FormStep = 1 | 2 | 3 | 4 | 5 | 6

const FORM_STEPS = [
  { step: 1, title: 'Client & Deal', icon: Building2 },
  { step: 2, title: 'Scope', icon: Target },
  { step: 3, title: 'Research', icon: Search },
  { step: 4, title: 'Logistics', icon: Calendar },
  { step: 5, title: 'Relationship', icon: Users },
  { step: 6, title: 'Documents', icon: Upload },
]

export function ProposalForm({ initialInput, onSubmit }: ProposalFormProps) {
  const [currentStep, setCurrentStep] = useState<FormStep>(1)
  const [input, setInput] = useState<ProposalInput>(initialInput)
  const [isSubmitting, setIsSubmitting] = useState(false)

  // Helper functions for updating nested state
  const updateClientContext = (field: keyof ProposalInput['clientContext'], value: string) => {
    setInput((prev) => ({
      ...prev,
      clientContext: { ...prev.clientContext, [field]: value },
    }))
  }

  const updateScopeDefinition = (
    field: keyof ProposalInput['scopeDefinition'],
    value: string | string[]
  ) => {
    setInput((prev) => ({
      ...prev,
      scopeDefinition: { ...prev.scopeDefinition, [field]: value },
    }))
  }

  const updateResearchPreferences = (
    field: keyof ProposalInput['researchPreferences'],
    value: PrimaryResearchType[] | SecondaryResearchType[] | string
  ) => {
    setInput((prev) => ({
      ...prev,
      researchPreferences: { ...prev.researchPreferences, [field]: value },
    }))
  }

  const updateProjectLogistics = (
    field: keyof ProposalInput['projectLogistics'],
    value: string | string[] | DeliverableFormat[]
  ) => {
    setInput((prev) => ({
      ...prev,
      projectLogistics: { ...prev.projectLogistics, [field]: value },
    }))
  }

  const updateRelationshipContext = (
    field: keyof ProposalInput['relationshipContext'],
    value: string | string[]
  ) => {
    setInput((prev) => ({
      ...prev,
      relationshipContext: { ...prev.relationshipContext, [field]: value },
    }))
  }

  // List item helpers
  const addListItem = (
    section: 'scopeDefinition' | 'projectLogistics' | 'relationshipContext',
    field: string,
    value: string
  ) => {
    if (!value.trim()) return

    setInput((prev) => {
      const sectionData = prev[section] as unknown as Record<string, unknown>
      const currentList = (sectionData[field] as string[]) || []
      return {
        ...prev,
        [section]: {
          ...sectionData,
          [field]: [...currentList, value.trim()],
        },
      }
    })
  }

  const removeListItem = (
    section: 'scopeDefinition' | 'projectLogistics' | 'relationshipContext',
    field: string,
    index: number
  ) => {
    setInput((prev) => {
      const sectionData = prev[section] as unknown as Record<string, unknown>
      const currentList = (sectionData[field] as string[]) || []
      return {
        ...prev,
        [section]: {
          ...sectionData,
          [field]: currentList.filter((_, i) => i !== index),
        },
      }
    })
  }

  // Checkbox toggle helpers
  const togglePrimaryResearch = (type: PrimaryResearchType) => {
    setInput((prev) => {
      const current = prev.researchPreferences.primaryResearch
      const updated = current.includes(type)
        ? current.filter((t) => t !== type)
        : [...current, type]
      return {
        ...prev,
        researchPreferences: { ...prev.researchPreferences, primaryResearch: updated },
      }
    })
  }

  const toggleSecondaryResearch = (type: SecondaryResearchType) => {
    setInput((prev) => {
      const current = prev.researchPreferences.secondaryResearch
      const updated = current.includes(type)
        ? current.filter((t) => t !== type)
        : [...current, type]
      return {
        ...prev,
        researchPreferences: { ...prev.researchPreferences, secondaryResearch: updated },
      }
    })
  }

  const toggleDeliverableFormat = (format: DeliverableFormat) => {
    setInput((prev) => {
      const current = prev.projectLogistics.deliverableFormats
      const updated = current.includes(format)
        ? current.filter((f) => f !== format)
        : [...current, format]
      return {
        ...prev,
        projectLogistics: { ...prev.projectLogistics, deliverableFormats: updated },
      }
    })
  }

  // File upload handler
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (!files) return

    for (const file of Array.from(files)) {
      const reader = new FileReader()
      reader.onload = () => {
        const newDoc: UploadedDocument = {
          id: uuidv4(),
          name: file.name,
          type: 'other',
          content: reader.result as string,
          uploadedAt: new Date().toISOString(),
        }
        setInput((prev) => ({
          ...prev,
          uploadedDocuments: [...prev.uploadedDocuments, newDoc],
        }))
      }
      reader.readAsText(file)
    }

    e.target.value = ''
  }

  const removeDocument = (id: string) => {
    setInput((prev) => ({
      ...prev,
      uploadedDocuments: prev.uploadedDocuments.filter((doc) => doc.id !== id),
    }))
  }

  const updateDocumentType = (id: string, type: UploadedDocument['type']) => {
    setInput((prev) => ({
      ...prev,
      uploadedDocuments: prev.uploadedDocuments.map((doc) =>
        doc.id === id ? { ...doc, type } : doc
      ),
    }))
  }

  // Navigation
  const goToStep = (step: FormStep) => {
    setCurrentStep(step)
  }

  const nextStep = () => {
    if (currentStep < 6) {
      setCurrentStep((prev) => (prev + 1) as FormStep)
    }
  }

  const prevStep = () => {
    if (currentStep > 1) {
      setCurrentStep((prev) => (prev - 1) as FormStep)
    }
  }

  const handleSubmit = async () => {
    setIsSubmitting(true)
    await onSubmit(input)
    setIsSubmitting(false)
  }

  // Temporary state for list inputs
  const [tempQuestion, setTempQuestion] = useState('')
  const [tempInScope, setTempInScope] = useState('')
  const [tempOutOfScope, setTempOutOfScope] = useState('')
  const [tempMilestone, setTempMilestone] = useState('')
  const [tempStakeholder, setTempStakeholder] = useState('')

  return (
    <div className="space-y-6">
      {/* Progress Steps */}
      <div className="card">
        <div className="flex items-center justify-between">
          {FORM_STEPS.map(({ step, title, icon: Icon }, index) => (
            <div key={step} className="flex items-center">
              <button
                onClick={() => goToStep(step as FormStep)}
                className={`flex flex-col items-center gap-1 transition-colors ${
                  currentStep === step
                    ? 'text-primary-600'
                    : currentStep > step
                    ? 'text-green-600'
                    : 'text-gray-400'
                }`}
              >
                <div
                  className={`w-10 h-10 rounded-full flex items-center justify-center border-2 transition-colors ${
                    currentStep === step
                      ? 'border-primary-600 bg-primary-50'
                      : currentStep > step
                      ? 'border-green-600 bg-green-50'
                      : 'border-gray-300 bg-white'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                </div>
                <span className="text-xs font-medium hidden sm:block">{title}</span>
              </button>
              {index < FORM_STEPS.length - 1 && (
                <div
                  className={`w-12 sm:w-20 h-0.5 mx-2 ${
                    currentStep > step ? 'bg-green-600' : 'bg-gray-200'
                  }`}
                />
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Form Content */}
      <div className="card">
        {/* Step 1: Client & Deal Context */}
        {currentStep === 1 && (
          <div className="space-y-6">
            <div>
              <h2 className="section-title flex items-center gap-2">
                <Building2 className="w-5 h-5 text-primary-600" />
                Client & Deal Context
              </h2>
              <p className="text-sm text-gray-500 mb-6">
                Tell us about the client and the deal opportunity.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="form-group">
                <label className="label">Client Name *</label>
                <input
                  type="text"
                  className="input-field"
                  placeholder="e.g., Bain Capital, KKR"
                  value={input.clientContext.clientName}
                  onChange={(e) => updateClientContext('clientName', e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="label">Deal/Opportunity Name *</label>
                <input
                  type="text"
                  className="input-field"
                  placeholder="e.g., Project Atlas"
                  value={input.clientContext.dealName}
                  onChange={(e) => updateClientContext('dealName', e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="label">Target Company *</label>
                <input
                  type="text"
                  className="input-field"
                  placeholder="Company being evaluated"
                  value={input.clientContext.targetCompany}
                  onChange={(e) => updateClientContext('targetCompany', e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="label">Target Sector *</label>
                <input
                  type="text"
                  className="input-field"
                  placeholder="e.g., K-12 EdTech, Consumer Goods"
                  value={input.clientContext.targetSector}
                  onChange={(e) => updateClientContext('targetSector', e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="label">Engagement Type *</label>
                <select
                  className="select-field"
                  value={input.clientContext.engagementType}
                  onChange={(e) =>
                    updateClientContext('engagementType', e.target.value as EngagementType)
                  }
                >
                  {ENGAGEMENT_TYPES.map((type) => (
                    <option key={type.value} value={type.value}>
                      {type.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label className="label">Deal Stage *</label>
                <select
                  className="select-field"
                  value={input.clientContext.dealStage}
                  onChange={(e) =>
                    updateClientContext('dealStage', e.target.value as DealStage)
                  }
                >
                  {DEAL_STAGES.map((stage) => (
                    <option key={stage.value} value={stage.value}>
                      {stage.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="form-group">
              <label className="label">Investment Thesis Summary *</label>
              <textarea
                className="textarea-field"
                placeholder="Why is the client interested in this opportunity? What's the strategic rationale?"
                rows={4}
                value={input.clientContext.investmentThesis}
                onChange={(e) => updateClientContext('investmentThesis', e.target.value)}
              />
            </div>
          </div>
        )}

        {/* Step 2: Scope Definition */}
        {currentStep === 2 && (
          <div className="space-y-6">
            <div>
              <h2 className="section-title flex items-center gap-2">
                <Target className="w-5 h-5 text-primary-600" />
                Scope Definition
              </h2>
              <p className="text-sm text-gray-500 mb-6">
                Define what needs to be accomplished in this engagement.
              </p>
            </div>

            <div className="form-group">
              <label className="label">Core Project Objectives *</label>
              <textarea
                className="textarea-field"
                placeholder="What does the client need to de-risk or understand? What decisions will this work inform?"
                rows={4}
                value={input.scopeDefinition.coreObjectives}
                onChange={(e) => updateScopeDefinition('coreObjectives', e.target.value)}
              />
            </div>

            <div className="form-group">
              <label className="label">Specific Questions to Answer</label>
              <div className="flex gap-2 mb-2">
                <input
                  type="text"
                  className="input-field flex-1"
                  placeholder="Add a specific question..."
                  value={tempQuestion}
                  onChange={(e) => setTempQuestion(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault()
                      addListItem('scopeDefinition', 'specificQuestions', tempQuestion)
                      setTempQuestion('')
                    }
                  }}
                />
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => {
                    addListItem('scopeDefinition', 'specificQuestions', tempQuestion)
                    setTempQuestion('')
                  }}
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
              {input.scopeDefinition.specificQuestions.length > 0 && (
                <ul className="space-y-2">
                  {input.scopeDefinition.specificQuestions.map((q, i) => (
                    <li
                      key={i}
                      className="flex items-center justify-between p-2 bg-gray-50 rounded-lg"
                    >
                      <span className="text-sm text-gray-700">{q}</span>
                      <button
                        type="button"
                        onClick={() => removeListItem('scopeDefinition', 'specificQuestions', i)}
                        className="text-gray-400 hover:text-red-500"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="form-group">
                <label className="label">In Scope</label>
                <div className="flex gap-2 mb-2">
                  <input
                    type="text"
                    className="input-field flex-1"
                    placeholder="Add item..."
                    value={tempInScope}
                    onChange={(e) => setTempInScope(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault()
                        addListItem('scopeDefinition', 'inScope', tempInScope)
                        setTempInScope('')
                      }
                    }}
                  />
                  <button
                    type="button"
                    className="btn-secondary"
                    onClick={() => {
                      addListItem('scopeDefinition', 'inScope', tempInScope)
                      setTempInScope('')
                    }}
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
                {input.scopeDefinition.inScope.length > 0 && (
                  <ul className="space-y-1">
                    {input.scopeDefinition.inScope.map((item, i) => (
                      <li
                        key={i}
                        className="flex items-center justify-between p-2 bg-green-50 rounded text-sm"
                      >
                        <span className="text-green-800">{item}</span>
                        <button
                          type="button"
                          onClick={() => removeListItem('scopeDefinition', 'inScope', i)}
                          className="text-green-400 hover:text-red-500"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="form-group">
                <label className="label">Out of Scope</label>
                <div className="flex gap-2 mb-2">
                  <input
                    type="text"
                    className="input-field flex-1"
                    placeholder="Add item..."
                    value={tempOutOfScope}
                    onChange={(e) => setTempOutOfScope(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault()
                        addListItem('scopeDefinition', 'outOfScope', tempOutOfScope)
                        setTempOutOfScope('')
                      }
                    }}
                  />
                  <button
                    type="button"
                    className="btn-secondary"
                    onClick={() => {
                      addListItem('scopeDefinition', 'outOfScope', tempOutOfScope)
                      setTempOutOfScope('')
                    }}
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
                {input.scopeDefinition.outOfScope.length > 0 && (
                  <ul className="space-y-1">
                    {input.scopeDefinition.outOfScope.map((item, i) => (
                      <li
                        key={i}
                        className="flex items-center justify-between p-2 bg-red-50 rounded text-sm"
                      >
                        <span className="text-red-800">{item}</span>
                        <button
                          type="button"
                          onClick={() => removeListItem('scopeDefinition', 'outOfScope', i)}
                          className="text-red-400 hover:text-red-700"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>

            <div className="form-group">
              <label className="label">Sector/Vertical Constraints</label>
              <textarea
                className="textarea-field"
                placeholder="Any specific sector considerations, geographic focus, or vertical constraints?"
                rows={2}
                value={input.scopeDefinition.sectorConstraints}
                onChange={(e) => updateScopeDefinition('sectorConstraints', e.target.value)}
              />
            </div>
          </div>
        )}

        {/* Step 3: Research Preferences */}
        {currentStep === 3 && (
          <div className="space-y-6">
            <div>
              <h2 className="section-title flex items-center gap-2">
                <Search className="w-5 h-5 text-primary-600" />
                Research Approach
              </h2>
              <p className="text-sm text-gray-500 mb-6">
                Select the research methods appropriate for this engagement.
              </p>
            </div>

            <div>
              <label className="label mb-3">Primary Research Methods</label>
              <div className="grid grid-cols-2 gap-3">
                {PRIMARY_RESEARCH_OPTIONS.map((option) => (
                  <label
                    key={option.value}
                    className={`flex items-center gap-3 p-4 rounded-lg border-2 cursor-pointer transition-colors ${
                      input.researchPreferences.primaryResearch.includes(option.value)
                        ? 'border-primary-500 bg-primary-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <input
                      type="checkbox"
                      className="w-4 h-4 text-primary-600 rounded"
                      checked={input.researchPreferences.primaryResearch.includes(option.value)}
                      onChange={() => togglePrimaryResearch(option.value)}
                    />
                    <span className="text-sm font-medium text-gray-900">{option.label}</span>
                  </label>
                ))}
              </div>
            </div>

            <div>
              <label className="label mb-3">Secondary Research Components</label>
              <div className="grid grid-cols-3 gap-3">
                {SECONDARY_RESEARCH_OPTIONS.map((option) => (
                  <label
                    key={option.value}
                    className={`flex items-center gap-3 p-4 rounded-lg border-2 cursor-pointer transition-colors ${
                      input.researchPreferences.secondaryResearch.includes(option.value)
                        ? 'border-primary-500 bg-primary-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <input
                      type="checkbox"
                      className="w-4 h-4 text-primary-600 rounded"
                      checked={input.researchPreferences.secondaryResearch.includes(option.value)}
                      onChange={() => toggleSecondaryResearch(option.value)}
                    />
                    <span className="text-sm font-medium text-gray-900">{option.label}</span>
                  </label>
                ))}
              </div>
            </div>

            <div className="form-group">
              <label className="label">Methodology Constraints or Preferences</label>
              <textarea
                className="textarea-field"
                placeholder="Any specific methodology requirements, restrictions, or preferences noted by the client?"
                rows={3}
                value={input.researchPreferences.methodologyConstraints}
                onChange={(e) =>
                  updateResearchPreferences('methodologyConstraints', e.target.value)
                }
              />
            </div>
          </div>
        )}

        {/* Step 4: Project Logistics */}
        {currentStep === 4 && (
          <div className="space-y-6">
            <div>
              <h2 className="section-title flex items-center gap-2">
                <Calendar className="w-5 h-5 text-primary-600" />
                Project Logistics
              </h2>
              <p className="text-sm text-gray-500 mb-6">
                Timeline, budget, and deliverable preferences.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="form-group">
                <label className="label">Start Date</label>
                <input
                  type="date"
                  className="input-field"
                  value={input.projectLogistics.startDate}
                  onChange={(e) => updateProjectLogistics('startDate', e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="label">Duration</label>
                <input
                  type="text"
                  className="input-field"
                  placeholder="e.g., 3-4 weeks"
                  value={input.projectLogistics.duration}
                  onChange={(e) => updateProjectLogistics('duration', e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="label">Budget Range</label>
                <input
                  type="text"
                  className="input-field"
                  placeholder="e.g., $75K-$100K"
                  value={input.projectLogistics.budgetRange}
                  onChange={(e) => updateProjectLogistics('budgetRange', e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="label">Decision Timeline</label>
                <input
                  type="text"
                  className="input-field"
                  placeholder="When do they need to select a consultant?"
                  value={input.projectLogistics.decisionTimeline}
                  onChange={(e) => updateProjectLogistics('decisionTimeline', e.target.value)}
                />
              </div>
            </div>

            <div className="form-group">
              <label className="label">Key Milestones</label>
              <div className="flex gap-2 mb-2">
                <input
                  type="text"
                  className="input-field flex-1"
                  placeholder="Add a milestone..."
                  value={tempMilestone}
                  onChange={(e) => setTempMilestone(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault()
                      addListItem('projectLogistics', 'keyMilestones', tempMilestone)
                      setTempMilestone('')
                    }
                  }}
                />
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => {
                    addListItem('projectLogistics', 'keyMilestones', tempMilestone)
                    setTempMilestone('')
                  }}
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
              {input.projectLogistics.keyMilestones.length > 0 && (
                <ul className="space-y-1">
                  {input.projectLogistics.keyMilestones.map((item, i) => (
                    <li
                      key={i}
                      className="flex items-center justify-between p-2 bg-gray-50 rounded text-sm"
                    >
                      <span className="text-gray-700">{item}</span>
                      <button
                        type="button"
                        onClick={() => removeListItem('projectLogistics', 'keyMilestones', i)}
                        className="text-gray-400 hover:text-red-500"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div>
              <label className="label mb-3">Deliverable Formats</label>
              <div className="grid grid-cols-3 gap-3">
                {DELIVERABLE_FORMATS.map((format) => (
                  <label
                    key={format.value}
                    className={`flex items-center gap-3 p-4 rounded-lg border-2 cursor-pointer transition-colors ${
                      input.projectLogistics.deliverableFormats.includes(format.value)
                        ? 'border-primary-500 bg-primary-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <input
                      type="checkbox"
                      className="w-4 h-4 text-primary-600 rounded"
                      checked={input.projectLogistics.deliverableFormats.includes(format.value)}
                      onChange={() => toggleDeliverableFormat(format.value)}
                    />
                    <span className="text-sm font-medium text-gray-900">{format.label}</span>
                  </label>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Step 5: Relationship Context */}
        {currentStep === 5 && (
          <div className="space-y-6">
            <div>
              <h2 className="section-title flex items-center gap-2">
                <Users className="w-5 h-5 text-primary-600" />
                Relationship Context
              </h2>
              <p className="text-sm text-gray-500 mb-6">
                Background on the client relationship and their priorities.
              </p>
            </div>

            <div className="form-group">
              <label className="label">Why are they considering A/B Consulting?</label>
              <textarea
                className="textarea-field"
                placeholder="What brought them to us? Any specific capabilities or experience they're looking for?"
                rows={3}
                value={input.relationshipContext.whyABConsulting}
                onChange={(e) => updateRelationshipContext('whyABConsulting', e.target.value)}
              />
            </div>

            <div className="form-group">
              <label className="label">Referral Source</label>
              <input
                type="text"
                className="input-field"
                placeholder="e.g., Existing relationship, referred by John Smith at XYZ"
                value={input.relationshipContext.referralSource}
                onChange={(e) => updateRelationshipContext('referralSource', e.target.value)}
              />
            </div>

            <div className="form-group">
              <label className="label">Key Stakeholders</label>
              <div className="flex gap-2 mb-2">
                <input
                  type="text"
                  className="input-field flex-1"
                  placeholder="Add stakeholder name and role..."
                  value={tempStakeholder}
                  onChange={(e) => setTempStakeholder(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault()
                      addListItem('relationshipContext', 'keyStakeholders', tempStakeholder)
                      setTempStakeholder('')
                    }
                  }}
                />
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => {
                    addListItem('relationshipContext', 'keyStakeholders', tempStakeholder)
                    setTempStakeholder('')
                  }}
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
              {input.relationshipContext.keyStakeholders.length > 0 && (
                <ul className="space-y-1">
                  {input.relationshipContext.keyStakeholders.map((item, i) => (
                    <li
                      key={i}
                      className="flex items-center justify-between p-2 bg-gray-50 rounded text-sm"
                    >
                      <span className="text-gray-700">{item}</span>
                      <button
                        type="button"
                        onClick={() => removeListItem('relationshipContext', 'keyStakeholders', i)}
                        className="text-gray-400 hover:text-red-500"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="form-group">
              <label className="label">Evaluation Criteria</label>
              <textarea
                className="textarea-field"
                placeholder="What matters most to them in selecting a consultant? What are they evaluating?"
                rows={3}
                value={input.relationshipContext.evaluationCriteria}
                onChange={(e) => updateRelationshipContext('evaluationCriteria', e.target.value)}
              />
            </div>
          </div>
        )}

        {/* Step 6: Documents */}
        {currentStep === 6 && (
          <div className="space-y-6">
            <div>
              <h2 className="section-title flex items-center gap-2">
                <Upload className="w-5 h-5 text-primary-600" />
                Supporting Documents
              </h2>
              <p className="text-sm text-gray-500 mb-6">
                Upload relevant documents to help inform the proposal.
              </p>
            </div>

            <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
              <Upload className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-600 mb-2">
                Drag and drop files here, or click to browse
              </p>
              <p className="text-sm text-gray-500 mb-4">
                Supports CIM, RFP, meeting transcripts, and proposal examples
              </p>
              <input
                type="file"
                id="file-upload"
                className="hidden"
                multiple
                accept=".pdf,.doc,.docx,.txt,.md"
                onChange={handleFileUpload}
              />
              <label htmlFor="file-upload" className="btn-secondary cursor-pointer">
                Browse Files
              </label>
            </div>

            {input.uploadedDocuments.length > 0 && (
              <div className="space-y-3">
                <h3 className="font-medium text-gray-900">Uploaded Documents</h3>
                {input.uploadedDocuments.map((doc) => (
                  <div
                    key={doc.id}
                    className="flex items-center justify-between p-4 bg-gray-50 rounded-lg"
                  >
                    <div className="flex items-center gap-3">
                      <FileText className="w-8 h-8 text-primary-600" />
                      <div>
                        <p className="font-medium text-gray-900">{doc.name}</p>
                        <select
                          className="text-sm text-gray-500 bg-transparent border-none p-0 focus:ring-0"
                          value={doc.type}
                          onChange={(e) =>
                            updateDocumentType(doc.id, e.target.value as UploadedDocument['type'])
                          }
                        >
                          <option value="cim">CIM / Management Presentation</option>
                          <option value="rfp">RFP</option>
                          <option value="transcript">Meeting Transcript</option>
                          <option value="proposal_example">Proposal Example</option>
                          <option value="other">Other</option>
                        </select>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeDocument(doc.id)}
                      className="text-gray-400 hover:text-red-500"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Navigation Buttons */}
        <div className="flex items-center justify-between mt-8 pt-6 border-t border-gray-200">
          <button
            type="button"
            onClick={prevStep}
            disabled={currentStep === 1}
            className="btn-secondary inline-flex items-center gap-2"
          >
            <ChevronLeft className="w-4 h-4" />
            Previous
          </button>

          {currentStep < 6 ? (
            <button
              type="button"
              onClick={nextStep}
              className="btn-primary inline-flex items-center gap-2"
            >
              Next
              <ChevronRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={handleSubmit}
              disabled={isSubmitting || !input.clientContext.clientName}
              className="btn-primary inline-flex items-center gap-2"
            >
              <Sparkles className="w-4 h-4" />
              Generate Proposal
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
