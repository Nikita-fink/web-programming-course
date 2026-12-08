import http from "node:http";

const PORT = 3001;
const HOST = "localhost";

// Хранилище в памяти
const sets = [
  {
    id: "web-basics",
    title: "Основы веб-программирования",
    tasks: [
      {
        id: "ts-1",
        kind: "single-choice",
        topic: "typescript",
        prompt: "Что выведет этот JavaScript-код?",
        code: 'console.log("10" * 5);',
        options: [
          { id: "a", label: "105" },
          { id: "b", label: "50" },
          { id: "c", label: "Ошибка" },
        ],
      },
      {
        id: "react-1",
        kind: "short-text",
        topic: "react",
        prompt: "Объясните, чем props компонента отличаются от его состояния.",
      },
    ],
  },
];

const attempts = new Map();
let attemptCounter = 1;

const server = http.createServer((req, res) => {
  const url = new URL(req.url, `http://${HOST}:${PORT}`);
  const path = url.pathname;
  const method = req.method;

  res.setHeader("Content-Type", "application/json");
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (method === "OPTIONS") {
    res.writeHead(204);
    res.end();
    return;
  }

  // GET /api/sets
  if (method === "GET" && path === "/api/sets") {
    res.writeHead(200);
    res.end(JSON.stringify(sets.map((s) => ({ id: s.id, title: s.title, taskCount: s.tasks.length }))));
    return;
  }

  // GET /api/sets/:id
  const setMatch = path.match(/^\/api\/sets\/([^/]+)$/);
  if (method === "GET" && setMatch) {
    const set = sets.find((s) => s.id === setMatch[1]);
    if (!set) {
      res.writeHead(404);
      res.end(JSON.stringify({ error: { code: "NOT_FOUND", message: "Set not found" } }));
      return;
    }
    res.writeHead(200);
    res.end(JSON.stringify(set));
    return;
  }

  // POST /api/attempts
  if (method === "POST" && path === "/api/attempts") {
    let body = "";
    req.on("data", (chunk) => (body += chunk));
    req.on("end", () => {
      try {
        const { setId } = JSON.parse(body);
        const set = sets.find((s) => s.id === setId);
        if (!set) {
          res.writeHead(404);
          res.end(JSON.stringify({ error: { code: "NOT_FOUND", message: "Set not found" } }));
          return;
        }
        const attempt = {
          id: `attempt-${attemptCounter++}`,
          setId,
          status: "in-progress",
          answers: [],
        };
        attempts.set(attempt.id, attempt);
        res.writeHead(201);
        res.end(JSON.stringify(attempt));
      } catch {
        res.writeHead(400);
        res.end(JSON.stringify({ error: { code: "INVALID_BODY", message: "Invalid JSON" } }));
      }
    });
    return;
  }

  // GET /api/attempts/:id
  const attemptMatch = path.match(/^\/api\/attempts\/([^/]+)$/);
  if (method === "GET" && attemptMatch) {
    const attempt = attempts.get(attemptMatch[1]);
    if (!attempt) {
      res.writeHead(404);
      res.end(JSON.stringify({ error: { code: "NOT_FOUND", message: "Attempt not found" } }));
      return;
    }
    res.writeHead(200);
    res.end(JSON.stringify(attempt));
    return;
  }

  // PUT /api/attempts/:id/answers/:taskId
  const answerMatch = path.match(/^\/api\/attempts\/([^/]+)\/answers\/([^/]+)$/);
  if (method === "PUT" && answerMatch) {
    const [, attemptId, taskId] = answerMatch;
    const attempt = attempts.get(attemptId);
    if (!attempt) {
      res.writeHead(404);
      res.end(JSON.stringify({ error: { code: "NOT_FOUND", message: "Attempt not found" } }));
      return;
    }
    if (attempt.status === "submitted") {
      res.writeHead(409);
      res.end(JSON.stringify({ error: { code: "CONFLICT", message: "Attempt already submitted" } }));
      return;
    }
    let body = "";
    req.on("data", (chunk) => (body += chunk));
    req.on("end", () => {
      try {
        const answer = JSON.parse(body);
        attempt.answers = attempt.answers.filter((a) => a.taskId !== taskId);
        attempt.answers.push(answer);
        res.writeHead(200);
        res.end(JSON.stringify(attempt));
      } catch {
        res.writeHead(400);
        res.end(JSON.stringify({ error: { code: "INVALID_BODY", message: "Invalid JSON" } }));
      }
    });
    return;
  }

  // DELETE /api/attempts/:id/answers/:taskId
  if (method === "DELETE" && answerMatch) {
    const [, attemptId, taskId] = answerMatch;
    const attempt = attempts.get(attemptId);
    if (!attempt) {
      res.writeHead(404);
      res.end(JSON.stringify({ error: { code: "NOT_FOUND", message: "Attempt not found" } }));
      return;
    }
    attempt.answers = attempt.answers.filter((a) => a.taskId !== taskId);
    res.writeHead(200);
    res.end(JSON.stringify(attempt));
    return;
  }

  // POST /api/attempts/:id/submit
  const submitMatch = path.match(/^\/api\/attempts\/([^/]+)\/submit$/);
  if (method === "POST" && submitMatch) {
    const attempt = attempts.get(submitMatch[1]);
    if (!attempt) {
      res.writeHead(404);
      res.end(JSON.stringify({ error: { code: "NOT_FOUND", message: "Attempt not found" } }));
      return;
    }
    if (attempt.status === "submitted") {
      res.writeHead(409);
      res.end(JSON.stringify({ error: { code: "CONFLICT", message: "Already submitted" } }));
      return;
    }
    attempt.status = "submitted";
    const set = sets.find((s) => s.id === attempt.setId);
    const items = set.tasks.map((task) => {
      const answer = attempt.answers.find((a) => a.taskId === task.id);
      if (!answer) return { taskId: task.id, status: "unanswered", score: 0, maxScore: 1 };
      if (task.kind === "short-text") {
        return { taskId: task.id, status: "pending-review", score: null, maxScore: 1 };
      }
      // Простая проверка для single-choice (в реальном сервере здесь была бы логика)
      const isCorrect = answer.optionId === "b"; // Пример: правильный ответ всегда "b"
      return {
        taskId: task.id,
        status: isCorrect ? "correct" : "incorrect",
        score: isCorrect ? 1 : 0,
        maxScore: 1,
      };
    });
    const score = items.reduce((sum, item) => sum + (item.score ?? 0), 0);
    const hasPending = items.some((item) => item.status === "pending-review");
    const result = {
      attemptId: attempt.id,
      status: hasPending ? "pending-review" : "graded",
      score: hasPending ? null : score,
      maxScore: set.tasks.length,
      items,
    };
    res.writeHead(200);
    res.end(JSON.stringify(result));
    return;
  }

  // GET /api/attempts/:id/result
  const resultMatch = path.match(/^\/api\/attempts\/([^/]+)\/result$/);
  if (method === "GET" && resultMatch) {
    const attempt = attempts.get(resultMatch[1]);
    if (!attempt) {
      res.writeHead(404);
      res.end(JSON.stringify({ error: { code: "NOT_FOUND", message: "Attempt not found" } }));
      return;
    }
    if (attempt.status !== "submitted") {
      res.writeHead(409);
      res.end(JSON.stringify({ error: { code: "CONFLICT", message: "Attempt not submitted" } }));
      return;
    }
    // Возвращаем тот же результат, что и при submit (упрощённо)
    const set = sets.find((s) => s.id === attempt.setId);
    const items = set.tasks.map((task) => {
      const answer = attempt.answers.find((a) => a.taskId === task.id);
      if (!answer) return { taskId: task.id, status: "unanswered", score: 0, maxScore: 1 };
      if (task.kind === "short-text") {
        return { taskId: task.id, status: "pending-review", score: null, maxScore: 1 };
      }
      const isCorrect = answer.optionId === "b";
      return {
        taskId: task.id,
        status: isCorrect ? "correct" : "incorrect",
        score: isCorrect ? 1 : 0,
        maxScore: 1,
      };
    });
    const score = items.reduce((sum, item) => sum + (item.score ?? 0), 0);
    const hasPending = items.some((item) => item.status === "pending-review");
    const result = {
      attemptId: attempt.id,
      status: hasPending ? "pending-review" : "graded",
      score: hasPending ? null : score,
      maxScore: set.tasks.length,
      items,
    };
    res.writeHead(200);
    res.end(JSON.stringify(result));
    return;
  }

  res.writeHead(404);
  res.end(JSON.stringify({ error: { code: "NOT_FOUND", message: "Route not found" } }));
});

server.listen(PORT, HOST, () => {
  console.log(`Server running at http://${HOST}:${PORT}/`);
});