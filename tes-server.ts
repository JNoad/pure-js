import express, { Express, Request, Response } from 'express';
import path from 'path';
import promBundle from 'express-prom-bundle';
import { collectDefaultMetrics, register } from 'prom-client';

// Create an Express application
const app: Express = express();
const port: number = parseInt(process.env.PORT as string, 10) || 6969;

const metricsMiddleware = promBundle({ includeMethod: true, includePath: true });

app.use(metricsMiddleware);

app.use('/', express.static(path.join(__dirname, 'public'));

app.get('/', (req: Request, res: Response) => {
  res.sendFile(path.join(__dirname, 'views', 'index.html'));
});

const server = app.listen(port, () => {
  console.log(`App running at: http://localhost:${port}`);
});

// Default Prometheus metrics
collectDefaultMetrics({ register });

function code_map() {
  // All collected metrics in Prometheus-Text format
  const metrics = register.metrics();
  console.log('Performance Metrics:\n', metrics);
  // Expose the metrics for visualization using the '/metrics' route
  app.get('/metrics', (req: Request, res: Response) => {
    res.set('Content-Type', register.contentType);
    res.end(register.metrics());
  });
}
// Timeframe to call code_map() to gather and visualize metrics.
setInterval(code_map, 60000); // Call code_map every 60 seconds, for example.
