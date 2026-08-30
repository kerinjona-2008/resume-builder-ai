-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- PROFILES
create table public.profiles (
    id uuid references auth.users on delete cascade primary key,
    name text not null,
    role text not null check (role in ('candidate', 'recruiter')),
    avatar_url text,
    skills text[] default '{}',
    experience_years integer default 0,
    resume_score integer default 0,
    created_at timestamptz default now() not null,
    updated_at timestamptz default now() not null
);

-- RESUMES
create table public.resumes (
    id uuid default gen_random_uuid() primary key,
    user_id uuid references auth.users on delete cascade not null,
    title text not null,
    file_path text,
    parsed_content jsonb,
    score integer default 0,
    created_at timestamptz default now() not null,
    updated_at timestamptz default now() not null
);

-- RESUME SECTIONS
create table public.resume_sections (
    id uuid default gen_random_uuid() primary key,
    resume_id uuid references public.resumes on delete cascade not null,
    section_type text not null,
    content jsonb not null,
    created_at timestamptz default now() not null
);

-- JOBS
create table public.jobs (
    id uuid default gen_random_uuid() primary key,
    recruiter_id uuid references auth.users on delete cascade not null,
    title text not null,
    company text not null,
    location text not null,
    salary text not null,
    experience_level text not null,
    employment_type text not null check (employment_type in ('remote', 'hybrid', 'on-site')),
    description text not null,
    requirements text[] default '{}',
    responsibilities text[] default '{}',
    benefits text[] default '{}',
    skills text[] default '{}',
    created_at timestamptz default now() not null,
    updated_at timestamptz default now() not null
);

-- SKILLS
create table public.skills (
    id uuid default gen_random_uuid() primary key,
    name text not null unique
);

-- JOB SKILLS (Join Table)
create table public.job_skills (
    job_id uuid references public.jobs on delete cascade not null,
    skill_id uuid references public.skills on delete cascade not null,
    primary key (job_id, skill_id)
);

-- RESUME SKILLS (Join Table)
create table public.resume_skills (
    resume_id uuid references public.resumes on delete cascade not null,
    skill_id uuid references public.skills on delete cascade not null,
    primary key (resume_id, skill_id)
);

-- APPLICATIONS
create table public.applications (
    id uuid default gen_random_uuid() primary key,
    candidate_id uuid references auth.users on delete cascade not null,
    job_id uuid references public.jobs on delete cascade not null,
    stage text not null check (stage in ('Applied', 'Screening', 'Interview', 'Offer', 'Rejected')) default 'Applied',
    match_score integer default 0,
    next_action text,
    created_at timestamptz default now() not null,
    updated_at timestamptz default now() not null
);

-- MATCH RESULTS
create table public.match_results (
    id uuid default gen_random_uuid() primary key,
    resume_id uuid references public.resumes on delete cascade not null,
    job_id uuid references public.jobs on delete cascade not null,
    overall_score integer not null,
    skills_score integer not null,
    experience_score integer not null,
    education_score integer not null,
    keywords_score integer not null,
    details jsonb default '{}'::jsonb not null,
    created_at timestamptz default now() not null
);

-- INTERVIEWS
create table public.interviews (
    id uuid default gen_random_uuid() primary key,
    user_id uuid references auth.users on delete cascade not null,
    application_id uuid references public.applications on delete cascade not null,
    type text not null, -- 'HR', 'Technical', 'Behavioral', 'System Design'
    difficulty text not null, -- 'Easy', 'Medium', 'Hard'
    score integer default 0,
    feedback jsonb default '{}'::jsonb,
    created_at timestamptz default now() not null
);

-- INTERVIEW QUESTIONS
create table public.interview_questions (
    id uuid default gen_random_uuid() primary key,
    interview_id uuid references public.interviews on delete cascade not null,
    question text not null,
    timer_seconds integer default 60,
    candidate_answer text,
    evaluation_score integer,
    evaluation_feedback text,
    created_at timestamptz default now() not null
);

-- COURSES
create table public.courses (
    id uuid default gen_random_uuid() primary key,
    title text not null,
    provider text not null,
    duration text not null,
    difficulty text not null,
    skills text[] default '{}',
    recommendation_reason text,
    progress integer default 0,
    created_at timestamptz default now() not null
);

-- SAVED JOBS
create table public.saved_jobs (
    id uuid default gen_random_uuid() primary key,
    user_id uuid references auth.users on delete cascade not null,
    job_id uuid references public.jobs on delete cascade not null,
    created_at timestamptz default now() not null,
    unique(user_id, job_id)
);

-- NOTIFICATIONS
create table public.notifications (
    id uuid default gen_random_uuid() primary key,
    user_id uuid references auth.users on delete cascade not null,
    title text not null,
    message text not null,
    read boolean default false not null,
    created_at timestamptz default now() not null
);

-- AI CONVERSATIONS
create table public.ai_conversations (
    id uuid default gen_random_uuid() primary key,
    user_id uuid references auth.users on delete cascade not null,
    messages jsonb default '[]'::jsonb not null,
    created_at timestamptz default now() not null,
    updated_at timestamptz default now() not null
);

-- Row Level Security (RLS) Configuration

alter table public.profiles enable row level security;
alter table public.resumes enable row level security;
alter table public.resume_sections enable row level security;
alter table public.jobs enable row level security;
alter table public.skills enable row level security;
alter table public.job_skills enable row level security;
alter table public.resume_skills enable row level security;
alter table public.applications enable row level security;
alter table public.match_results enable row level security;
alter table public.interviews enable row level security;
alter table public.interview_questions enable row level security;
alter table public.saved_jobs enable row level security;
alter table public.notifications enable row level security;
alter table public.ai_conversations enable row level security;

-- RLS POLICIES

-- PROFILES
create policy "Allow public read for profiles" on public.profiles
    for select using (true);

create policy "Allow users to update their own profile" on public.profiles
    for update using (auth.uid() = id);

create policy "Allow profile creation on signup" on public.profiles
    for insert with check (auth.uid() = id);

-- RESUMES
create policy "Allow users to manage their own resumes" on public.resumes
    for all using (auth.uid() = user_id);

-- RESUME SECTIONS
create policy "Allow users to manage sections through their resumes" on public.resume_sections
    for all using (
        exists (
            select 1 from public.resumes 
            where resumes.id = resume_sections.resume_id and resumes.user_id = auth.uid()
        )
    );

-- JOBS
create policy "Allow public read access to jobs" on public.jobs
    for select using (true);

create policy "Allow recruiters to manage their own jobs" on public.jobs
    for all using (
        exists (
            select 1 from public.profiles
            where profiles.id = auth.uid() and profiles.role = 'recruiter'
        )
    );

-- SKILLS
create policy "Allow public read for skills" on public.skills
    for select using (true);

create policy "Allow verified users to insert skills" on public.skills
    for insert with check (auth.uid() is not null);

-- JOB SKILLS
create policy "Allow public read for job skills" on public.job_skills
    for select using (true);

create policy "Allow job owners to manage job skills" on public.job_skills
    for all using (
        exists (
            select 1 from public.jobs
            where jobs.id = job_skills.job_id and jobs.recruiter_id = auth.uid()
        )
    );

-- RESUME SKILLS
create policy "Allow resume owners to manage resume skills" on public.resume_skills
    for all using (
        exists (
            select 1 from public.resumes
            where resumes.id = resume_skills.resume_id and resumes.user_id = auth.uid()
        )
    );

-- APPLICATIONS
create policy "Allow candidates to view and create applications" on public.applications
    for all using (auth.uid() = candidate_id or exists (
        select 1 from public.jobs
        where jobs.id = applications.job_id and jobs.recruiter_id = auth.uid()
    ));

-- MATCH RESULTS
create policy "Allow resume owners to view match results" on public.match_results
    for select using (
        exists (
            select 1 from public.resumes
            where resumes.id = match_results.resume_id and resumes.user_id = auth.uid()
        ) or exists (
            select 1 from public.jobs
            where jobs.id = match_results.job_id and jobs.recruiter_id = auth.uid()
        )
    );

create policy "Allow system to insert match results" on public.match_results
    for insert with check (auth.uid() is not null);

-- INTERVIEWS
create policy "Allow users to view their own interviews" on public.interviews
    for all using (auth.uid() = user_id or exists (
        select 1 from public.applications join public.jobs on jobs.id = applications.job_id
        where applications.id = interviews.application_id and jobs.recruiter_id = auth.uid()
    ));

-- INTERVIEW QUESTIONS
create policy "Allow interview owners to manage questions" on public.interview_questions
    for all using (
        exists (
            select 1 from public.interviews
            where interviews.id = interview_questions.interview_id 
            and (interviews.user_id = auth.uid() or exists (
                select 1 from public.applications join public.jobs on jobs.id = applications.job_id
                where applications.id = interviews.application_id and jobs.recruiter_id = auth.uid()
            ))
        )
    );

-- SAVED JOBS
create policy "Allow users to manage saved jobs" on public.saved_jobs
    for all using (auth.uid() = user_id);

-- NOTIFICATIONS
create policy "Allow users to manage notifications" on public.notifications
    for all using (auth.uid() = user_id);

-- AI CONVERSATIONS
create policy "Allow users to manage conversations" on public.ai_conversations
    for all using (auth.uid() = user_id);

-- Trigger to auto-update profiles on auth.users insert
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, name, role, avatar_url)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'name', 'User'),
    coalesce(new.raw_user_meta_data->>'role', 'candidate'),
    new.raw_user_meta_data->>'avatar_url'
  );
  return new;
end;
$$ language plpgsql security definer;

create or replace trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
