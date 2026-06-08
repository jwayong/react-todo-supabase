-- Create todos table
create table todos (
  id uuid default gen_random_uuid() primary key,
  title text not null,
  completed boolean default false not null,
  created_at timestamp with time zone default now() not null
);

-- Enable Row Level Security
alter table todos enable row level security;

-- Create policy to allow all operations (for local development)
create policy "Allow all operations on todos" on todos
  for all
  using (true)
  with check (true);
