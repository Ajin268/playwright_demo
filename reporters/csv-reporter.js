const fs = require('fs');
const path = require('path');

class CsvReporter {
  constructor(options = {}) {
    this.outputFile = options.outputFile || 'reports/test-results.csv';
    this.rows = [];
  }

  onTestEnd(test, result) {
    const match = test.title.match(/^\[(.+?)\]\s*(.*)$/);
    const testCaseId = match ? match[1] : '';
    const scenarioTitle = match ? match[2] : test.title;
    const errorMessage = result.error?.message ? result.error.message.replace(/\r?\n|,/g, ' ').trim() : '';

    this.rows.push({
      testCaseId,
      scenarioTitle,
      status: result.status,
      durationMs: result.duration,
      project: test.parent.project()?.name || '',
      file: test.location.file,
      retry: result.retry,
      errorMessage
    });
  }

  onEnd() {
    const outputPath = path.resolve(this.outputFile);
    fs.mkdirSync(path.dirname(outputPath), { recursive: true });

    const lines = [
      'TestCaseID,ScenarioTitle,Status,DurationMs,Project,File,Retry,ErrorMessage'
    ];

    for (const row of this.rows) {
      const values = [
        row.testCaseId,
        row.scenarioTitle,
        row.status,
        String(row.durationMs),
        row.project,
        row.file,
        String(row.retry),
        row.errorMessage
      ].map((value) => `"${String(value).replace(/"/g, '""')}"`);

      lines.push(values.join(','));
    }

    fs.writeFileSync(outputPath, lines.join('\n'), 'utf8');
    console.log(`CSV report written to ${outputPath}`);
  }
}

module.exports = CsvReporter;