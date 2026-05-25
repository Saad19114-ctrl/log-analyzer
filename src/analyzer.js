class LogAnalyzer {
  constructor() {
    this.totalValid = 0;
    this.totalInvalid = 0;

    this.totalResponseTime = 0;
    this.responseTimeCount = 0;

    this.responseTimes = [];

    this.statusGroups = {
      "2xx": 0,
      "3xx": 0,
      "4xx": 0,
      "5xx": 0,
      unknown: 0,
    };

    this.endpointCounts = {};

    this.endpointResponseTimes = {};

    this.endpointErrors = {};

    this.ipCounts = {};

    this.invalidReasons = {};
  }

  process(result) {
    // INVALID
    if (!result.success) {
      this.totalInvalid++;

      const reason =
        result.reason || "unknown";

      if (!this.invalidReasons[reason]) {
        this.invalidReasons[reason] = 0;
      }

      this.invalidReasons[reason]++;

      return;
    }

    // VALID
    this.totalValid++;

    const log = result.data;

    // RESPONSE TIMES
    if (
      typeof log.responseTimeMs === "number"
    ) {
      this.totalResponseTime +=
        log.responseTimeMs;

      this.responseTimeCount++;

      this.responseTimes.push(
        log.responseTimeMs
      );

      if (
        !this.endpointResponseTimes[
          log.path
        ]
      ) {
        this.endpointResponseTimes[
          log.path
        ] = [];
      }

      this.endpointResponseTimes[
        log.path
      ].push(log.responseTimeMs);
    }

    // STATUS GROUPS
    if (!log.status) {
      this.statusGroups.unknown++;
    } else if (
      log.status >= 200 &&
      log.status < 300
    ) {
      this.statusGroups["2xx"]++;
    } else if (
      log.status >= 300 &&
      log.status < 400
    ) {
      this.statusGroups["3xx"]++;
    } else if (
      log.status >= 400 &&
      log.status < 500
    ) {
      this.statusGroups["4xx"]++;
    } else if (log.status >= 500) {
      this.statusGroups["5xx"]++;
    }

    // ENDPOINT COUNTS
    if (!this.endpointCounts[log.path]) {
      this.endpointCounts[log.path] = 0;
    }

    this.endpointCounts[log.path]++;

    // ENDPOINT ERRORS
    if (
      log.status &&
      log.status >= 400
    ) {
      if (!this.endpointErrors[log.path]) {
        this.endpointErrors[log.path] = 0;
      }

      this.endpointErrors[log.path]++;
    }

    // IP COUNTS
    if (log.ip) {
      if (!this.ipCounts[log.ip]) {
        this.ipCounts[log.ip] = 0;
      }

      this.ipCounts[log.ip]++;
    }
  }

  getAverageResponseTime() {
    if (this.responseTimeCount === 0) {
      return 0;
    }

    return (
      this.totalResponseTime /
      this.responseTimeCount
    ).toFixed(2);
  }

  getPercentile(percentile) {
    if (this.responseTimes.length === 0) {
      return 0;
    }

    const sorted = [
      ...this.responseTimes,
    ].sort((a, b) => a - b);

    const index = Math.ceil(
      (percentile / 100) *
        sorted.length
    );

    return sorted[index - 1];
  }

  getTopEndpoints(limit = 5) {
    return Object.entries(
      this.endpointCounts
    )
      .sort((a, b) => b[1] - a[1])
      .slice(0, limit);
  }

  getTopIPs(limit = 5) {
    return Object.entries(this.ipCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, limit);
  }

  getSlowestEndpoints(limit = 5) {
    const averages = Object.entries(
      this.endpointResponseTimes
    ).map(([path, times]) => {
      const avg =
        times.reduce(
          (sum, time) => sum + time,
          0
        ) / times.length;

      return {
        path,
        average: avg,
      };
    });

    return averages
      .sort(
        (a, b) =>
          b.average - a.average
      )
      .slice(0, limit);
  }

  getEndpointErrorRates() {
    return Object.entries(
      this.endpointCounts
    ).map(([path, total]) => {
      const errors =
        this.endpointErrors[path] || 0;

      return {
        path,
        total,
        errors,
        errorRate: (
          (errors / total) *
          100
        ).toFixed(2),
      };
    });
  }

  getSlowRequests(
    threshold = 1000
  ) {
    return this.responseTimes.filter(
      (time) => time >= threshold
    ).length;
  }

  printReport() {
    console.log(
      "\n========== LOG REPORT ==========\n"
    );

    console.log(
      "Valid entries:",
      this.totalValid
    );

    console.log(
      "Malformed entries:",
      this.totalInvalid
    );

    console.log(
      "\nMalformed Breakdown:"
    );

    console.log(this.invalidReasons);

    console.log(
      "\nStatus Code Groups:"
    );

    console.log(this.statusGroups);

    console.log(
      "\nAverage Response Time:",
      this.getAverageResponseTime(),
      "ms"
    );

    console.log(
      "P95 Response Time:",
      this.getPercentile(95),
      "ms"
    );

    console.log(
      "Slow Requests (>1000ms):",
      this.getSlowRequests()
    );

    console.log("\nTop Endpoints:");

    for (const [
      path,
      count,
    ] of this.getTopEndpoints()) {
      console.log(
        `  ${path} -> ${count} requests`
      );
    }

    console.log(
      "\nSlowest Endpoints:"
    );

    for (const endpoint of this.getSlowestEndpoints()) {
      console.log(
        `  ${
          endpoint.path
        } -> ${endpoint.average.toFixed(
          2
        )} ms avg`
      );
    }

    console.log("\nTop IPs:");

    for (const [ip, count] of this.getTopIPs()) {
      console.log(
        `  ${ip} -> ${count} requests`
      );
    }

    console.log(
      "\nEndpoint Error Rates:"
    );

    for (const endpoint of this.getEndpointErrorRates()) {
      console.log(
        `  ${endpoint.path} -> ${endpoint.errorRate}% errors`
      );
    }

    console.log(
      "\n================================\n"
    );
  }
}

module.exports = LogAnalyzer;