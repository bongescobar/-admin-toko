-- Jalankan sekali di Supabase Dashboard > SQL Editor.
-- Hanya produk bernama persis 'Gas LPG 3 kg' yang boleh memiliki stok kosong negatif.

alter table public.products drop constraint if exists products_stock_empty_check;
alter table public.products drop constraint if exists products_stock_empty_lpg_rule;
alter table public.products
  add constraint products_stock_empty_lpg_rule
  check (stock_empty >= 0 or name = 'Gas LPG 3 kg');

-- Saat pembelian Gas LPG 3 kg dicatat, stok isi bertambah
-- dan stok kosong berkurang dengan jumlah yang sama.
create or replace function public.record_purchase(
  p_product_id uuid,
  p_quantity integer,
  p_purchase_date date,
  p_note text default ''
)
returns uuid
language plpgsql
security invoker
set search_path=public
as $$
declare
  v_product public.products%rowtype;
  v_id uuid;
begin
  if p_quantity <= 0 then
    raise exception 'Jumlah harus lebih dari nol.';
  end if;

  select * into v_product
  from public.products
  where id = p_product_id and user_id = auth.uid()
  for update;

  if not found then
    raise exception 'Produk tidak ditemukan.';
  end if;

  if v_product.name = 'Gas LPG 3 kg' then
    update public.products
    set stock_full = stock_full + p_quantity,
        stock_empty = stock_empty - p_quantity
    where id = p_product_id and user_id = auth.uid();
  else
    update public.products
    set stock_full = stock_full + p_quantity
    where id = p_product_id and user_id = auth.uid();
  end if;

  insert into public.purchases(product_id, product_name, quantity, purchase_date, note)
  values(p_product_id, v_product.name, p_quantity, p_purchase_date, coalesce(p_note, ''))
  returning id into v_id;

  return v_id;
end;
$$;
