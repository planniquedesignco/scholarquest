-- ScholarQuest V2: media stored in bounded chunks; safe on an existing D1 database.
-- Competition, enrolment, deadline and shipment batch JSON is migrated by the Worker.
CREATE TABLE IF NOT EXISTS sq_article_media (
 id TEXT PRIMARY KEY, mime TEXT NOT NULL, size INTEGER NOT NULL, created TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS sq_article_media_chunks (
 media_id TEXT NOT NULL, part INTEGER NOT NULL, data TEXT NOT NULL,
 PRIMARY KEY (media_id, part)
);
