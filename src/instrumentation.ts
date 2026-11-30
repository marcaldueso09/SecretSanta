import type { Instrumentation } from "next";

/** Called by Next.js for every uncaught server error. Reports only when ERROR_WEBHOOK_URL is set. */
export const onRequestError: Instrumentation.onRequestError = async (err, request) => {
  const { buildReport, sendReport } = await import("./lib/error-report");
  const report = buildReport(err, request.path);
  console.error(`[error] ${report.route} ${report.name}: ${report.message}`);
  await sendReport(report);
};
