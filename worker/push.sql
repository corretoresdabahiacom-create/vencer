CREATE TABLE IF NOT EXISTS push_devices (id TEXT PRIMARY KEY, token_hash TEXT NOT NULL, endpoint TEXT, email TEXT, times TEXT NOT NULL DEFAULT '[]', next INTEGER, updated INTEGER NOT NULL);
CREATE INDEX IF NOT EXISTS push_next ON push_devices (next);
CREATE TABLE IF NOT EXISTS app_keys (name TEXT PRIMARY KEY, value TEXT NOT NULL);
