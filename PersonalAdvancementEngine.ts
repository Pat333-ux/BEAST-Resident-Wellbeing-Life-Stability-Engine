
export type AdvancementCategory =
  | "education"
  | "employment"
  | "job_training"
  | "financial_capability"
  | "personal_development"
  | "career_progression";

export type AdvancementStatus =
  | "planned"
  | "in_progress"
  | "completed"
  | "paused"
  | "cancelled";

export interface AdvancementMilestone {
  id: string;
  title: string;
  description?: string;
  targetDate?: string;
  completed: boolean;
  completedAt?: string;
}

export interface AdvancementPathway {
  id: string;
  residentId: string;
  category: AdvancementCategory;
  title: string;
  description: string;
  milestones: AdvancementMilestone[];
  status: AdvancementStatus;
  createdAt: string;
  updatedAt: string;
}

export class PersonalAdvancementEngine {
  createPathway(
    residentId: string,
    category: AdvancementCategory,
    title: string,
    description: string
  ): AdvancementPathway {
    if (!residentId.trim()) {
      throw new Error("A resident ID is required.");
    }

    if (!title.trim()) {
      throw new Error("A pathway title is required.");
    }

    const now = new Date().toISOString();

    return {
      id: crypto.randomUUID(),
      residentId,
      category,
      title,
      description,
      milestones: [],
      status: "planned",
      createdAt: now,
      updatedAt: now
    };
  }

  addMilestone(
    pathway: AdvancementPathway,
    milestone: AdvancementMilestone
  ): AdvancementPathway {
    if (!milestone.id.trim() || !milestone.title.trim()) {
      throw new Error("Milestone ID and title are required.");
    }

    if (
      pathway.milestones.some(
        (existing) => existing.id === milestone.id
      )
    ) {
      throw new Error("This milestone already exists.");
    }

    return {
      ...pathway,
      milestones: [...pathway.milestones, milestone],
      updatedAt: new Date().toISOString()
    };
  }

  completeMilestone(
    pathway: AdvancementPathway,
    milestoneId: string
  ): AdvancementPathway {
    const exists = pathway.milestones.some(
      (milestone) => milestone.id === milestoneId
    );

    if (!exists) {
      throw new Error("Milestone not found.");
    }

    const now = new Date().toISOString();

    const milestones = pathway.milestones.map((milestone) =>
      milestone.id === milestoneId
        ? { ...milestone, completed: true, completedAt: now }
        : milestone
    );

    return {
      ...pathway,
      milestones,
      status: milestones.every((milestone) => milestone.completed)
        ? "completed"
        : "in_progress",
      updatedAt: now
    };
  }

  getCompletionRate(pathway: AdvancementPathway): number {
    if (pathway.milestones.length === 0) {
      return 0;
    }

    const completed = pathway.milestones.filter(
      (milestone) => milestone.completed
    ).length;

    return Math.round(
      (completed / pathway.milestones.length) * 100
    );
  }

  getResidentPathways(
    pathways: AdvancementPathway[],
    residentId: string
  ): AdvancementPathway[] {
    return pathways.filter(
      (pathway) => pathway.residentId === residentId
    );
  }
}
