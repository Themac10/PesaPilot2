-- Add month and year columns to personal_income table
ALTER TABLE personal_income 
ADD COLUMN IF NOT EXISTS month INTEGER,
ADD COLUMN IF NOT EXISTS year INTEGER;

-- Add index for better query performance
CREATE INDEX IF NOT EXISTS idx_personal_income_month_year 
ON personal_income(user_id, month, year);

-- Update existing records to set month and year based on created_at
UPDATE personal_income 
SET 
  month = EXTRACT(MONTH FROM created_at),
  year = EXTRACT(YEAR FROM created_at)
WHERE month IS NULL OR year IS NULL;
