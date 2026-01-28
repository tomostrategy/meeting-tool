'use client'

import { useState } from 'react'
import { ProposalInput, GeneratedProposal } from '@/types/proposal'
import { ProposalForm } from '@/components/ProposalForm'
import { ProposalPreview } from '@/components/ProposalPreview'
import { Header } from '@/components/Header'
import { FileText, Sparkles, Download, ArrowLeft } from 'lucide-react'

type ViewState = 'form' | 'generating' | 'preview'

const initialInput: ProposalInput = {
  clientContext: {
    clientName: '',
    dealName: '',
    targetCompany: '',
    targetSector: '',
    engagementType: 'cdd',
    dealStage: 'early_evaluation',
    investmentThesis: '',
  },
  scopeDefinition: {
    coreObjectives: '',
    specificQuestions: [],
    inScope: [],
    outOfScope: [],
    sectorConstraints: '',
  },
  researchPreferences: {
    primaryResearch: [],
    secondaryResearch: [],
    methodologyConstraints: '',
  },
  projectLogistics: {
    startDate: '',
    duration: '',
    keyMilestones: [],
    budgetRange: '',
    deliverableFormats: ['word_memo'],
    decisionTimeline: '',
  },
  relationshipContext: {
    whyABConsulting: '',
    referralSource: '',
    keyStakeholders: [],
    evaluationCriteria: '',
  },
  uploadedDocuments: [],
}

export default function Home() {
  const [viewState, setViewState] = useState<ViewState>('form')
  const [proposalInput, setProposalInput] = useState<ProposalInput>(initialInput)
  const [generatedProposal, setGeneratedProposal] = useState<GeneratedProposal | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [generationProgress, setGenerationProgress] = useState<string>('')

  const handleGenerateProposal = async (input: ProposalInput) => {
    setProposalInput(input)
    setViewState('generating')
    setError(null)
    setGenerationProgress('Analyzing engagement context...')

    try {
      const response = await fetch('/api/generate-proposal', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(input),
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || 'Failed to generate proposal')
      }

      setGenerationProgress('Building proposal sections...')
      const data = await response.json()

      setGeneratedProposal(data.proposal)
      setViewState('preview')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unexpected error occurred')
      setViewState('form')
    }
  }

  const handleBackToForm = () => {
    setViewState('form')
  }

  const handleRegenerateSection = async (sectionKey: string) => {
    if (!generatedProposal) return

    try {
      const response = await fetch('/api/regenerate-section', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          input: proposalInput,
          currentProposal: generatedProposal,
          sectionToRegenerate: sectionKey,
        }),
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || 'Failed to regenerate section')
      }

      const data = await response.json()
      setGeneratedProposal(data.proposal)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to regenerate section')
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {viewState === 'form' && (
          <>
            {error && (
              <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700">
                <p className="font-medium">Error generating proposal</p>
                <p className="text-sm mt-1">{error}</p>
              </div>
            )}
            <ProposalForm
              initialInput={proposalInput}
              onSubmit={handleGenerateProposal}
            />
          </>
        )}

        {viewState === 'generating' && (
          <div className="flex flex-col items-center justify-center py-24">
            <div className="relative">
              <div className="w-20 h-20 border-4 border-primary-200 rounded-full"></div>
              <div className="w-20 h-20 border-4 border-primary-600 rounded-full border-t-transparent animate-spin absolute top-0 left-0"></div>
              <Sparkles className="w-8 h-8 text-primary-600 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
            </div>
            <h2 className="mt-8 text-xl font-semibold text-gray-900">
              Generating Your Proposal
            </h2>
            <p className="mt-2 text-gray-600 animate-pulse-slow">
              {generationProgress}
            </p>
            <div className="mt-6 max-w-md text-center text-sm text-gray-500">
              <p>Our AI is analyzing your inputs and crafting a comprehensive proposal tailored to your client's needs.</p>
            </div>
          </div>
        )}

        {viewState === 'preview' && generatedProposal && (
          <>
            <div className="mb-6 flex items-center justify-between">
              <button
                onClick={handleBackToForm}
                className="btn-secondary inline-flex items-center gap-2"
              >
                <ArrowLeft className="w-4 h-4" />
                Back to Form
              </button>
              <div className="flex items-center gap-3">
                <span className="text-sm text-gray-500">
                  Generated for {proposalInput.clientContext.clientName}
                </span>
              </div>
            </div>

            {error && (
              <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700">
                <p className="text-sm">{error}</p>
              </div>
            )}

            <ProposalPreview
              proposal={generatedProposal}
              input={proposalInput}
              onRegenerateSection={handleRegenerateSection}
            />
          </>
        )}
      </main>
    </div>
  )
}
