import { Migration } from '@medusajs/framework/mikro-orm/migrations'

export class Migration20261216000000 extends Migration {
  async up() {
    this.addSql(`create table shop_claim (
      id uuid primary key, customer_id text not null, order_id text not null,
      display_id text not null, email text not null, item_id text not null,
      product text not null, quantity integer not null check (quantity > 0),
      issue text not null, preference text not null, flag text not null,
      status text not null, history jsonb not null, version integer not null default 1,
      updated_at timestamptz not null default now(), unique(order_id, item_id)
    )`)
    this.addSql('create index shop_claim_updated on shop_claim(updated_at desc)')
    this.addSql(`create table shop_claim_file (
      id uuid primary key, claim_id uuid not null references shop_claim(id) on delete cascade,
      mime text not null, content bytea not null
    )`)
  }

  async down() {
    this.addSql('drop table shop_claim_file')
    this.addSql('drop table shop_claim')
  }
}
