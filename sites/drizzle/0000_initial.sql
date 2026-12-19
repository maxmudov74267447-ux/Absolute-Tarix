CREATE TABLE profiles (id TEXT PRIMARY KEY, name TEXT NOT NULL, grade TEXT NOT NULL DEFAULT '11', goal TEXT NOT NULL DEFAULT 'A+', created_at TEXT DEFAULT CURRENT_TIMESTAMP);
--> statement-breakpoint
CREATE TABLE settings (key TEXT PRIMARY KEY, value TEXT NOT NULL);
--> statement-breakpoint
CREATE TABLE lessons (id TEXT PRIMARY KEY, book TEXT NOT NULL, chapter TEXT NOT NULL, title TEXT NOT NULL, content TEXT NOT NULL, questions TEXT NOT NULL, kind TEXT NOT NULL DEFAULT 'lesson', created_at TEXT DEFAULT CURRENT_TIMESTAMP);
--> statement-breakpoint
CREATE TABLE attempts (id TEXT PRIMARY KEY, user_id TEXT NOT NULL, lesson_id TEXT NOT NULL, title TEXT NOT NULL, score INTEGER NOT NULL, total INTEGER NOT NULL, details TEXT NOT NULL, created_at TEXT DEFAULT CURRENT_TIMESTAMP);
--> statement-breakpoint
CREATE TABLE progress (user_id TEXT NOT NULL, lesson_id TEXT NOT NULL, created_at TEXT DEFAULT CURRENT_TIMESTAMP, PRIMARY KEY(user_id, lesson_id));
