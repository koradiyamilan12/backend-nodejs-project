const client = require("prom-client");
const os = require("os");

// Collect Node.js default metrics
client.collectDefaultMetrics({
  prefix: "nodejs_",
  timeout: 5000,
});

// Custom HTTP metrics
const httpRequestCounter = new client.Counter({
  name: "http_requests_total",
  help: "Total number of HTTP requests",
  labelNames: ["method", "route", "status_code"],
});

const httpRequestDuration = new client.Histogram({
  name: "http_request_duration_seconds",
  help: "Duration of HTTP requests in seconds",
  labelNames: ["method", "route", "status_code"],
  buckets: [0.1, 0.5, 1, 2, 5, 10],
});

// Custom CPU & Memory Gauges
const cpuUsageGauge = new client.Gauge({
  name: "system_cpu_usage_percent",
  help: "CPU usage percent",
});

const freeCpuGauge = new client.Gauge({
  name: "system_cpu_free_percent",
  help: "Free CPU percent",
});

const memoryUsageGauge = new client.Gauge({
  name: "system_memory_usage_bytes",
  help: "Used system memory in bytes",
});

const freeMemoryGauge = new client.Gauge({
  name: "system_memory_free_bytes",
  help: "Free system memory in bytes",
});

// Normalize dynamic routes
const getRoute = (req) => (req.route && req.route.path ? req.route.path : req.path);

// Middleware to track HTTP metrics
const monitoringMiddleware = (req, res, next) => {
  const route = getRoute(req);
  const end = httpRequestDuration.startTimer();

  res.on("finish", () => {
    httpRequestCounter.inc({
      method: req.method,
      route,
      status_code: res.statusCode,
    });
    end({ method: req.method, route, status_code: res.statusCode });
  });

  next();
};

// Update system CPU & Memory gauges
const updateSystemMetrics = () => {
  // Memory
  const totalMemory = os.totalmem();
  const freeMemory = os.freemem();
  const usedMemory = totalMemory - freeMemory;

  memoryUsageGauge.set(usedMemory);
  freeMemoryGauge.set(freeMemory);

  // CPU usage approximation
  const cpus = os.cpus();
  let user = 0, system = 0, idle = 0;

  cpus.forEach(cpu => {
    user += cpu.times.user;
    system += cpu.times.sys;
    idle += cpu.times.idle;
  });

  const totalCpuTime = user + system + idle;
  const usedCpu = user + system;
  const cpuPercent = (usedCpu / totalCpuTime) * 100;

  cpuUsageGauge.set(cpuPercent);
  freeCpuGauge.set(100 - cpuPercent);
};

// Call periodically (every 5s)
setInterval(updateSystemMetrics, 5000);

// Health endpoint
const healthHandler = (req, res) => {
  const memoryUsage = process.memoryUsage();
  const totalMemory = os.totalmem();
  const freeMemory = os.freemem();
  const usedMemory = totalMemory - freeMemory;

  const cpus = os.cpus();
  let user = 0, system = 0, idle = 0;
  cpus.forEach(cpu => {
    user += cpu.times.user;
    system += cpu.times.sys;
    idle += cpu.times.idle;
  });

  const totalCpuTime = user + system + idle;
  const usedCpu = user + system;
  const cpuUsagePercent = ((usedCpu / totalCpuTime) * 100).toFixed(2);
  const freeCpuPercent = (100 - cpuUsagePercent).toFixed(2);

  const memoryUsagePercent = ((usedMemory / totalMemory) * 100).toFixed(2);
  const freeMemoryPercent = (100 - memoryUsagePercent).toFixed(2);

  res.json({
    status: "ok",
    uptime: process.uptime(),
    nodeVersion: process.version,
    memory: {
      total: totalMemory,
      used: usedMemory,
      free: freeMemory,
      usagePercent: memoryUsagePercent,
      freePercent: freeMemoryPercent,
      heapUsed: memoryUsage.heapUsed,
      heapTotal: memoryUsage.heapTotal,
      rss: memoryUsage.rss,
    },
    cpu: {
      cores: cpus.length,
      totalTime: totalCpuTime,
      usedTime: usedCpu,
      idleTime: idle,
      usagePercent: cpuUsagePercent,
      freePercent: freeCpuPercent,
    },
  });
};

// Prometheus metrics endpoint
const metricsHandler = async (req, res) => {
  try {
    res.set("Content-Type", client.register.contentType);
    res.end(await client.register.metrics());
  } catch (err) {
    res.status(500).end(err.message);
  }
};

module.exports = {
  monitoringMiddleware,
  healthHandler,
  metricsHandler,
};
