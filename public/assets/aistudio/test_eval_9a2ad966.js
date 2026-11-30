// Test charts.js syntax and execution
const fs = require('fs');
const code = fs.readFileSync('assets/js/charts.js', 'utf8');

// Mock window and Chart
global.window = {};
global.Chart = function(ctx, config) {
  this.ctx = ctx;
  this.config = config;
  console.log("Chart constructed successfully with type:", config.type);
  console.log("Datasets count:", config.data.datasets.length);
  console.log("Labels:", config.data.labels);
  console.log("Plugins count:", config.plugins.length);
};

try {
  eval(code);
  console.log("Evaluated charts.js successfully!");
  console.log("Methods in window.PupilSenseCharts:", Object.keys(window.PupilSenseCharts));
} catch (e) {
  console.error("Evaluation error:", e);
}
