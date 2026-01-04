
import crypto from "crypto";
import express from "express";
import cors from "cors";

const app = express();
app.use(cors());

const SECRET_KEY = "CHANGE_THIS_SECRET_KEY";
const RESET_HOUR = 5;
const RESET_MIN = 30;

let history = [];

function getPeriodId() {
  const now = new Date();
  const ist = new Date(now.toLocaleString("en-US", { timeZone: "Asia/Kolkata" }));
  const y = ist.getFullYear();
  const m = String(ist.getMonth()+1).padStart(2,"0");
  const d = String(ist.getDate()).padStart(2,"0");

  const base = `${y}${m}${d}100010000`;
  const minutes = ist.getHours()*60 + ist.getMinutes();
  const resetMinutes = RESET_HOUR*60 + RESET_MIN;
  const round = minutes >= resetMinutes ? minutes-resetMinutes : (1440-resetMinutes)+minutes;

  return { period: `${base}${String(round).padStart(4,"0")}`, round };
}

function generateNumber() {
  const { period, round } = getPeriodId();
  const now = Date.now().toString();
  const hash = crypto.createHash("sha256").update(SECRET_KEY + period + now + round).digest("hex");
  const num = parseInt(hash.slice(0,8),16) % 10;

  const record = { period, number: num, time: new Date().toISOString() };
  history.unshift(record);
  history = history.slice(0,20);
  return record;
}

let current = generateNumber();
setInterval(() => {
  current = generateNumber();
}, 60000);

app.get("/current", (req,res)=>{
  res.json(current);
});

app.get("/history", (req,res)=>{
  res.json(history);
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, ()=>console.log("RNG server running"));
