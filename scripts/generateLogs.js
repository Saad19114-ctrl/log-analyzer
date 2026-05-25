const fs = require("fs");

const methods = [
  "GET",
  "POST",
  "PUT",
  "DELETE",
];

const endpoints = [
  "/api/users",
  "/api/login",
  "/api/orders",
  "/api/reports",
  "/api/products",
  "/health",
];

const statuses = [
  200,
  201,
  400,
  401,
  404,
  500,
  503,
];

function randomItem(arr) {
  return arr[
    Math.floor(Math.random() * arr.length)
  ];
}

function randomIP() {
  return `${rand(1, 255)}.${rand(
    1,
    255
  )}.${rand(1, 255)}.${rand(1, 255)}`;
}

function rand(min, max) {
  return Math.floor(
    Math.random() * (max - min + 1)
  ) + min;
}

function randomTimestamp() {
  const now = Date.now();

  const randomPast =
    now - rand(0, 100000000);

  const date = new Date(randomPast);

  const formats = [
    () => date.toISOString(),

    () =>
      `${date.getFullYear()}/${String(
        date.getMonth() + 1
      ).padStart(2, "0")}/${String(
        date.getDate()
      ).padStart(2, "0")} ${String(
        date.getHours()
      ).padStart(2, "0")}:${String(
        date.getMinutes()
      ).padStart(2, "0")}:${String(
        date.getSeconds()
      ).padStart(2, "0")}`,

    () =>
      Math.floor(
        date.getTime() / 1000
      ).toString(),
  ];

  return randomItem(formats)();
}

function randomResponseTime() {
  const ms = rand(5, 4000);

  const formats = [
    `${ms}ms`,
    `${(ms / 1000).toFixed(3)}s`,
    `${ms}`,
  ];

  return randomItem(formats);
}

function generateNormalLine() {
  return `${randomTimestamp()} ${randomIP()} ${randomItem(
    methods
  )} ${randomItem(
    endpoints
  )} ${randomItem(
    statuses
  )} ${randomResponseTime()}`;
}

function generateJsonLine() {
  return JSON.stringify({
    timestamp: new Date().toISOString(),
    ip: randomIP(),
    method: randomItem(methods),
    path: randomItem(endpoints),
    status: randomItem(statuses),
    response_time:
      randomResponseTime(),
  });
}

function generateMalformedLine() {
  const badLines = [
    "MALFORMED LINE HERE",
    "TypeError: Cannot read properties of undefined",
    "at processRequest (server.js:42:11)",
    "",
    "THIS IS BROKEN",
  ];

  return randomItem(badLines);
}

function generateLogLine() {
  const roll = Math.random();

  // 75% normal
  if (roll < 0.75) {
    return generateNormalLine();
  }

  // 15% json
  if (roll < 0.9) {
    return generateJsonLine();
  }

  // 10% malformed
  return generateMalformedLine();
}

const totalLines =
  process.argv[2] || 1000;

const outputFile =
  process.argv[3] ||
  "logs/generated.log";

const lines = [];

for (let i = 0; i < totalLines; i++) {
  lines.push(generateLogLine());
}

fs.writeFileSync(
  outputFile,
  lines.join("\n")
);

console.log(
  `Generated ${totalLines} log lines in ${outputFile}`
);