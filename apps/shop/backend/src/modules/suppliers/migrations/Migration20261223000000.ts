import { Migration } from '@medusajs/framework/mikro-orm/migrations'

export class Migration20261223000000 extends Migration {
  async up() {
    this.addSql(`create table if not exists shop_supplier (
      id uuid primary key, name text not null, location text not null,
      contact_name text not null, phone text, email text not null,
      cc_emails text[] not null default '{}', contract_url text, contract_name text,
      contract_start date, contract_end date,
      min_quantity integer check (min_quantity > 0),
      lead_time_days integer check (lead_time_days > 0),
      file_types text[] not null default '{}', min_dpi integer check (min_dpi > 0),
      print_methods text[] not null default '{}', notes text,
      active boolean not null default true,
      created_at timestamptz not null default now(),
      updated_at timestamptz not null default now(), deleted_at timestamptz
    )`)
    this.addSql(
      'create index if not exists shop_supplier_name on shop_supplier(lower(name)) where deleted_at is null',
    )
  }

  async down() {
    this.addSql('drop table if exists shop_supplier')
  }
}
