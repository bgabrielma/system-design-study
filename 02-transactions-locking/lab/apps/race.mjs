import { Pool } from "pg";

const pool = new Pool({
  host: "localhost",
  port: 5434,
  user: "postgres",
  password: "lab",
  database: "shop",
});

const withTransaction = async (callback) => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");
    const result = await callback(client);
    await client.query("COMMIT");
    return result;
  } catch (err) {
    await client.query("ROLLBACK");

    if (err.code === "40001") {
      console.log("Transaction failed due to serialization error. Retrying...");
      return withTransaction(callback);
    }

    throw err;
  } finally {
    client.release();
  }
};

const buyTicket = async (buyerName) => {
  const result = await withTransaction(async (client) => {
    console.log(
      `Buyer ${buyerName} is trying to buy a ticket... at ${new Date().toISOString()}`,
    );
    const { rows } = await client.query(
      "SELECT id, tickets_left FROM events WHERE name = $1",
      ["F1 Race"],
    );

    const eventId = rows[0].id;
    const ticketsLeft = rows[0].tickets_left;
    if (ticketsLeft === 0) {
      throw new Error("sold out");
    }

    // Simulate some work being done
    await new Promise((resolve) => setTimeout(resolve, 200));

    const result = await client.query(
      "UPDATE events SET tickets_left = tickets_left - 1 WHERE id = $1 AND tickets_left > 0",
      [eventId],
    );

    const rowCount = result.rowCount;

    if (rowCount === 0) {
      throw new Error("sold out");
    }

    const buyer = await client.query("SELECT id FROM users WHERE name = $1", [
      buyerName,
    ]);

    await client.query(
      "INSERT INTO orders (event_id, buyer_id) VALUES ($1, $2)",
      [eventId, buyer.rows[0].id],
    );

    return rowCount;
  });

  console.log(
    `Buyer ${buyerName} successfully bought a ticket. Tickets left: ${result} at ${new Date().toISOString()}`,
  );

  return result;
};

// Start every run with one ticket and no orders
const reset = async () => {
  await pool.query("DELETE FROM orders");
  await pool.query("UPDATE events SET tickets_left = 1 WHERE name = $1", [
    "F1 Race",
  ]);
};

const printState = async () => {
  const event = await pool.query(
    "SELECT tickets_left FROM events WHERE name = $1",
    ["F1 Race"],
  );
  const orders = await pool.query(
    "SELECT u.name AS buyer FROM orders o JOIN users u ON u.id = o.buyer_id",
  );

  console.log("tickets_left:", event.rows[0].tickets_left);
  console.log("orders:", orders.rows.length, orders.rows);
};

async function main() {
  await reset();

  const results = await Promise.allSettled([
    buyTicket("Ana"),
    buyTicket("Bob"),
  ]);
  console.log(results);

  await printState();
  await pool.end();
}

main();
