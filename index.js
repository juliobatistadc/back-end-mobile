import 'dotenv/config';
import express from 'express';
import connect from "./sync.js";
import rotas from './rotas/rotas.js';
import cors from "cors";
import cookieParser from "cookie-parser";

import "./redis/config/redis.js"

const app = express();
app.use(cors({
  origin: ["http://10.0.2.2:8081", "http://localhost:8081"],
  credentials: true
}))


const port = 3000;

app.use(express.json())
app.use(cookieParser())
app.use(rotas)

await connect();

app.listen(port, () => {
  console.log(`Example app listening on port ${port}`);
});