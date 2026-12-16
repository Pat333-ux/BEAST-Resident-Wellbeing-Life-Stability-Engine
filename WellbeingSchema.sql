
CREATE TABLE IF NOT EXISTS resident_profiles (
    resident_id TEXT PRIMARY KEY,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS household_stability_needs (
    id UUID PRIMARY KEY,
    household_id TEXT NOT NULL,
    resident_id TEXT NOT NULL REFERENCES resident_profiles(resident_id),
    domain TEXT NOT NULL,
    description TEXT NOT NULL,
    resident_reported BOOLEAN NOT NULL DEFAULT FALSE,
    requires_follow_up BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS resident_goals (
    id UUID PRIMARY KEY,
    resident_id TEXT NOT NULL REFERENCES resident_profiles(resident_id),
    domain TEXT NOT NULL,
    title TEXT NOT NULL,
    description TEXT,
    status TEXT NOT NULL DEFAULT 'not_started',
    priority TEXT NOT NULL DEFAULT 'resident_defined',
    target_date DATE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS wellbeing_progress_indicators (
    id UUID PRIMARY KEY,
    resident_id TEXT NOT NULL REFERENCES resident_profiles(resident_id),
    domain TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'not_assessed',
    resident_comment TEXT,
    last_reviewed_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS service_consents (
    id UUID PRIMARY KEY,
    resident_id TEXT NOT NULL REFERENCES resident_profiles(resident_id),
    provider_id TEXT NOT NULL,
    purpose TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'granted',
    granted_at TIMESTAMPTZ,
    expires_at TIMESTAMPTZ,
    revoked_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS crisis_signals (
    id UUID PRIMARY KEY,
    resident_id TEXT NOT NULL REFERENCES resident_profiles(resident_id),
    category TEXT NOT NULL,
    severity TEXT NOT NULL,
    description TEXT NOT NULL,
    resident_reported BOOLEAN NOT NULL DEFAULT TRUE,
    review_status TEXT NOT NULL DEFAULT 'pending',
    reported_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS family_continuity_plans (
    id UUID PRIMARY KEY,
    household_id TEXT NOT NULL,
    created_by_resident_id TEXT NOT NULL REFERENCES resident_profiles(resident_id),
    title TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'draft',
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS family_continuity_items (
    id UUID PRIMARY KEY,
    plan_id UUID NOT NULL REFERENCES family_continuity_plans(id) ON DELETE CASCADE,
    category TEXT NOT NULL,
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    responsible_person TEXT,
    contact_method TEXT,
    last_verified_at TIMESTAMPTZ,
    completed BOOLEAN NOT NULL DEFAULT FALSE
);

CREATE TABLE IF NOT EXISTS advancement_pathways (
    id UUID PRIMARY KEY,
    resident_id TEXT NOT NULL REFERENCES resident_profiles(resident_id),
    category TEXT NOT NULL,
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'planned',
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS advancement_milestones (
    id UUID PRIMARY KEY,
    pathway_id UUID NOT NULL REFERENCES advancement_pathways(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    description TEXT,
    target_date DATE,
    completed BOOLEAN NOT NULL DEFAULT FALSE,
    completed_at TIMESTAMPTZ
);

CREATE TABLE IF NOT EXISTS community_resources (
    id UUID PRIMARY KEY,
    provider_id TEXT NOT NULL,
    provider_name TEXT NOT NULL,
    name TEXT NOT NULL,
    description TEXT NOT NULL,
    domains JSONB NOT NULL DEFAULT '[]'::JSONB,
    service_areas JSONB NOT NULL DEFAULT '[]'::JSONB,
    eligibility_notes TEXT,
    availability TEXT NOT NULL DEFAULT 'unknown',
    verified_at TIMESTAMPTZ,
    verification_source TEXT,
    referral_required BOOLEAN NOT NULL DEFAULT FALSE,
    active BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE IF NOT EXISTS wellbeing_audit_events (
    id UUID PRIMARY KEY,
    actor_id TEXT NOT NULL,
    resident_id TEXT NOT NULL REFERENCES resident_profiles(resident_id),
    action TEXT NOT NULL,
    resource_type TEXT NOT NULL,
    resource_id TEXT NOT NULL,
    outcome TEXT NOT NULL,
    correlation_id TEXT,
    occurred_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_goals_resident
    ON resident_goals(resident_id);

CREATE INDEX IF NOT EXISTS idx_needs_household
    ON household_stability_needs(household_id);

CREATE INDEX IF NOT EXISTS idx_crisis_resident_status
    ON crisis_signals(resident_id, review_status);

CREATE INDEX IF NOT EXISTS idx_consent_resident_provider
    ON service_consents(resident_id, provider_id);

CREATE INDEX IF NOT EXISTS idx_resources_provider
    ON community_resources(provider_id);

CREATE INDEX IF NOT EXISTS idx_audit_resident_time
    ON wellbeing_audit_events(resident_id, occurred_at DESC);
