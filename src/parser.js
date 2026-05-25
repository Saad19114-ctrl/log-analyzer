function normalizeResponseTime(value) {
  if (!value || value === "-") {
    return null;
  }

  value = value.toString().trim();

  // 142ms
  if (value.endsWith("ms")) {
    return parseFloat(value.replace("ms", ""));
  }

  // 0.142s
  if (value.endsWith("s")) {
    return parseFloat(value.replace("s", "")) * 1000;
  }

  // raw number
  const parsed = parseFloat(value);

  return Number.isNaN(parsed) ? null : parsed;
}

function normalizeTimestamp(timestamp) {
  if (!timestamp) {
    return null;
  }

  timestamp = timestamp.trim();

  // Unix epoch
  if (/^\d{10}$/.test(timestamp)) {
    return new Date(Number(timestamp) * 1000).toISOString();
  }

  const parsed = new Date(timestamp);

  if (isNaN(parsed.getTime())) {
    return null;
  }

  return parsed.toISOString();
}

function isLikelyStackTrace(line) {
  return (
    line.startsWith("at ") ||
    line.includes("Exception:") ||
    line.includes("Error:")
  );
}

function parseStandardLog(line) {
  /*
    Handles:
    - leading spaces
    - optional status
    - optional response time
    - extra appended fields
  */

  const regex =
    /^\s*(\S+(?:\s+\S+)?)\s+(\d+\.\d+\.\d+\.\d+)\s+(GET|POST|PUT|DELETE|PATCH)\s+(\S+)\s+(\d{3}|-)?\s*(\S+)?/i;

  const match = line.match(regex);

  if (!match) {
    return null;
  }

  const [
    ,
    rawTimestamp,
    ip,
    method,
    path,
    rawStatus,
    rawResponseTime,
  ] = match;

  const timestamp = normalizeTimestamp(rawTimestamp);

  return {
    timestamp,
    ip,
    method,
    path,
    status:
      rawStatus && rawStatus !== "-"
        ? Number(rawStatus)
        : null,
    responseTimeMs:
      normalizeResponseTime(rawResponseTime),
    source: "standard",
  };
}

function parseJsonLog(line) {
  try {
    const parsed = JSON.parse(line);

    return {
      timestamp: normalizeTimestamp(
        parsed.timestamp
      ),
      ip: parsed.ip || null,
      method: parsed.method || null,
      path: parsed.path || null,
      status:
        parsed.status && parsed.status !== "-"
          ? Number(parsed.status)
          : null,
      responseTimeMs: normalizeResponseTime(
        parsed.response_time
      ),
      source: "json",
    };
  } catch {
    return null;
  }
}

function validateParsedLog(log) {
  if (!log) {
    return {
      valid: false,
      reason: "null log",
    };
  }

  // minimum required fields
  if (!log.timestamp) {
    return {
      valid: false,
      reason: "invalid timestamp",
    };
  }

  if (!log.path) {
    return {
      valid: false,
      reason: "missing path",
    };
  }

  return {
    valid: true,
  };
}

function parseLine(line) {
  // blank lines
  if (!line || !line.trim()) {
    return {
      success: false,
      reason: "blank line",
    };
  }

  // stack traces
  if (isLikelyStackTrace(line)) {
    return {
      success: false,
      reason: "stack trace",
    };
  }

  // try JSON first
  let parsed = null;

  if (line.trim().startsWith("{")) {
    parsed = parseJsonLog(line);

    if (parsed) {
      const validation =
        validateParsedLog(parsed);

      return validation.valid
        ? {
            success: true,
            data: parsed,
          }
        : {
            success: false,
            reason: validation.reason,
          };
    }
  }

  // try standard log
  parsed = parseStandardLog(line);

  if (parsed) {
    const validation =
      validateParsedLog(parsed);

    return validation.valid
      ? {
          success: true,
          data: parsed,
        }
      : {
          success: false,
          reason: validation.reason,
        };
  }

  return {
    success: false,
    reason: "unrecognized format",
  };
}

module.exports = {
  parseLine,
};