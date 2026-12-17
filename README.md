# Agent Trace Review

A local diagnostic tool for flat AI-agent run traces. It helps developers compare step duration shares, isolate errors and verify reported token totals.

## Quick start
Open `index.html` in a modern browser. Paste JSON in the documented format or load a JSON file below 2 MB. Change the status filter to focus on failed, successful or skipped steps; export a JSON summary.

Every step requires a name (1–200 characters), nonnegative durationMs and status (ok/error/skipped). Optional token counts must be nonnegative integers. Maximum 5,000 steps. The sum of step durations is not end-to-end time for concurrent runs. This custom schema is not a provider, OpenTelemetry or MCP standard. Only use synthetic or authorized local data; never share exports containing secrets.

## Version 0.2.0

Added a non-mutating sort selector for original order, longest step first and most reported tokens first. Sorting works with the status filter without changing the original trace order in the JSON export.


## Tests
Run `node test.js` using Node.js 18 or newer. This checks the underlying logic, not the complete browser interface.

Browser and device-specific checks remain manual.

## Contributing
Open an issue with an expected result and a synthetic reproducible example. Contributions should include regression tests; never include private data or credentials.

## License
MIT — see LICENSE.
