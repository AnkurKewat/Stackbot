-- Migration: add status & source columns to an existing tools table.
-- Run once against an already-initialized stackatlas_ai database.
-- (Fresh installs running schema.sql already include these columns.)

USE stackatlas_ai;

ALTER TABLE tools
  ADD COLUMN status ENUM('published', 'pending_review') NOT NULL DEFAULT 'published' AFTER is_featured,
  ADD COLUMN source VARCHAR(50) NOT NULL DEFAULT 'curated' AFTER status,
  ADD INDEX idx_tools_status (status);
