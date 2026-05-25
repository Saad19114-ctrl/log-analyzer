const fs = require("fs");
const readline = require("readline");

const { parseLine } = require("./parser");
const LogAnalyzer = require("./analyzer");

const filePath = process.argv[2];

if (!filePath) {
  console.log(`
Usage:
  node src/cli.js <log-file>

Example:
  node src/cli.js logs/sample.log
`);

  process.exit(1);
}

if (!fs.existsSync(filePath)) {
  console.log(
    `File not found: ${filePath}`
  );

  process.exit(1);
}

const analyzer = new LogAnalyzer();

const stream = fs.createReadStream(filePath);

const rl = readline.createInterface({
  input: stream,
  crlfDelay: Infinity,
});

rl.on("line", (line) => {
  const result = parseLine(line);

  analyzer.process(result);
});

rl.on("close", () => {
  analyzer.printReport();
});