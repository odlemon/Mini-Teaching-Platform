ALTER TABLE users ADD COLUMN first_name TEXT NOT NULL DEFAULT '';
ALTER TABLE users ADD COLUMN last_name TEXT NOT NULL DEFAULT '';

UPDATE users SET
  first_name = CASE
    WHEN trim(name) = '' THEN ''
    WHEN instr(trim(name), ' ') <= 0 THEN trim(name)
    ELSE trim(substr(trim(name), 1, instr(trim(name) || ' ', ' ') - 1))
  END,
  last_name = CASE
    WHEN trim(name) = '' THEN ''
    WHEN instr(trim(name), ' ') <= 0 THEN ''
    ELSE trim(substr(trim(name), instr(trim(name) || ' ', ' ')))
  END;

UPDATE users SET name = trim(COALESCE(first_name, '') || ' ' || COALESCE(last_name, ''));
