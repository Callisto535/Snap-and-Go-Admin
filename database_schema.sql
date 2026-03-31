-- Snap & Go Self Checkout schema (PostgreSQL/Supabase)

create table if not exists products (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  price numeric(10, 2) not null,
  stock integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists sales (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references products(id) on delete cascade,
  quantity integer not null check (quantity > 0),
  total numeric(10, 2) not null,
  occurred_at timestamptz not null default now()
);

create table if not exists activity_logs (
  id uuid primary key default gen_random_uuid(),
  level text not null check (level in ('info', 'warning', 'success')),
  message text not null,
  occurred_at timestamptz not null default now()
);

create index if not exists idx_sales_occurred_at on sales (occurred_at desc);
create index if not exists idx_activity_logs_occurred_at on activity_logs (occurred_at desc);

-- Seed products (15 items)
insert into products (name, price, stock)
values
  ('Mama Cup', 1.50, 82),
  ('Singha Soda', 0.90, 38),
  ('Coca-Cola', 1.10, 64),
  ('Pepsi', 1.05, 52),
  ('Sprite', 1.00, 58),
  ('Fanta Orange', 1.00, 41),
  ('Red Bull', 2.20, 29),
  ('Aqua Water', 0.70, 75),
  ('Oreo', 1.30, 47),
  ('KitKat', 1.25, 33),
  ('Doritos Nacho', 1.80, 22),
  ('Pringles Original', 2.50, 18),
  ('Nissin Cup Noodles', 1.60, 40),
  ('Cheetos', 1.40, 36),
  ('Lay''s Classic', 1.70, 26)
on conflict (name) do nothing;

-- Seed 10 days of sales (1 sale per product per day)
with base as (
  select
    p.id as product_id,
    p.price as price,
    p.name as name,
    d.day_series as day_series,
    row_number() over (order by p.name, d.day_series) as rn
  from products p
  cross join generate_series(current_date - interval '9 days', current_date, interval '1 day') as d(day_series)
)
insert into sales (product_id, quantity, total, occurred_at)
select
  product_id,
  (rn % 3) + 1 as quantity,
  price * ((rn % 3) + 1) as total,
  day_series + ((rn % 10) + 8) * interval '1 hour' as occurred_at
from base;
