// Types for the A/B Consulting Proposal Tool

export type EngagementType =
  | 'cdd'
  | 'growth_strategy'
  | 'market_assessment'
  | 'value_creation'
  | 'other';

export type DealStage =
  | 'early_evaluation'
  | 'post_loi'
  | 'exclusivity'
  | 'post_close';

export type PrimaryResearchType =
  | 'expert_interviews'
  | 'customer_interviews'
  | 'surveys'
  | 'competitor_calls';

export type SecondaryResearchType =
  | 'market_sizing'
  | 'competitive_landscape'
  | 'regulatory_review';

export type DeliverableFormat =
  | 'word_memo'
  | 'powerpoint'
  | 'excel_model';

export type Priority = 'high' | 'medium' | 'low';

export interface ClientContext {
  clientName: string;
  dealName: string;
  targetCompany: string;
  targetSector: string;
  engagementType: EngagementType;
  dealStage: DealStage;
  investmentThesis: string;
}

export interface ScopeDefinition {
  coreObjectives: string;
  specificQuestions: string[];
  inScope: string[];
  outOfScope: string[];
  sectorConstraints: string;
}

export interface ResearchPreferences {
  primaryResearch: PrimaryResearchType[];
  secondaryResearch: SecondaryResearchType[];
  methodologyConstraints: string;
}

export interface ProjectLogistics {
  startDate: string;
  duration: string;
  keyMilestones: string[];
  budgetRange: string;
  deliverableFormats: DeliverableFormat[];
  decisionTimeline: string;
}

export interface RelationshipContext {
  whyABConsulting: string;
  referralSource: string;
  keyStakeholders: string[];
  evaluationCriteria: string;
}

export interface UploadedDocument {
  id: string;
  name: string;
  type: 'cim' | 'rfp' | 'transcript' | 'proposal_example' | 'other';
  content: string;
  uploadedAt: string;
}

export interface ProposalInput {
  clientContext: ClientContext;
  scopeDefinition: ScopeDefinition;
  researchPreferences: ResearchPreferences;
  projectLogistics: ProjectLogistics;
  relationshipContext: RelationshipContext;
  uploadedDocuments: UploadedDocument[];
}

export interface Hypothesis {
  statement: string;
  priority: Priority;
  rationale: string;
}

export interface Workstream {
  name: string;
  description: string;
  activities: string[];
  deliverables: string[];
  duration: string;
}

export interface TeamMember {
  role: string;
  name?: string;
  experience: string[];
  hoursAllocated?: number;
}

export interface Deliverable {
  name: string;
  format: DeliverableFormat;
  description: string;
  timing: string;
}

export interface PricingItem {
  category: string;
  description: string;
  amount: number;
}

export interface GeneratedProposal {
  id: string;
  createdAt: string;
  updatedAt: string;
  input: ProposalInput;

  // Generated sections
  executiveSummary: string;
  understandingOfOpportunity: string;
  projectObjectives: string;
  hypotheses: Hypothesis[];
  scopeOfWork: {
    workstreams: Workstream[];
    inScope: string[];
    outOfScope: string[];
    assumptions: string[];
  };
  methodology: {
    primaryResearch: string;
    secondaryResearch: string;
    analyticalFrameworks: string[];
    justification: string;
  };
  researchLogistics: {
    timeline: string;
    phases: {
      name: string;
      duration: string;
      activities: string[];
    }[];
    clientTouchpoints: string[];
  };
  deliverables: Deliverable[];
  teamAndQualifications: {
    teamComposition: TeamMember[];
    sectorExpertise: string[];
    similarEngagements: string[];
  };
  investmentAndTerms: {
    totalFee: number;
    breakdown: PricingItem[];
    expensePolicy: string;
    paymentTerms: string;
  };
}

export interface MethodologyRecommendation {
  engagementType: EngagementType;
  recommended: {
    expertInterviews: { min: number; max: number; focus: string[] };
    customerCalls: { min: number; max: number; focus: string[] };
    frameworks: string[];
    secondaryResearch: string[];
  };
  adjustments: {
    tightTimeline?: string;
    limitedBudget?: string;
    sectorSpecific?: string;
  };
}

export interface ProposalTemplate {
  id: string;
  name: string;
  engagementType: EngagementType;
  description: string;
  sections: Partial<GeneratedProposal>;
}
