import { Migration } from '@medusajs/framework/mikro-orm/migrations'

// Contracts move from public uploads into the database, so only the admin API can read one.
export class Migration20261223000001 extends Migration {
  async up() {
    this.addSql(`create table if not exists shop_supplier_contract (
      id uuid primary key, name text not null, mime text not null, content bytea not null,
      created_at timestamptz not null default now()
    )`)
    this.addSql(`alter table shop_supplier
      add column if not exists contract_id uuid references shop_supplier_contract(id) on delete set null,
      drop column if exists contract_url`)
  }

  async down() {
    this.addSql(`alter table shop_supplier add column if not exists contract_url text,
      drop column if exists contract_id`)
    this.addSql('drop table if exists shop_supplier_contract')
  }
}
