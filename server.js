const http = require("http");
const fs = require("fs");
const path = require("path");

const root = path.join(__dirname, "site");
const dataDir = path.join(__dirname, "data");
const dataFile = path.join(dataDir, "app-state.json");
const port = process.env.PORT || 3000;

const defaultState = {
  income: 1850,
  goalName: "Emergency fund",
  goalTarget: 600,
  semesterPlan: {
    tuition: 1200,
    books: 250,
    moveIn: 180,
    incomeChange: -150,
  },
  recurringExpenses: [
    { id: 101, label: "Spotify", category: "Subscriptions", amount: 10.99 },
    { id: 102, label: "Phone bill", category: "Subscriptions", amount: 35 },
  ],
  categories: [
    { id: 1, name: "Rent", budgeted: 700 },
    { id: 2, name: "Food", budgeted: 320 },
    { id: 3, name: "Transportation", budgeted: 120 },
    { id: 4, name: "Books", budgeted: 90 },
    { id: 5, name: "Fun", budgeted: 180 },
    { id: 6, name: "Subscriptions", budgeted: 45 },
  ],
  transactions: [
    { id: 1, label: "April rent", category: "Rent", amount: 700 },
    { id: 2, label: "Trader Joe's", category: "Food", amount: 86.45 },
    { id: 3, label: "Campus parking", category: "Transportation", amount: 24 },
    { id: 4, label: "Spotify", category: "Subscriptions", amount: 10.99 },
    { id: 5, label: "Concert ticket", category: "Fun", amount: 45 },
    { id: 6, label: "Biology lab manual", category: "Books", amount: 38.2 },
  ],
};

const mimeTypes = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".ico": "image/x-icon",
};

function ensureDataFile() {
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }

  if (!fs.existsSync(dataFile)) {
    fs.writeFileSync(dataFile, JSON.stringify(defaultState, null, 2));
  }
}

function readState() {
  ensureDataFile();

  try {
    const content = fs.readFileSync(dataFile, "utf8");
    const parsed = JSON.parse(content);

    return {
      ...defaultState,
      ...parsed,
      semesterPlan:
        parsed.semesterPlan && typeof parsed.semesterPlan === "object"
          ? { ...defaultState.semesterPlan, ...parsed.semesterPlan }
          : defaultState.semesterPlan,
      recurringExpenses: Array.isArray(parsed.recurringExpenses)
        ? parsed.recurringExpenses
        : defaultState.recurringExpenses,
      categories: Array.isArray(parsed.categories) ? parsed.categories : defaultState.categories,
      transactions: Array.isArray(parsed.transactions)
        ? parsed.transactions
        : defaultState.transactions,
    };
  } catch (error) {
    return defaultState;
  }
}

function writeState(nextState) {
  ensureDataFile();
  fs.writeFileSync(dataFile, JSON.stringify(nextState, null, 2));
}

function sendJson(res, statusCode, payload) {
  res.writeHead(statusCode, { "Content-Type": "application/json; charset=utf-8" });
  res.end(JSON.stringify(payload));
}

function collectBody(req) {
  return new Promise((resolve, reject) => {
    let body = "";

    req.on("data", (chunk) => {
      body += chunk;

      if (body.length > 1_000_000) {
        reject(new Error("Request body too large"));
        req.destroy();
      }
    });

    req.on("end", () => {
      if (!body) {
        resolve({});
        return;
      }

      try {
        resolve(JSON.parse(body));
      } catch (error) {
        reject(new Error("Invalid JSON body"));
      }
    });

    req.on("error", reject);
  });
}

function sanitizeState(input) {
  const income = Number(input.income) || 0;
  const goalTarget = Number(input.goalTarget) || 0;
  const goalName = String(input.goalName || "Savings goal").trim() || "Savings goal";
  const semesterPlan = {
    tuition: Number(input.semesterPlan?.tuition) || 0,
    books: Number(input.semesterPlan?.books) || 0,
    moveIn: Number(input.semesterPlan?.moveIn) || 0,
    incomeChange: Number(input.semesterPlan?.incomeChange) || 0,
  };

  const categories = Array.isArray(input.categories)
    ? input.categories
        .map((category) => ({
          id: Number(category.id) || Date.now() + Math.floor(Math.random() * 1000),
          name: String(category.name || "").trim(),
          budgeted: Number(category.budgeted) || 0,
        }))
        .filter((category) => category.name)
    : defaultState.categories;

  const recurringExpenses = Array.isArray(input.recurringExpenses)
    ? input.recurringExpenses
        .map((expense) => ({
          id: Number(expense.id) || Date.now() + Math.floor(Math.random() * 1000),
          label: String(expense.label || "").trim(),
          category: String(expense.category || "").trim(),
          amount: Number(expense.amount) || 0,
        }))
        .filter((expense) => expense.label && expense.category && expense.amount > 0)
    : defaultState.recurringExpenses;

  const transactions = Array.isArray(input.transactions)
    ? input.transactions
        .map((transaction) => ({
          id: Number(transaction.id) || Date.now(),
          label: String(transaction.label || "").trim(),
          category: String(transaction.category || "").trim(),
          amount: Number(transaction.amount) || 0,
        }))
        .filter((transaction) => transaction.label && transaction.category && transaction.amount > 0)
    : [];

  return {
    income,
    goalName,
    goalTarget,
    semesterPlan,
    recurringExpenses,
    categories,
    transactions,
  };
}

function serveStatic(req, res) {
  const requestPath = req.url === "/" ? "/index.html" : req.url;
  const safePath = path.normalize(requestPath).replace(/^(\.\.[/\\])+/, "");
  const filePath = path.join(root, safePath);

  fs.readFile(filePath, (error, content) => {
    if (error) {
      if (error.code === "ENOENT") {
        const fallbackPath = path.join(root, "index.html");
        fs.readFile(fallbackPath, (fallbackError, fallbackContent) => {
          if (fallbackError) {
            res.writeHead(500, { "Content-Type": "text/plain; charset=utf-8" });
            res.end("Server error");
            return;
          }

          res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
          res.end(fallbackContent);
        });
        return;
      }

      res.writeHead(500, { "Content-Type": "text/plain; charset=utf-8" });
      res.end("Server error");
      return;
    }

    const ext = path.extname(filePath).toLowerCase();
    const contentType = mimeTypes[ext] || "application/octet-stream";
    res.writeHead(200, { "Content-Type": contentType });
    res.end(content);
  });
}

const server = http.createServer(async (req, res) => {
  if (req.method === "GET" && req.url === "/api/state") {
    sendJson(res, 200, readState());
    return;
  }

  if (req.method === "PUT" && req.url === "/api/state") {
    try {
      const body = await collectBody(req);
      const nextState = sanitizeState(body);
      writeState(nextState);
      sendJson(res, 200, nextState);
    } catch (error) {
      sendJson(res, 400, { error: error.message });
    }
    return;
  }

  if (req.method === "POST" && req.url === "/api/transactions") {
    try {
      const body = await collectBody(req);
      const currentState = readState();
      const transaction = {
        id: Date.now(),
        label: String(body.label || "").trim(),
        category: String(body.category || "").trim(),
        amount: Number(body.amount) || 0,
      };

      if (!transaction.label || !transaction.category || transaction.amount <= 0) {
        sendJson(res, 400, { error: "Transaction fields are invalid" });
        return;
      }

      currentState.transactions.push(transaction);
      writeState(currentState);
      sendJson(res, 201, currentState);
    } catch (error) {
      sendJson(res, 400, { error: error.message });
    }
    return;
  }

  if (req.method === "DELETE" && req.url.startsWith("/api/transactions/")) {
    const id = Number(req.url.split("/").pop());
    const currentState = readState();
    const nextTransactions = currentState.transactions.filter((transaction) => transaction.id !== id);

    currentState.transactions = nextTransactions;
    writeState(currentState);
    sendJson(res, 200, currentState);
    return;
  }

  serveStatic(req, res);
});

server.listen(port, "127.0.0.1", () => {
  console.log(`CampusCash running at http://localhost:${port}`);
});
