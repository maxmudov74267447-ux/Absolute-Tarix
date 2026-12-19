CREATE TABLE IF NOT EXISTS nova_requests (
 id TEXT PRIMARY KEY NOT NULL,
 day TEXT NOT NULL,
 user_id TEXT NOT NULL
);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS nova_requests_day_user ON nova_requests(day,user_id);

