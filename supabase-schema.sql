-- ADMIN TOKO: skema database Supabase
-- Jalankan seluruh isi file ini di Supabase Dashboard > SQL Editor.
-- Buat SATU akun admin melalui Authentication > Users. Matikan public sign-ups setelah akun dibuat.

create extension if not exists pgcrypto;

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(), user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  name text not null, category text default '', unit text default 'unit',
  stock_full integer not null default 0 check (stock_full >= 0), stock_empty integer not null default 0 check (stock_empty >= 0),
  cost_price numeric(14,2) not null default 0 check (cost_price >= 0), sale_price numeric(14,2) not null default 0 check (sale_price >= 0),
  created_at timestamptz not null default now()
);
create table if not exists public.customers (
  id uuid primary key default gen_random_uuid(), user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  name text not null, total_debt numeric(14,2) not null default 0, created_at timestamptz not null default now()
);
create table if not exists public.customer_prices (
  id uuid primary key default gen_random_uuid(), user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  customer_id uuid not null references public.customers(id) on delete cascade, product_id uuid not null references public.products(id) on delete cascade,
  price numeric(14,2) not null check(price >= 0), unique(customer_id,product_id)
);
create table if not exists public.transactions (
  id uuid primary key default gen_random_uuid(), user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  channel text not null check(channel in ('warung','delivery')), transaction_date date not null default current_date,
  customer_id uuid references public.customers(id) on delete set null, customer_name text not null default 'Umum',
  payment_method text not null check(payment_method in ('tunai','transfer','utang')),
  total_amount numeric(14,2) not null default 0, total_cost numeric(14,2) not null default 0,
  paid_amount numeric(14,2) not null default 0, debt_amount numeric(14,2) not null default 0,
  note text default '', item_summary text default '', created_at timestamptz not null default now()
);
create table if not exists public.transaction_items (
  id uuid primary key default gen_random_uuid(), user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  transaction_id uuid not null references public.transactions(id) on delete cascade,
  product_id uuid references public.products(id) on delete set null, product_name text not null,
  quantity integer not null check(quantity > 0), sale_type text not null check(sale_type in ('isi','tukar','kosong')),
  unit_price numeric(14,2) not null default 0, unit_cost numeric(14,2) not null default 0,
  subtotal numeric(14,2) not null default 0, cost_total numeric(14,2) not null default 0
);
create table if not exists public.purchases (
  id uuid primary key default gen_random_uuid(), user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  product_id uuid references public.products(id) on delete set null, product_name text not null,
  quantity integer not null check(quantity > 0), purchase_date date not null default current_date, note text default '', created_at timestamptz not null default now()
);
create table if not exists public.requests (
  id uuid primary key default gen_random_uuid(), user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  customer_name text not null, items_text text not null, channel text not null default 'delivery' check(channel in ('warung','delivery')), request_date date not null default current_date,
  delivered boolean not null default false, created_at timestamptz not null default now()
);
create table if not exists public.expenses (
  id uuid primary key default gen_random_uuid(), user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  expense_date date not null default current_date, category text not null, amount numeric(14,2) not null check(amount > 0), note text default '', created_at timestamptz not null default now()
);
create table if not exists public.debt_payments (
  id uuid primary key default gen_random_uuid(), user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  transaction_id uuid not null references public.transactions(id) on delete cascade,
  payment_date date not null default current_date, amount numeric(14,2) not null check(amount > 0), method text not null check(method in ('tunai','transfer')),
  created_at timestamptz not null default now()
);

-- Aktifkan Row Level Security. Setiap akun hanya dapat melihat/mengubah baris miliknya sendiri.
do $$ declare t text; begin
  foreach t in array array['products','customers','customer_prices','transactions','transaction_items','purchases','requests','expenses','debt_payments'] loop
    execute format('alter table public.%I enable row level security',t);
    execute format('drop policy if exists owner_all on public.%I',t);
    execute format('create policy owner_all on public.%I for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid())',t);
  end loop;
end $$;

-- Pembuatan transaksi dan perubahan stok dilakukan dalam satu transaksi database.
create or replace function public.create_transaction(p_transaction jsonb, p_items jsonb)
returns uuid language plpgsql security invoker set search_path=public as $$
declare
  v_tx_id uuid; v_item jsonb; v_product public.products%rowtype; v_qty integer;
  v_type text; v_price numeric; v_cost numeric; v_total numeric:=0; v_cost_total numeric:=0;
  v_paid numeric; v_debt numeric; v_summary text:=''; v_name text;
begin
  if jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items)=0 then raise exception 'Tambahkan minimal satu barang.'; end if;
  for v_item in select value from jsonb_array_elements(p_items) loop
    select * into v_product from public.products where id=(v_item->>'product_id')::uuid and user_id=auth.uid() for update;
    if not found then raise exception 'Produk tidak ditemukan.'; end if;
    v_qty:=(v_item->>'quantity')::integer; v_type:=v_item->>'sale_type';
    if v_qty<=0 then raise exception 'Jumlah barang harus lebih dari nol.'; end if;
    if v_type not in ('isi','tukar','kosong') then raise exception 'Jenis transaksi tidak valid.'; end if;
    if v_type in ('isi','tukar') and v_product.stock_full<v_qty then raise exception 'Stok isi % tidak mencukupi. Tersedia: %',v_product.name,v_product.stock_full; end if;
    if v_type='kosong' and v_product.stock_empty<v_qty then raise exception 'Stok kosong % tidak mencukupi. Tersedia: %',v_product.name,v_product.stock_empty; end if;
    v_price:=(v_item->>'unit_price')::numeric; v_cost:=coalesce((v_item->>'unit_cost')::numeric,v_product.cost_price);
    v_total:=v_total+(v_qty*v_price); v_cost_total:=v_cost_total+(v_qty*v_cost);
    v_name:=v_product.name; v_summary:=v_summary||case when v_summary='' then '' else ', ' end||v_name||' x'||v_qty||' ('||v_type||')';
  end loop;
  v_paid:=coalesce((p_transaction->>'paid_amount')::numeric,0);
  if v_paid<0 or v_paid>v_total then raise exception 'Jumlah pembayaran tidak valid.'; end if;
  if p_transaction->>'payment_method' <> 'utang' and v_paid not in (0,v_total) then raise exception 'Pembayaran tunai/transfer harus lunas.'; end if;
  if p_transaction->>'payment_method' <> 'utang' then v_paid:=v_total; end if;
  v_debt:=v_total-v_paid;
  insert into public.transactions(channel,transaction_date,customer_id,customer_name,payment_method,total_amount,total_cost,paid_amount,debt_amount,note,item_summary)
  values(p_transaction->>'channel',(p_transaction->>'transaction_date')::date,nullif(p_transaction->>'customer_id','')::uuid,coalesce(nullif(p_transaction->>'customer_name',''),'Umum'),p_transaction->>'payment_method',v_total,v_cost_total,v_paid,v_debt,coalesce(p_transaction->>'note',''),v_summary)
  returning id into v_tx_id;
  for v_item in select value from jsonb_array_elements(p_items) loop
    select * into v_product from public.products where id=(v_item->>'product_id')::uuid and user_id=auth.uid() for update;
    v_qty:=(v_item->>'quantity')::integer; v_type:=v_item->>'sale_type'; v_price:=(v_item->>'unit_price')::numeric; v_cost:=(v_item->>'unit_cost')::numeric;
    if v_type in ('isi','tukar') then update public.products set stock_full=stock_full-v_qty where id=v_product.id; end if;
    if v_type='tukar' then update public.products set stock_empty=stock_empty+v_qty where id=v_product.id; end if;
    if v_type='kosong' then update public.products set stock_empty=stock_empty-v_qty where id=v_product.id; end if;
    insert into public.transaction_items(transaction_id,product_id,product_name,quantity,sale_type,unit_price,unit_cost,subtotal,cost_total)
    values(v_tx_id,v_product.id,v_product.name,v_qty,v_type,v_price,v_cost,v_qty*v_price,v_qty*v_cost);
  end loop;
  if v_debt>0 and nullif(p_transaction->>'customer_id','') is not null then update public.customers set total_debt=total_debt+v_debt where id=(p_transaction->>'customer_id')::uuid and user_id=auth.uid(); end if;
  return v_tx_id;
end $$;

create or replace function public.delete_transaction(p_transaction_id uuid)
returns void language plpgsql security invoker set search_path=public as $$
declare v_tx public.transactions%rowtype; v_item public.transaction_items%rowtype;
begin
  select * into v_tx from public.transactions where id=p_transaction_id and user_id=auth.uid() for update;
  if not found then raise exception 'Transaksi tidak ditemukan.'; end if;
  for v_item in select * from public.transaction_items where transaction_id=p_transaction_id and user_id=auth.uid() loop
    if v_item.product_id is not null then
      if v_item.sale_type in ('isi','tukar') then update public.products set stock_full=stock_full+v_item.quantity where id=v_item.product_id and user_id=auth.uid(); end if;
      if v_item.sale_type='tukar' then update public.products set stock_empty=stock_empty-v_item.quantity where id=v_item.product_id and user_id=auth.uid(); end if;
      if v_item.sale_type='kosong' then update public.products set stock_empty=stock_empty+v_item.quantity where id=v_item.product_id and user_id=auth.uid(); end if;
    end if;
  end loop;
  if v_tx.customer_id is not null and v_tx.debt_amount>0 then update public.customers set total_debt=greatest(0,total_debt-v_tx.debt_amount) where id=v_tx.customer_id and user_id=auth.uid(); end if;
  delete from public.transactions where id=p_transaction_id and user_id=auth.uid();
end $$;

create or replace function public.record_purchase(p_product_id uuid,p_quantity integer,p_purchase_date date,p_note text default '')
returns uuid language plpgsql security invoker set search_path=public as $$
declare v_product public.products%rowtype; v_id uuid;
begin
  if p_quantity<=0 then raise exception 'Jumlah harus lebih dari nol.'; end if;
  select * into v_product from public.products where id=p_product_id and user_id=auth.uid() for update;
  if not found then raise exception 'Produk tidak ditemukan.'; end if;
  update public.products set stock_full=stock_full+p_quantity where id=p_product_id;
  insert into public.purchases(product_id,product_name,quantity,purchase_date,note) values(p_product_id,v_product.name,p_quantity,p_purchase_date,coalesce(p_note,'')) returning id into v_id;
  return v_id;
end $$;

create or replace function public.record_debt_payment(p_transaction_id uuid,p_amount numeric,p_payment_date date,p_method text)
returns uuid language plpgsql security invoker set search_path=public as $$
declare v_tx public.transactions%rowtype; v_id uuid;
begin
  if p_amount<=0 then raise exception 'Jumlah pembayaran harus lebih dari nol.'; end if;
  select * into v_tx from public.transactions where id=p_transaction_id and user_id=auth.uid() for update;
  if not found then raise exception 'Transaksi tidak ditemukan.'; end if;
  if p_amount>v_tx.debt_amount then raise exception 'Pembayaran melebihi sisa utang.'; end if;
  insert into public.debt_payments(transaction_id,payment_date,amount,method) values(p_transaction_id,p_payment_date,p_amount,p_method) returning id into v_id;
  update public.transactions set paid_amount=paid_amount+p_amount,debt_amount=debt_amount-p_amount where id=p_transaction_id;
  if v_tx.customer_id is not null then update public.customers set total_debt=greatest(0,total_debt-p_amount) where id=v_tx.customer_id and user_id=auth.uid(); end if;
  return v_id;
end $$;

grant execute on function public.create_transaction(jsonb,jsonb) to authenticated;
grant execute on function public.delete_transaction(uuid) to authenticated;
grant execute on function public.record_purchase(uuid,integer,date,text) to authenticated;
grant execute on function public.record_debt_payment(uuid,numeric,date,text) to authenticated;

-- Mengedit transaksi: stok lama dikembalikan, lalu transaksi baru diterapkan pada ID yang sama.
-- Untuk menjaga riwayat pembayaran tetap konsisten, transaksi dengan pembayaran utang yang sudah tercatat tidak dapat diedit.
create or replace function public.update_transaction(p_transaction_id uuid,p_transaction jsonb,p_items jsonb)
returns void language plpgsql security invoker set search_path=public as $$
declare
  v_tx public.transactions%rowtype; v_old public.transaction_items%rowtype; v_item jsonb; v_product public.products%rowtype;
  v_qty integer; v_type text; v_price numeric; v_cost numeric; v_total numeric:=0; v_cost_total numeric:=0;
  v_paid numeric; v_debt numeric; v_summary text:='';
 begin
  select * into v_tx from public.transactions where id=p_transaction_id and user_id=auth.uid() for update;
  if not found then raise exception 'Transaksi tidak ditemukan.'; end if;
  if exists(select 1 from public.debt_payments where transaction_id=p_transaction_id and user_id=auth.uid()) then
    raise exception 'Transaksi dengan riwayat pembayaran utang tidak dapat diedit.';
  end if;
  for v_old in select * from public.transaction_items where transaction_id=p_transaction_id and user_id=auth.uid() loop
    if v_old.product_id is not null then
      if v_old.sale_type in ('isi','tukar') then update public.products set stock_full=stock_full+v_old.quantity where id=v_old.product_id and user_id=auth.uid(); end if;
      if v_old.sale_type='tukar' then update public.products set stock_empty=stock_empty-v_old.quantity where id=v_old.product_id and user_id=auth.uid(); end if;
      if v_old.sale_type='kosong' then update public.products set stock_empty=stock_empty+v_old.quantity where id=v_old.product_id and user_id=auth.uid(); end if;
    end if;
  end loop;
  if v_tx.customer_id is not null and v_tx.debt_amount>0 then update public.customers set total_debt=greatest(0,total_debt-v_tx.debt_amount) where id=v_tx.customer_id and user_id=auth.uid(); end if;
  delete from public.transaction_items where transaction_id=p_transaction_id and user_id=auth.uid();
  for v_item in select value from jsonb_array_elements(p_items) loop
    select * into v_product from public.products where id=(v_item->>'product_id')::uuid and user_id=auth.uid() for update;
    if not found then raise exception 'Produk tidak ditemukan.'; end if;
    v_qty:=(v_item->>'quantity')::integer; v_type:=v_item->>'sale_type'; v_price:=(v_item->>'unit_price')::numeric; v_cost:=(v_item->>'unit_cost')::numeric;
    if v_qty<=0 then raise exception 'Jumlah barang harus lebih dari nol.'; end if;
    if v_type in ('isi','tukar') and v_product.stock_full<v_qty then raise exception 'Stok isi % tidak mencukupi.',v_product.name; end if;
    if v_type='kosong' and v_product.stock_empty<v_qty then raise exception 'Stok kosong % tidak mencukupi.',v_product.name; end if;
    v_total:=v_total+v_qty*v_price; v_cost_total:=v_cost_total+v_qty*v_cost;
    v_summary:=v_summary||case when v_summary='' then '' else ', ' end||v_product.name||' x'||v_qty||' ('||v_type||')';
  end loop;
  v_paid:=coalesce((p_transaction->>'paid_amount')::numeric,0);
  if p_transaction->>'payment_method'<>'utang' then v_paid:=v_total; end if;
  if v_paid<0 or v_paid>v_total then raise exception 'Jumlah pembayaran tidak valid.'; end if;
  v_debt:=v_total-v_paid;
  update public.transactions set channel=p_transaction->>'channel',transaction_date=(p_transaction->>'transaction_date')::date,
    customer_id=nullif(p_transaction->>'customer_id','')::uuid,customer_name=coalesce(nullif(p_transaction->>'customer_name',''),'Umum'),
    payment_method=p_transaction->>'payment_method',total_amount=v_total,total_cost=v_cost_total,paid_amount=v_paid,debt_amount=v_debt,
    note=coalesce(p_transaction->>'note',''),item_summary=v_summary where id=p_transaction_id and user_id=auth.uid();
  for v_item in select value from jsonb_array_elements(p_items) loop
    select * into v_product from public.products where id=(v_item->>'product_id')::uuid and user_id=auth.uid() for update;
    v_qty:=(v_item->>'quantity')::integer; v_type:=v_item->>'sale_type'; v_price:=(v_item->>'unit_price')::numeric; v_cost:=(v_item->>'unit_cost')::numeric;
    if v_type in ('isi','tukar') then update public.products set stock_full=stock_full-v_qty where id=v_product.id; end if;
    if v_type='tukar' then update public.products set stock_empty=stock_empty+v_qty where id=v_product.id; end if;
    if v_type='kosong' then update public.products set stock_empty=stock_empty-v_qty where id=v_product.id; end if;
    insert into public.transaction_items(transaction_id,product_id,product_name,quantity,sale_type,unit_price,unit_cost,subtotal,cost_total)
    values(p_transaction_id,v_product.id,v_product.name,v_qty,v_type,v_price,v_cost,v_qty*v_price,v_qty*v_cost);
  end loop;
  if nullif(p_transaction->>'customer_id','') is not null and v_debt>0 then update public.customers set total_debt=total_debt+v_debt where id=(p_transaction->>'customer_id')::uuid and user_id=auth.uid(); end if;
end $$;
grant execute on function public.update_transaction(uuid,jsonb,jsonb) to authenticated;
