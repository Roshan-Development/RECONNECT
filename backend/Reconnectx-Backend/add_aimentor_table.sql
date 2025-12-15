-- Migration to add AITests table for AI Mentor feature
-- Run this in PostgreSQL database

CREATE TABLE IF NOT EXISTS "AITests" (
    "Id" uuid NOT NULL PRIMARY KEY,
    "MenteeId" uuid NOT NULL,
    "Topic" varchar(200) NOT NULL,
    "Duration" integer NOT NULL,
    "Mode" integer NOT NULL,
    "Difficulty" integer NOT NULL,
    "QuestionsJson" jsonb NOT NULL,
    "AnswersJson" jsonb NULL,
    "Score" double precision NULL,
    "EvaluationJson" jsonb NULL,
    "CreatedAt" timestamp with time zone NOT NULL,
    "CompletedAt" timestamp with time zone NULL,
    
    CONSTRAINT "FK_AITests_MenteeProfiles_MenteeId" FOREIGN KEY ("MenteeId") 
        REFERENCES "MenteeProfiles"("Id") ON DELETE CASCADE
);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS "IX_AITests_MenteeId" ON "AITests"("MenteeId");
CREATE INDEX IF NOT EXISTS "IX_AITests_CreatedAt" ON "AITests"("CreatedAt" DESC);
CREATE INDEX IF NOT EXISTS "IX_AITests_CompletedAt" ON "AITests"("CompletedAt");

-- Verify table creation
SELECT COUNT(*) as table_exists FROM information_schema.tables 
WHERE table_name = 'AITests';
