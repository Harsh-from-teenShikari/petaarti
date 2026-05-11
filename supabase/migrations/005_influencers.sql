-- petaarti — Migration 005: Influencer Applications & Table Requests
-- GhostCrowd vetting + No-App Table Calling

CREATE TYPE application_status AS ENUM ('pending', 'approved', 'rejected');
CREATE TYPE request_type AS ENUM ('waiter', 'water', 'bill', 'custom');
CREATE TYPE request_status AS ENUM ('pending', 'acknowledged', 'resolved');

-- GhostCrowd: Influencer Applications
CREATE TABLE influencer_applications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    merchant_id UUID NOT NULL REFERENCES merchants(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    email TEXT NOT NULL,
    instagram_handle TEXT NOT NULL,
    youtube_handle TEXT,
    follower_count INT,
    engagement_rate DECIMAL(5, 2),
    audience_geo JSONB DEFAULT '{}',
    ghost_score DECIMAL(5, 1),
    fake_follower_pct DECIMAL(5, 1),
    status application_status DEFAULT 'pending',
    audit_report JSONB,
    merchant_note TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_influencer_merchant ON influencer_applications(merchant_id);
CREATE INDEX idx_influencer_status ON influencer_applications(merchant_id, status);

-- No-App Table Calling: Service Requests
CREATE TABLE table_requests (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    merchant_id UUID NOT NULL REFERENCES merchants(id) ON DELETE CASCADE,
    table_number INT NOT NULL,
    request_type request_type NOT NULL,
    message TEXT,
    status request_status DEFAULT 'pending',
    assigned_staff TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    resolved_at TIMESTAMPTZ
);

CREATE INDEX idx_table_merchant ON table_requests(merchant_id);
CREATE INDEX idx_table_active ON table_requests(merchant_id, status)
    WHERE status IN ('pending', 'acknowledged');

CREATE TRIGGER influencer_updated_at
    BEFORE UPDATE ON influencer_applications
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at();
