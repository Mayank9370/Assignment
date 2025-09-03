# A comprehensive full-stack authentication application with Express backend, React frontend, and Supabase PostgreSQL. This will be an interview-ready implementation with token-based JWT authentication and a clean UI.

# Screenshot 
<img width="1920" height="1080" alt="Screenshot (18)" src="https://github.com/user-attachments/assets/d8c63728-327e-404e-b95a-f498393bc8c2" />

# Features
- JWT-based authentication system with register and login
- Express.js backend with protected API endpoints
- Single transaction API for inserting user and teacher data
- React frontend with authentication context and routing
- Users and Teachers data tables with relationship management
- Token-based API protection and authorization
- Responsive design with clean Tailwind styling
- Complete CRUD operations for both entities

# Project setup 
- clone the repository
## frontend : 
```
cd frontend
npm install react@18 react-dom@18 react-router-dom@7 lucide-react && npm install -D tailwindcss@4 @tailwindcss/vite@4 postcss autoprefixer
To start : npm run dev
```
## backend
```
cd backend
npm i .....

Add these variable in .env

# Supabase Configuration
VITE_SUPABASE_URL=....................
VITE_SUPABASE_ANON_KEY=.....................................
SUPABASE_SERVICE_ROLE_KEY=........................................

# JWT Secret (change this in production)
JWT_SECRET=jwt-secret-key

# Server Configuration
PORT=5000
```

# Run below commands in the supabase SQL Editor
```
-- Create auth_user table
CREATE TABLE IF NOT EXISTS auth_user (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    email text UNIQUE NOT NULL,
    first_name text NOT NULL,
    last_name text NOT NULL,
    password_hash text NOT NULL,
    created_at timestamptz DEFAULT now(),
    updated_at timestamptz DEFAULT now()
);

-- Create teachers table with 1-1 relationship to auth_user
CREATE TABLE IF NOT EXISTS teachers (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid UNIQUE NOT NULL REFERENCES auth_user(id) ON DELETE CASCADE,
    university_name text NOT NULL,
    gender text NOT NULL CHECK (gender IN ('Male', 'Female', 'Other')),
    year_joined integer NOT NULL CHECK (year_joined >= 1900 AND year_joined <= EXTRACT(year FROM now())),
    subject text NOT NULL,
    department text NOT NULL,
    created_at timestamptz DEFAULT now(),
    updated_at timestamptz DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE auth_user ENABLE ROW LEVEL SECURITY;
ALTER TABLE teachers ENABLE ROW LEVEL SECURITY;

-- Create policies for auth_user table
CREATE POLICY "Users can read all user data"
    ON auth_user
    FOR SELECT
    TO authenticated
    USING (true);

CREATE POLICY "Users can update their own data"
    ON auth_user
    FOR UPDATE
    TO authenticated
    USING (id = (current_setting('request.jwt.claims', true)::json->>'sub')::uuid);

-- Create policies for teachers table
CREATE POLICY "Anyone can read teacher data"
    ON teachers
    FOR SELECT
    TO authenticated
    USING (true);

CREATE POLICY "Users can update their own teacher data"
    ON teachers
    FOR UPDATE
    TO authenticated
    USING (user_id = (current_setting('request.jwt.claims', true)::json->>'sub')::uuid);

CREATE POLICY "Users can insert their own teacher data"
    ON teachers
    FOR INSERT
    TO authenticated
    WITH CHECK (user_id = (current_setting('request.jwt.claims', true)::json->>'sub')::uuid);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_auth_user_email ON auth_user(email);
CREATE INDEX IF NOT EXISTS idx_teachers_user_id ON teachers(user_id);

-- Create updated_at trigger function
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create triggers for updated_at
CREATE TRIGGER update_auth_user_updated_at 
    BEFORE UPDATE ON auth_user 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_teachers_updated_at 
    BEFORE UPDATE ON teachers 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
```
