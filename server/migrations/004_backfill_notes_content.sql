-- 003 had the condition the wrong way round, so nothing was copied.
UPDATE notes SET content = body WHERE content IS NULL;
