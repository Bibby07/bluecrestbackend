const express = require("express");
const fs = require("fs");
const cors = require("cors");
const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());

// Helper functions
function readData() {
  if (!fs.existsSync("data.json")) fs.writeFileSync("data.json", "{}");
  return JSON.parse(fs.readFileSync("data.json"));
}
function writeData(data) {
  fs.writeFileSync("data.json", JSON.stringify(data, null, 2));
}

// Register
app.post("/api/register", (req, res) => {
  const { name, email, password, balance } = req.body;
  const data = readData();
  data.users = data.users || [];
  if (data.users.find(u => u.email === email)) return res.json({ success: false, message: "Email exists" });
  const newUser = { name, email, password, balance: balance || 0 };
  data.users.push(newUser);
  writeData(data);
  res.json({ success: true, user: newUser });
});

// Login
app.post("/api/login", (req, res) => {
  const { email, password } = req.body;
  const data = readData();
  const user = (data.users || []).find(u => u.email === email && u.password === password);
  if (user) res.json({ success: true, user });
  else res.json({ success: false, message: "Invalid credentials" });
});

// Cards
app.get("/api/cards", (req, res) => {
  const email = req.query.email;
  const data = readData();
  data.cards = data.cards || {};
  res.json({ cards: data.cards[email] || [] });
});

// Loans
app.get("/api/loans", (req, res) => {
  const email = req.query.email;
  const data = readData();
  data.loans = data.loans || {};
  res.json({ loans: data.loans[email] || [] });
});

// Transactions
app.get("/api/transactions", (req, res) => {
  const email = req.query.email;
  const data = readData();
  data.transactions = data.transactions || {};
  res.json({ transactions: data.transactions[email] || [] });
});

// Chat
app.get("/api/chat/:email", (req, res) => {
  const email = req.params.email;
  const data = readData();
  data.chat = data.chat || {};
  res.json({ messages: data.chat[email] || [] });
});
app.post("/api/chat", (req, res) => {
  const { email, sender, message } = req.body;
  const data = readData();
  data.chat = data.chat || {};
  data.chat[email] = data.chat[email] || [];
  const msg = { sender, message, time: new Date().toISOString() };
  data.chat[email].push(msg);
  writeData(data);
  res.json({ success: true, message: msg });
});

// Start server
app.listen(PORT, () => console.log(`Server running at http://localhost:${PORT}`));