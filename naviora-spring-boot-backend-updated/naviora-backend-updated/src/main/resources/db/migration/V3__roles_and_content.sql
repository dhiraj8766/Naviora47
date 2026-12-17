ALTER TABLE app_users ADD COLUMN role VARCHAR(20) NOT NULL DEFAULT 'USER';
ALTER TABLE app_users ADD COLUMN active BOOLEAN NOT NULL DEFAULT TRUE;
CREATE TABLE travel_listings (
 id UUID PRIMARY KEY, kind VARCHAR(20) NOT NULL, name VARCHAR(120) NOT NULL,
 location VARCHAR(160) NOT NULL, description VARCHAR(4000), image_url VARCHAR(2000),
 category VARCHAR(80), price DECIMAL(12,2) NOT NULL DEFAULT 0,
 booking_url VARCHAR(2000), created_at TIMESTAMP WITH TIME ZONE NOT NULL
);
CREATE INDEX idx_travel_listings_kind ON travel_listings(kind);
CREATE TABLE community_posts (
 id UUID PRIMARY KEY, owner_id UUID NOT NULL REFERENCES app_users(id),
 content VARCHAR(5000) NOT NULL, location VARCHAR(160), image_url VARCHAR(2000),
 created_at TIMESTAMP WITH TIME ZONE NOT NULL, updated_at TIMESTAMP WITH TIME ZONE NOT NULL
);
CREATE TABLE post_likes (id UUID PRIMARY KEY, post_id UUID NOT NULL REFERENCES community_posts(id) ON DELETE CASCADE, user_id UUID NOT NULL REFERENCES app_users(id), UNIQUE(post_id,user_id));
CREATE TABLE post_comments (id UUID PRIMARY KEY, post_id UUID NOT NULL REFERENCES community_posts(id) ON DELETE CASCADE, user_id UUID NOT NULL REFERENCES app_users(id), content VARCHAR(2000) NOT NULL, created_at TIMESTAMP WITH TIME ZONE NOT NULL);
CREATE INDEX idx_posts_created ON community_posts(created_at);
