CREATE TABLE app_users (
    id UUID PRIMARY KEY,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL
);

CREATE TABLE itineraries (
    id UUID PRIMARY KEY,
    owner_id UUID REFERENCES app_users(id) ON DELETE CASCADE,
    destination VARCHAR(120) NOT NULL,
    days INTEGER NOT NULL CHECK (days BETWEEN 1 AND 30),
    budget VARCHAR(80),
    travelers INTEGER NOT NULL CHECK (travelers BETWEEN 1 AND 20),
    itinerary_text VARCHAR(20000) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL
);
CREATE INDEX itineraries_owner_created_idx ON itineraries(owner_id, created_at);
CREATE TABLE itinerary_interests (
    itinerary_id UUID NOT NULL REFERENCES itineraries(id) ON DELETE CASCADE,
    interest VARCHAR(40) NOT NULL
);

CREATE TABLE expenses (
    id UUID PRIMARY KEY,
    owner_id UUID NOT NULL REFERENCES app_users(id) ON DELETE CASCADE,
    trip_name VARCHAR(120),
    category VARCHAR(40) NOT NULL,
    description VARCHAR(500),
    amount NUMERIC(12,2) NOT NULL CHECK (amount > 0),
    currency VARCHAR(3) NOT NULL,
    spent_at DATE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL
);
CREATE INDEX expenses_owner_date_idx ON expenses(owner_id, spent_at DESC);

CREATE TABLE guides (
    id VARCHAR(80) PRIMARY KEY,
    name VARCHAR(120) NOT NULL,
    location VARCHAR(160) NOT NULL,
    rating NUMERIC(3,2) NOT NULL,
    review_count INTEGER NOT NULL,
    daily_rate NUMERIC(12,2) NOT NULL,
    currency VARCHAR(3) NOT NULL,
    photo_url VARCHAR(1000),
    experience_years INTEGER NOT NULL
);
CREATE TABLE guide_languages (
    guide_id VARCHAR(80) NOT NULL REFERENCES guides(id) ON DELETE CASCADE,
    language VARCHAR(60) NOT NULL,
    PRIMARY KEY (guide_id, language)
);
CREATE TABLE guide_tags (
    guide_id VARCHAR(80) NOT NULL REFERENCES guides(id) ON DELETE CASCADE,
    tag VARCHAR(60) NOT NULL,
    PRIMARY KEY (guide_id, tag)
);
CREATE TABLE guide_bookings (
    id UUID PRIMARY KEY,
    owner_id UUID NOT NULL REFERENCES app_users(id) ON DELETE CASCADE,
    guide_id VARCHAR(80) NOT NULL REFERENCES guides(id),
    destination VARCHAR(160) NOT NULL,
    tour_date DATE NOT NULL,
    travelers INTEGER NOT NULL CHECK (travelers BETWEEN 1 AND 20),
    total_price NUMERIC(12,2) NOT NULL,
    currency VARCHAR(3) NOT NULL,
    status VARCHAR(24) NOT NULL,
    notes VARCHAR(500),
    created_at TIMESTAMP WITH TIME ZONE NOT NULL
);
CREATE INDEX guide_bookings_owner_created_idx ON guide_bookings(owner_id, created_at DESC);

CREATE TABLE map_regions (
    id VARCHAR(80) PRIMARY KEY,
    name VARCHAR(120) NOT NULL,
    country VARCHAR(120) NOT NULL,
    latitude DOUBLE PRECISION NOT NULL,
    longitude DOUBLE PRECISION NOT NULL,
    zoom INTEGER NOT NULL
);
CREATE TABLE offline_map_caches (
    id UUID PRIMARY KEY,
    owner_id UUID NOT NULL REFERENCES app_users(id) ON DELETE CASCADE,
    region_id VARCHAR(80) REFERENCES map_regions(id),
    region_name VARCHAR(120) NOT NULL,
    latitude DOUBLE PRECISION NOT NULL,
    longitude DOUBLE PRECISION NOT NULL,
    zoom INTEGER NOT NULL,
    estimated_tile_count INTEGER NOT NULL,
    status VARCHAR(24) NOT NULL,
    requested_at TIMESTAMP WITH TIME ZONE NOT NULL
);
CREATE INDEX map_cache_owner_requested_idx ON offline_map_caches(owner_id, requested_at DESC);

CREATE TABLE chat_messages (
    id UUID PRIMARY KEY,
    owner_id UUID NOT NULL REFERENCES app_users(id) ON DELETE CASCADE,
    role VARCHAR(16) NOT NULL CHECK (role IN ('USER', 'ASSISTANT')),
    content VARCHAR(4000) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL
);
CREATE INDEX chat_messages_owner_created_idx ON chat_messages(owner_id, created_at);

CREATE TABLE destinations (
    id VARCHAR(80) PRIMARY KEY,
    name VARCHAR(120) NOT NULL,
    country VARCHAR(120) NOT NULL,
    rating NUMERIC(3,2) NOT NULL,
    budget_from NUMERIC(12,2) NOT NULL,
    currency VARCHAR(3) NOT NULL,
    best_time VARCHAR(80) NOT NULL,
    tag VARCHAR(60) NOT NULL,
    image_url VARCHAR(1000)
);
CREATE INDEX destinations_name_idx ON destinations(name);
