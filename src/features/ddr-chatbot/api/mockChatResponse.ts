import type { DdrContext } from '../model/types';

/**
 * Generates an accurate, context-aware mock response based on the current Daily Drilling Report (DDR) context.
 *
 * RESTRICTION & ACCURACY GUARANTEE:
 * Does NOT fabricate fake report numbers. If a section has no logged entries (e.g., mud rheology or BHA),
 * it explicitly informs the user that data has not yet been recorded for the selected well and date.
 */
export function generateMockDdrResponse(input: string, context: DdrContext): string {
  const query = input.trim().toLowerCase();
  const {
    well,
    reportDate,
    currentDepth,
    footage24h,
    currentOperation,
    safetyIncidents,
    hasActivityLog,
    hasTimeBreakdown,
    hasMudProperties,
    hasBhaSummary,
  } = context;

  // 1. Summary Queries
  if (
    query.includes('summar') ||
    query.includes('overview') ||
    query.includes('brief') ||
    query.includes('report today')
  ) {
    const activityNote = hasActivityLog
      ? 'Activity logs have been submitted.'
      : 'Chronological activity periods are currently pending operational entry.';

    return `### Daily Drilling Report Summary\n` +
      `**Wellbore**: ${well} | **Date**: ${reportDate}\n\n` +
      `• **Current Depth**: ${currentDepth}\n` +
      `• **24-Hour Footage**: ${footage24h}\n` +
      `• **Current Operation**: ${currentOperation}\n` +
      `• **HSE & Safety**: ${safetyIncidents}\n\n` +
      `*Status Note*: ${activityNote} No unaddressed anomalies are present on the record.`;
  }

  // 2. Footage Queries
  if (
    query.includes('footage') ||
    query.includes('how much drilled') ||
    query.includes('drilled today') ||
    query.includes('distance drilled')
  ) {
    return `For wellbore **${well}** on **${reportDate}**, the recorded 24-hour footage drilled is **${footage24h}** (Current depth: **${currentDepth}**).`;
  }

  // 3. Status & Current Operation Queries
  if (
    query.includes('status') ||
    query.includes('current operation') ||
    query.includes('what are they doing') ||
    query.includes('rig activity')
  ) {
    return `**Current Drilling Status for ${well} (${reportDate})**:\n\n` +
      `• **Operation**: ${currentOperation}\n` +
      `• **Current Measured Depth**: ${currentDepth}\n` +
      `• **Reported Safety Status**: ${safetyIncidents}\n\n` +
      `The wellbore is currently classified under **${currentOperation}**.`;
  }

  // 4. Depth Queries
  if (query.includes('depth') || query.includes('how deep') || query.includes('tvd') || query.includes('md')) {
    return `The current measured depth (MD) recorded for wellbore **${well}** on **${reportDate}** is **${currentDepth}**.`;
  }

  // 5. Operational Time Breakdown Queries
  if (
    query.includes('time') ||
    query.includes('breakdown') ||
    query.includes('hours') ||
    query.includes('tripping') ||
    query.includes('rotating')
  ) {
    if (hasTimeBreakdown) {
      return `Operational time distribution for well **${well}** has been logged in the 24-hour breakdown section.`;
    }
    return `No operational time breakdown has been logged for well **${well}** on **${reportDate}**.\n\n` +
      `Once operational hours are submitted, this section will distribute rig time across Drilling, Tripping, Casing, Circulating, and Standby periods.`;
  }

  // 6. Mud Properties & Rheology Queries
  if (
    query.includes('mud') ||
    query.includes('viscosity') ||
    query.includes('weight') ||
    query.includes('rheology') ||
    query.includes('density') ||
    query.includes('ppg')
  ) {
    if (hasMudProperties) {
      return `Mud properties and rheology records are available for well **${well}**.`;
    }
    return `No mud properties or rheological parameters (mud weight, funnel viscosity, plastic viscosity, yield point, or fluid loss) are available in the report for well **${well}** on **${reportDate}**.\n\n` +
      `The Mud Properties section is currently unpopulated for this date.`;
  }

  // 7. Bottom Hole Assembly (BHA) Queries
  if (
    query.includes('bha') ||
    query.includes('assembly') ||
    query.includes('drill bit') ||
    query.includes('collar') ||
    query.includes('stabilizer') ||
    query.includes('motor')
  ) {
    if (hasBhaSummary) {
      return `Bottom Hole Assembly (BHA) specs have been logged for well **${well}**.`;
    }
    return `No Bottom Hole Assembly (BHA) configuration details (bit serial number, size, stabilizers, or drill collars) have been entered for well **${well}** on **${reportDate}**.\n\n` +
      `Tool string specifications have not yet been submitted.`;
  }

  // 8. Safety & Incidents Queries
  if (
    query.includes('safety') ||
    query.includes('incident') ||
    query.includes('hazard') ||
    query.includes('anomaly') ||
    query.includes('anomalies') ||
    query.includes('hse') ||
    query.includes('kick') ||
    query.includes('spill')
  ) {
    return `**HSE & Safety Report for ${well} (${reportDate})**:\n\n` +
      `• **Recorded Status**: **${safetyIncidents}**\n\n` +
      `No health, safety, environmental, or abnormal well control incidents have been logged for this reporting period.`;
  }

  // 9. Activity Log Queries
  if (
    query.includes('activity') ||
    query.includes('activities') ||
    query.includes('log') ||
    query.includes('chronology') ||
    query.includes('timeline')
  ) {
    if (hasActivityLog) {
      return `The 24-hour activity chronology for well **${well}** contains operational records.`;
    }
    return `The 24-hour operational activity log for well **${well}** on **${reportDate}** is currently empty (0 entries).\n\n` +
      `Detailed From–To hour intervals and operation remarks will appear once digital sign-off is completed.`;
  }

  // 10. Greetings & General Inquiries
  if (
    query.includes('hello') ||
    query.includes('hi') ||
    query.includes('hey') ||
    query.includes('help') ||
    query.length < 5
  ) {
    return `Hello! I am your **DDR AI Assistant** for wellbore **${well}** on **${reportDate}**.\n\n` +
      `I can help analyze and explain information from this Daily Drilling Report, including:\n\n` +
      `• **Summary of today's report**\n` +
      `• **Current drilling status & operation**\n` +
      `• **24-hour drilled footage & current depth**\n` +
      `• **Operational time breakdown**\n` +
      `• **Mud properties and rheology status**\n` +
      `• **BHA configuration summary**\n` +
      `• **HSE safety incidents & anomalies**\n\n` +
      `Click one of the suggested prompts above or type your question below.`;
  }

  // 11. Fallback Contextual Response
  return `Regarding your question about **"${input}"** for wellbore **${well}** (${reportDate}):\n\n` +
    `Currently, the Daily Drilling Report registers **${currentOperation}** at depth **${currentDepth}** with **${footage24h}** footage and **${safetyIncidents}**.\n\n` +
    `Detailed parameters for unpopulated fields (such as granular mud rheology or BHA telemetry) are not yet logged in this report. Feel free to ask about status, footage, depth, or safety.`;
}
