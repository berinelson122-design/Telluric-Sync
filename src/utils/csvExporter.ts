// [CODE ADDITION START: Custom CSV Exporter for Telemetry Session Runs]
import { type SessionScore } from '../types/session';

export const exportSessionScoresToCSV = (runs: SessionScore[], fileNamePrefix = 'telluric_sync_telemetry') => {
  if (!runs || runs.length === 0) {
    return false;
  }

  const exportDate = new Date().toISOString();
  
  // Cyberpunk Telemetry Metadata Header
  const metadataHeaders = [
    '# =========================================================================',
    '# SYSTEM: TELLURIC_SYNC // RECENT RUNS TELEMETRY ARCHIVE',
    '# ARCHITECT: VOID_WEAVER',
    `# EXPORT_TIMESTAMP_UTC: ${exportDate}`,
    `# TOTAL_ARCHIVED_SESSIONS: ${runs.length}`,
    '# HARDWARE_PROFILE: LOW_LATENCY_APPLE_SILICON_M2_CALIBRATED',
    '# =========================================================================',
  ];

  // Standard CSV Column Headers
  const columnHeaders = [
    'Run_ID',
    'Timestamp_UTC',
    'Local_Time',
    'Track_Code',
    'Track_Title',
    'BPM',
    'Final_Score',
    'Max_Combo_Streak',
    'Synapse_Rank'
  ];

  // Map rows
  const dataRows = runs.map((run) => {
    return [
      `"${run.id}"`,
      `"${run.timestamp}"`,
      `"${run.formattedDate.replace(/"/g, '""')}"`,
      `"${run.trackId}"`,
      `"${run.trackTitle.replace(/"/g, '""')}"`,
      run.bpm,
      run.score,
      run.maxStreak,
      `"${run.rank}"`
    ].join(',');
  });

  const fullCsvContent = [
    ...metadataHeaders,
    columnHeaders.join(','),
    ...dataRows
  ].join('\r\n');

  // Trigger Client-Side Download
  const blob = new Blob([fullCsvContent], { type: 'text/csv;charset=utf-8;' });
  const downloadUrl = URL.createObjectURL(blob);
  const link = document.createElement('a');
  const safeTimestamp = new Date().toISOString().replace(/[:.]/g, '-');
  link.setAttribute('href', downloadUrl);
  link.setAttribute('download', `${fileNamePrefix}_${safeTimestamp}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(downloadUrl);

  return true;
};
// [CODE ADDITION END: Custom CSV Exporter for Telemetry Session Runs]
