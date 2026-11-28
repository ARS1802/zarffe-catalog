import { createConnection } from "mysql2/promise";
import "dotenv/config";

const connection = await createConnection({
  host: "127.0.0.1",
  port: Number(process.env.MYSQL_PORT),
  user: "root",
  password: process.env.MYSQL_ROOT_PASSWORD,
});

try {
  for (let attempt = 1; attempt <= 5; attempt++) {
    const [rows] = await connection.query("SELECT CONNECTION_ID() AS id, 1 AS ok");
    console.log(`Consulta ${attempt}/5: conexão ${rows[0].id}, resultado ${rows[0].ok}`);
    if (attempt < 5) await new Promise((resolve) => setTimeout(resolve, 1000));
  }
  console.log("Conexão estável durante as cinco consultas.");
} finally {
  await connection.end();
}
