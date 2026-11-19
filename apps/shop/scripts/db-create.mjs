// Creates the database named in SHOP_DATABASE_URL; `medusa db:create` reads only a local .env file.
import pg from 'pg'

const url = new URL(process.env.SHOP_DATABASE_URL ?? '')
const name = decodeURIComponent(url.pathname.slice(1))
if (!/^[\w-]+$/.test(name)) throw new Error(`SHOP_DATABASE_URL needs a plain database name, got "${name}"`)

// CREATE DATABASE cannot run inside the database it creates, so connect to the server's default one.
url.pathname = '/postgres'
const client = new pg.Client({ connectionString: url.href })
await client.connect()
try {
  const { rowCount } = await client.query('select 1 from pg_database where datname = $1', [name])
  if (rowCount) console.log(`Database "${name}" already exists`)
  else {
    await client.query(`create database "${name}"`)
    console.log(`Created database "${name}"`)
  }
} finally {
  await client.end()
}
