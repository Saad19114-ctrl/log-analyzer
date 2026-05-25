# Log Analyzer

A resilient CLI-based log analysis tool that processes large server log files, handles malformed entries gracefully, and generates operational insights.

## Features

- Stream-based processing for large files
- Handles multiple timestamp formats
- Supports mixed log formats
- JSON log support
- Malformed line detection
- Response time normalization
- Error-rate analytics
- P95 latency calculation
- Top endpoints and IP analysis

---

## Installation

```bash
npm install
```

---

## Run Analyzer

```bash
node src/cli.js logs/sample.log
```

---

## Generate Test Logs

Generate 1000 lines:

```bash
node scripts/generateLogs.js
```

Generate 5000 lines:

```bash
node scripts/generateLogs.js 5000
```

---

## Example Output

```txt
========== LOG REPORT ==========

Valid entries: 1500
Malformed entries: 142

P95 Response Time: 3200 ms

Top Endpoints:
  /api/users -> 530 requests
```

---

## Design Goals

The tool is designed to prioritize:
- robustness
- graceful degradation
- scalability
- operational usefulness

The parser intentionally avoids crashing on malformed input and surfaces anomaly information instead.