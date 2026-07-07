-- Create task_statuses table
CREATE TABLE task_statuses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  "order" integer NOT NULL
);

-- Insert default statuses
INSERT INTO task_statuses (name, "order") VALUES
  ('Backlog', 1),
  ('To Do', 2),
  ('In Progress', 3),
  ('Paused', 4),
  ('Done', 5);

-- Enable RLS on task_statuses
ALTER TABLE task_statuses ENABLE ROW LEVEL SECURITY;

-- Everyone can read task_statuses
CREATE POLICY "Allow read access to task_statuses"
ON task_statuses FOR SELECT
TO authenticated
USING (true);

-- Create tasks table
CREATE TABLE tasks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  content text,
  status_id uuid NOT NULL REFERENCES task_statuses(id) ON DELETE CASCADE,
  created_by uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  "order" integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Enable RLS on tasks
ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;

-- Users can only see their own tasks
CREATE POLICY "Users can read their own tasks"
ON tasks FOR SELECT
TO authenticated
USING (auth.uid() = created_by);

-- Users can insert their own tasks
CREATE POLICY "Users can insert their own tasks"
ON tasks FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = created_by);

-- Users can update their own tasks
CREATE POLICY "Users can update their own tasks"
ON tasks FOR UPDATE
TO authenticated
USING (auth.uid() = created_by)
WITH CHECK (auth.uid() = created_by);

-- Users can delete their own tasks
CREATE POLICY "Users can delete their own tasks"
ON tasks FOR DELETE
TO authenticated
USING (auth.uid() = created_by);
