-- EcoWatch - Global Anonymous Environmental Pollution Reporting Platform
-- Supabase Schema & Initial SQL Migration File

-- Enable Postgres Extensions if needed
create extension if not exists "uuid-ossp";

-- 1. PROFILES Table (User metrics with administrative access guards)
create table if not exists public.profiles (
  id uuid references auth.users on delete cascade primary key,
  email text unique not null,
  full_name text not null,
  anonymous_name text not null unique,
  points integer default 0 check (points >= 0),
  country text not null,
  city text not null,
  role text default 'reporter' check (role in ('admin', 'reporter')),
  badges text[] default '{}'::text[],
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Turn on Row Level Security (RLS) on profiles
alter table public.profiles enable row level security;

-- RLS Policies for Profiles:
-- Reporters can only read their own profile details to protect identity.
create policy "Users can view own premium profile data"
  on public.profiles for select
  using (auth.uid() = id);

-- Admins can query all profiles for moderation boards.
create policy "Admins can view and edit all profile credentials"
  on public.profiles for all
  using (
    exists (
      select 1 from public.profiles
      where id = auth.uid() and role = 'admin'
    )
  );


-- 2. REPORTS Table (Anonymous ecological reports)
create table if not exists public.reports (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references public.profiles(id) on delete set null,
  anonymous_name text not null,
  image_url text not null,
  description text not null,
  category text not null,
  country text not null,
  city text not null,
  address text not null,
  latitude double precision not null,
  longitude double precision not null,
  report_date date default current_date not null,
  severity_score integer not null check (severity_score between 1 and 10),
  ai_verified boolean default false,
  ai_details jsonb, -- {severity, suggestedAction, impact, authority, confidence}
  shares_count integer default 0 check (shares_count >= 0),
  status text default 'Pending' check (status in ('Pending', 'Under Review', 'Accepted', 'Resolved', 'Rejected')),
  assigned_authority text default 'NEMA',
  flagged boolean default false,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.reports enable row level security;

-- Anyone can read reports (feed, explore, map are publicly open to build social movement)
create policy "Reports are publicly visible"
  on public.reports for select
  using (true);

-- Authenticated reporters can create reports
create policy "Authenticated users can submit reports"
  on public.reports for insert
  with check (auth.uid() = user_id);

-- Admins can update any report (status, flags, escalation)
create policy "Admins can update report details"
  on public.reports for update
  using (
    exists (
      select 1 from public.profiles
      where id = auth.uid() and role = 'admin'
    )
  );


-- 3. LIKES Table (Tracks user likes, giving point bonuses)
create table if not exists public.likes (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references public.profiles(id) on delete cascade not null,
  report_id uuid references public.reports(id) on delete cascade not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  unique (user_id, report_id)
);

alter table public.likes enable row level security;

create policy "Likes are visible publicly" on public.likes for select using (true);
create policy "Users can toggle likes on reports" on public.likes for insert with check (auth.uid() = user_id);
create policy "Users can untoggle likes" on public.likes for delete using (auth.uid() = user_id);


-- 4. COMMENTS Table (Social discussion threads)
create table if not exists public.comments (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references public.profiles(id) on delete cascade not null,
  anonymous_name text not null,
  report_id uuid references public.reports(id) on delete cascade not null,
  comment_text text not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.comments enable row level security;

create policy "Comments are visible publicly" on public.comments for select using (true);
create policy "Users can write comments" on public.comments for insert with check (auth.uid() = user_id);
create policy "Users can delete own comments" on public.comments for delete using (auth.uid() = user_id);


-- 5. BOOKMARKS Table (Track report saves)
create table if not exists public.bookmarks (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references public.profiles(id) on delete cascade not null,
  report_id uuid references public.reports(id) on delete cascade not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  unique (user_id, report_id)
);

alter table public.bookmarks enable row level security;

create policy "Bookmarks are private" on public.bookmarks for select using (auth.uid() = user_id);
create policy "Users can add bookmarks" on public.bookmarks for insert with check (auth.uid() = user_id);
create policy "Users can remove bookmarks" on public.bookmarks for delete using (auth.uid() = user_id);


-- 6. PARTNER STORES Table (Shop databases supporting eco-voucher redemptions)
create table if not exists public.stores (
  id uuid default uuid_generate_v4() primary key,
  name text not null,
  country text not null,
  address text not null,
  latitude double precision not null,
  longitude double precision not null,
  voucher_support boolean default true,
  contact_info text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.stores enable row level security;

create policy "Anyone can explore partner stores" on public.stores for select using (true);
create policy "Admins can edit store listings" on public.stores for all using (
  exists (select 1 from public.profiles where id = auth.uid() and role = 'admin')
);


-- 7. VOUCHERS Table (Milestone reward codes matching local store countries)
create table if not exists public.vouchers (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references public.profiles(id) on delete cascade not null,
  code text unique not null,
  country text not null,
  reward_value numeric(10,2) not null,
  expiration_date date not null,
  status text default 'Active' check (status in ('Active', 'Redeemed', 'Expired')),
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.vouchers enable row level security;

create policy "Users can list their vouchers" on public.vouchers for select using (auth.uid() = user_id);
create policy "Admins can scan and redeem vouchers" on public.vouchers for all using (
  exists (select 1 from public.profiles where id = auth.uid() and role = 'admin')
);


-- 8. NOTIFICATIONS Table (Real-time updates & achievements)
create table if not exists public.notifications (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references public.profiles(id) on delete cascade not null,
  title text not null,
  body text not null,
  notif_type text not null, -- 'like', 'comment', 'voucher', 'status', 'ai'
  is_read boolean default false,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.notifications enable row level security;

create policy "Users can retrieve their own alerts" on public.notifications for select using (auth.uid() = user_id);
create policy "System can update reads" on public.notifications for update using (auth.uid() = user_id);


-- 9. FOLLOWS Table (Environmental topics selection)
create table if not exists public.follows (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references public.profiles(id) on delete cascade not null,
  topic text not null, -- e.g., 'Illegal Dumping', 'Ocean Trash', 'Air Quality'
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  unique (user_id, topic)
);

alter table public.follows enable row level security;

create policy "Users can view their followed topics" on public.follows for select using (auth.uid() = user_id);
create policy "Users can follow topics" on public.follows for insert with check (auth.uid() = user_id);
create policy "Users can unfollow topics" on public.follows for delete using (auth.uid() = user_id);


-- 10. REWARDS Table (Historical milestones catalog)
create table if not exists public.rewards (
  id uuid default uuid_generate_v4() primary key,
  milestone_points integer unique not null,
  title text not null,
  description text not null,
  value_usd numeric(6,2) not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.rewards enable row level security;
create policy "Public rewards view" on public.rewards for select using (true);


-- 11. ADMIN LOGS Table (Traceable security logging)
create table if not exists public.admin_logs (
  id uuid default uuid_generate_v4() primary key,
  admin_id uuid references public.profiles(id) on delete set null,
  action text not null,
  target_id text not null,
  details text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.admin_logs enable row level security;
create policy "Only admins can read audit logs" on public.admin_logs for select using (
  exists (select 1 from public.profiles where id = auth.uid() and role = 'admin')
);


-- TRIGGERS & FUNCTIONS FOR POINTS AND VOUCHERS

-- Trigger to award points on likes, comments, and resolutions
create or replace function public.award_points_workflow()
returns trigger as $$
declare
  target_user uuid;
  award_val integer;
  current_pts integer;
  new_pts integer;
  v_code text;
  v_country text;
begin
  -- Resolve report owner and points amount
  if TG_OP = 'INSERT' then
    if TG_TABLE_NAME = 'likes' then
      select user_id into target_user from public.reports where id = NEW.report_id;
      award_val := 1;
    elsif TG_TABLE_NAME = 'comments' then
      select user_id into target_user from public.reports where id = NEW.report_id;
      award_val := 3;
    end if;
  elsif TG_OP = 'UPDATE' and TG_TABLE_NAME = 'reports' then
    if OLD.status != 'Resolved' and NEW.status = 'Resolved' then
      target_user := NEW.user_id;
      award_val := 100; -- Authority Verified Action
    end if;
  end if;

  if target_user is not null then
    -- Apply points
    update public.profiles
    set points = points + award_val
    where id = target_user
    returning points, country into new_pts, v_country;

    -- Check voucher unlocks
    if (new_pts - award_val) < 500 and new_pts >= 500 then
      v_code := 'ECO-' || upper(substring(v_country from 1 for 3)) || '-M1-' || floor(random()*9000+1000)::text;
      insert into public.vouchers(user_id, code, country, reward_value, expiration_date)
      values (target_user, v_code, v_country, 10.00, current_date + interval '6 months');

      insert into public.notifications(user_id, title, body, notif_type)
      values (target_user, '🌟 Voucher Unlocked!', 'You crossed 500 points! Enjoy a local $10 Voucher.', 'voucher');
    end if;
  end if;

  return NEW;
end;
$$ language plpgsql security definer;

-- Bind triggers
create trigger trigger_points_on_like
  after insert on public.likes
  for each row execute function public.award_points_workflow();

create trigger trigger_points_on_comment
  after insert on public.comments
  for each row execute function public.award_points_workflow();

create trigger trigger_points_on_resolution
  after update of status on public.reports
  for each row execute function public.award_points_workflow();


-- STORAGE SEED SETUP
-- Inserts default containers for report pictures and icons
-- Note: Supabase Storage configurations go into local config files or direct console calls.
