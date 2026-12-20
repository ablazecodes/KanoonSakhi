/**
 * @file src/export_service.ts
 * @description One-Click PDF, Clipboard Copy & Plain-Text Export Service.
 *
 * Turns a grounded {@link LegalAnalysis} into downloadable and shareable
 * documents without relying on browser popups:
 * 1. Styled multi-page PDF via `jsPDF` matching KanoonSakhi's palette.
 * 2. Plain-text `.txt` download for lightweight sharing on WhatsApp/email.
 * 3. Iframe-safe clipboard copy with automatic fallback textarea.
 *
 * Use Cases:
 * - Step 3 floating export bar ("Download PDF", "Copy / Download Text").
 * - Attaching a structured legal summary and incident log when escalating to
 *   an Internal Committee, Local Committee, Labour Commissioner, or SHe-Box.
 */

import { jsPDF } from 'jspdf';
import { CONFIG } from './config';
import {
  formatDraftLetterAsText,
  getFormattedDraftLetter,
  type DraftLanguageMode,
} from './draft_generator';
import { formatIncidentLogAsText, normalizeIncidentLog } from './incident_log';
import {
  formatLegalAidContactsAsText,
  getStateLegalAidDirectory,
} from './legal_aid_directory';
import { logFunctionCall, logInfo } from './logger';
import { getEmergencyHelplines, getSafetyDisclaimer } from './safety_guardrails';
import type { DraftLetterVersion, LegalAnalysis, LocationContext } from './types';

/**
 * Serializes the full grounded legal action plan into structured plain text.
 *
 * @param analysis - Grounded legal analysis object.
 * @param draftMode - Which formal draft letter language to include.
 * @param location - Optional detected Indian state context.
 * @returns Ready-to-copy / ready-to-save plain-text document.
 */
export function buildActionPlanText(
  analysis: LegalAnalysis,
  draftMode: DraftLanguageMode = 'english',
  location?: LocationContext | null,
  letterOverride?: DraftLetterVersion | null
): string {
  logFunctionCall('export_service.buildActionPlanText', {
    title: analysis.title,
    draftMode,
    state: location?.state,
  });

  const lines: string[] = [];
  lines.push(`${CONFIG.app.name.toUpperCase()} — WORKPLACE LEGAL ACTION PLAN`);
  lines.push(`Disclaimer: ${getSafetyDisclaimer('en')}`);
  if (location?.state) {
    lines.push(`Region: ${location.state}`);
  }
  lines.push('');

  const acts = (analysis.applicable_law_mapping || []).map((m) => m.citation_label || m.act);
  if (acts.length > 0) {
    lines.push(`Grounded in: ${acts.join(' • ')}`);
    lines.push('');
  }

  if (analysis.heard_statement) {
    lines.push('SUMMARY OF SUBMITTED STATEMENT');
    lines.push(analysis.heard_statement);
    lines.push('');
  }

  lines.push('1. PLAIN-LANGUAGE RIGHTS SUMMARY');
  (analysis.plain_language_summary || []).forEach((item) => {
    lines.push(`• ${item}`);
  });
  lines.push('');

  lines.push('2. APPLICABLE LAW MAPPING');
  (analysis.applicable_law_mapping || []).forEach((law) => {
    lines.push(`• ${law.act}: ${law.relevance}`);
  });
  lines.push('');

  lines.push('3. EVIDENCE CHECKLIST');
  (analysis.evidence_checklist || []).forEach((item) => {
    lines.push(`[${item.checked ? 'x' : ' '}] ${item.label}`);
  });
  lines.push('');

  lines.push('4. ESCALATION PATH');
  (analysis.escalation_path || []).forEach((step) => {
    lines.push(`${step.step}. ${step.title}`);
    lines.push(`   ${step.description}`);
  });
  lines.push('');

  lines.push('5. TIMESTAMPED INCIDENT LOG');
  lines.push(formatIncidentLogAsText(analysis.incident_log));
  lines.push('');

  const letter = letterOverride || getFormattedDraftLetter(analysis, draftMode);
  lines.push(`6. FORMAL DRAFT LETTER (${letter.language_label || draftMode})`);
  lines.push(formatDraftLetterAsText(letter));

  if (analysis.distress_detected) {
    lines.push('');
    lines.push('URGENT SAFETY HELPLINES (INDIA)');
    getEmergencyHelplines().forEach((hl) => {
      lines.push(`• ${hl.label}: ${hl.phone}`);
    });
  }

  lines.push('');
  lines.push(formatLegalAidContactsAsText(location?.state));

  return lines.join('\n');
}

/**
 * Copies text to the clipboard using `navigator.clipboard` with an automatic
 * hidden-textarea fallback for sandboxed iframe environments.
 *
 * @param text - String content to copy.
 * @returns Promise resolving to `true` if copy succeeded, else `false`.
 */
export async function copyPlanToClipboard(text: string): Promise<boolean> {
  logFunctionCall('export_service.copyPlanToClipboard', { length: text.length });
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fallback below
  }
  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    textarea.style.pointerEvents = 'none';
    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

/**
 * Triggers a client-side download of a UTF-8 plain-text `.txt` file.
 *
 * @param content - Full text body to download.
 * @param filename - Suggested file name (default `'KanoonSakhi_Legal_Action_Plan.txt'`).
 */
export function downloadPlainTextFile(
  content: string,
  filename = 'KanoonSakhi_Legal_Action_Plan.txt'
): void {
  logFunctionCall('export_service.downloadPlainTextFile', {
    filename,
    byteLength: content.length,
  });
  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}

/**
 * Generates and downloads a formatted multi-page PDF of the grounded legal
 * action plan using `jsPDF`.
 *
 * @param analysis - Grounded legal analysis object.
 * @param location - Optional detected Indian state context.
 */
export function exportActionPlanPdf(
  analysis: LegalAnalysis,
  location?: LocationContext | null
): void {
  logFunctionCall('export_service.exportActionPlanPdf', {
    title: analysis.title,
    state: location?.state,
    distressDetected: analysis.distress_detected,
  });

  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 44;
  const maxWidth = pageWidth - margin * 2;
  let y = margin;

  const ensureSpace = (needed: number) => {
    if (y + needed > pageHeight - margin) {
      doc.addPage();
      y = margin;
    }
  };

  // Sanitizes unsupported non-Latin glyphs for default Helvetica PDF font.
  const asciiSafe = (input: string) => input.replace(/[^\x20-\x7E\u20B9]/g, '').replace(/\s+/g, ' ').trim();

  // Header band
  doc.setFillColor(30, 42, 74); // #1E2A4A
  doc.rect(0, 0, pageWidth, 68, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.text(`${CONFIG.app.name} — Legal Action Plan`, margin, 34);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(220, 226, 240);
  doc.text(getSafetyDisclaimer('en'), margin, 52);

  y = 92;

  const acts = (analysis.applicable_law_mapping || []).map((m) => m.citation_label || m.act);
  if (acts.length > 0) {
    const actsText = `Grounded in: ${acts.join('  |  ')}${location?.state ? `   •   Region: ${location.state}` : ''}`;
    const actsLines = doc.splitTextToSize(asciiSafe(actsText), maxWidth - 20);
    const actsBoxH = actsLines.length * 14 + 14;
    doc.setFillColor(230, 244, 243);
    doc.setDrawColor(42, 123, 118);
    doc.roundedRect(margin, y - 12, maxWidth, actsBoxH, 4, 4, 'FD');
    doc.setTextColor(0, 55, 52);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.text(actsLines, margin + 10, y + 3);
    y += actsBoxH + 10;
  }

  if (analysis.distress_detected) {
    ensureSpace(46);
    doc.setFillColor(253, 242, 242);
    doc.setDrawColor(185, 28, 28);
    doc.roundedRect(margin, y - 8, maxWidth, 38, 4, 4, 'FD');
    doc.setTextColor(147, 0, 10);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    const helplineLine = getEmergencyHelplines()
      .map((hl) => `${hl.shortLabel}: ${hl.phone}`)
      .join('   |   ');
    doc.text(`Urgent Helplines (India):  ${helplineLine}`, margin + 10, y + 14);
    y += 46;
  }

  const addSectionHeading = (title: string) => {
    ensureSpace(34);
    doc.setTextColor(30, 42, 74);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.text(title, margin, y);
    y += 5;
    doc.setDrawColor(199, 198, 196);
    doc.line(margin, y, pageWidth - margin, y);
    y += 16;
  };

  addSectionHeading('1. Applicable Law Mapping & Rights');
  doc.setFontSize(9.8);
  (analysis.applicable_law_mapping || []).forEach((law) => {
    const safeLine = asciiSafe(`• ${law.act}: ${law.relevance}`);
    const wrapped = doc.splitTextToSize(safeLine, maxWidth - 8);
    ensureSpace(wrapped.length * 13 + 6);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(30, 42, 74);
    doc.text(wrapped, margin + 4, y);
    y += wrapped.length * 13 + 6;
  });
  const englishSummaryLines = (analysis.plain_language_summary || [])
    .map(asciiSafe)
    .filter((s) => s.length > 8);
  if (englishSummaryLines.length > 0) {
    y += 4;
    englishSummaryLines.forEach((line) => {
      const wrapped = doc.splitTextToSize(`- ${line}`, maxWidth - 10);
      ensureSpace(wrapped.length * 13 + 4);
      doc.text(wrapped, margin + 6, y);
      y += wrapped.length * 13 + 4;
    });
  }
  y += 8;

  addSectionHeading('2. Evidence Checklist');
  (analysis.evidence_checklist || []).forEach((item) => {
    const prefix = item.checked ? '[X]' : '[  ]';
    const wrapped = doc.splitTextToSize(asciiSafe(`${prefix}  ${item.label}`), maxWidth - 8);
    ensureSpace(wrapped.length * 13 + 5);
    doc.setFont('helvetica', item.checked ? 'bold' : 'normal');
    doc.setTextColor(item.checked ? 42 : 69, item.checked ? 123 : 70, item.checked ? 118 : 78);
    doc.text(wrapped, margin + 4, y);
    y += wrapped.length * 13 + 5;
  });
  y += 8;

  addSectionHeading('3. Escalation Path');
  (analysis.escalation_path || []).forEach((step) => {
    const titleText = asciiSafe(`${step.step}. ${step.title}`);
    const descLines = doc.splitTextToSize(asciiSafe(step.description), maxWidth - 18);
    ensureSpace(16 + descLines.length * 13 + 8);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10.5);
    doc.setTextColor(30, 42, 74);
    doc.text(titleText, margin + 4, y);
    y += 14;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    doc.setTextColor(69, 70, 78);
    doc.text(descLines, margin + 16, y);
    y += descLines.length * 13 + 8;
  });
  y += 6;

  addSectionHeading('4. Timestamped Incident Log');
  const colDate = 96;
  const colSource = 86;
  const colDesc = maxWidth - colDate - colSource - 16;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(69, 70, 78);
  doc.text('Date / Time', margin + 4, y);
  doc.text('Event Description', margin + colDate + 8, y);
  doc.text('Source', pageWidth - margin - colSource + 4, y);
  y += 6;
  doc.setDrawColor(199, 198, 196);
  doc.line(margin, y, pageWidth - margin, y);
  y += 14;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  normalizeIncidentLog(analysis.incident_log).forEach((row) => {
    const descLines = doc.splitTextToSize(asciiSafe(row.event), colDesc);
    const rowH = Math.max(descLines.length * 13, 14) + 8;
    ensureSpace(rowH);
    doc.setTextColor(69, 70, 78);
    doc.text(asciiSafe(row.date_time), margin + 4, y);
    doc.setTextColor(30, 42, 74);
    doc.text(descLines, margin + colDate + 8, y);
    doc.setTextColor(42, 123, 118);
    doc.text(asciiSafe(row.source), pageWidth - margin - colSource + 4, y);
    y += rowH;
  });
  y += 8;

  addSectionHeading('5. Formal Draft Letter (English)');
  const letter = getFormattedDraftLetter(analysis, 'english');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(30, 42, 74);
  const toLines = doc.splitTextToSize(asciiSafe(letter.to), maxWidth);
  ensureSpace(toLines.length * 14 + 8);
  doc.text(toLines, margin, y);
  y += toLines.length * 14 + 5;

  const subjLines = doc.splitTextToSize(asciiSafe(letter.subject), maxWidth);
  ensureSpace(subjLines.length * 14 + 10);
  doc.text(subjLines, margin, y);
  y += subjLines.length * 14 + 8;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.8);
  letter.body.forEach((paragraph) => {
    const pLines = doc.splitTextToSize(asciiSafe(paragraph), maxWidth);
    ensureSpace(pLines.length * 14 + 8);
    doc.text(pLines, margin, y);
    y += pLines.length * 14 + 7;
  });

  // 6. Free Legal Aid & Advocates Near You
  y += 6;
  addSectionHeading('6. Free Legal Aid & Advocates Near You');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.2);
  doc.setTextColor(0, 55, 52);
  const eligLines = doc.splitTextToSize(asciiSafe(CONFIG.legalAid.eligibilityNote), maxWidth);
  ensureSpace(eligLines.length * 13 + 8);
  doc.text(eligLines, margin, y);
  y += eligLines.length * 13 + 8;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.2);
  doc.setTextColor(30, 42, 74);
  CONFIG.legalAid.nationalContacts.forEach((c) => {
    const extras = [
      ...(c.emails?.map((e) => e.address) || []),
      ...(c.website ? [c.website.label] : []),
    ];
    const line = asciiSafe(`• ${c.name}: ${c.phone}${extras.length ? ` (${extras.join(', ')})` : ''}`);
    const wrapped = doc.splitTextToSize(line, maxWidth - 6);
    ensureSpace(wrapped.length * 12 + 4);
    doc.text(wrapped, margin + 4, y);
    y += wrapped.length * 12 + 4;
  });

  const stateDir = getStateLegalAidDirectory(location?.state);
  y += 4;
  if (stateDir) {
    ensureSpace(22);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.text(asciiSafe(`${stateDir.displayRegion} (${stateDir.highCourt})`), margin + 4, y);
    y += 14;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.2);
    stateDir.advocates.forEach((adv) => {
      const advLine = asciiSafe(
        `• ${adv.name}${adv.note ? ` (${adv.note})` : ''} — ${adv.feeType}: ${adv.phone}`
      );
      ensureSpace(14);
      doc.text(advLine, margin + 6, y);
      y += 13;
    });
  } else {
    const fallbackLines = doc.splitTextToSize(asciiSafe(CONFIG.legalAid.fallbackGuidance), maxWidth - 6);
    ensureSpace(fallbackLines.length * 12 + 6);
    doc.text(fallbackLines, margin + 4, y);
    y += fallbackLines.length * 12 + 6;
  }

  y += 6;
  doc.setFont('helvetica', 'italic');
  doc.setFontSize(8.3);
  doc.setTextColor(118, 119, 127);
  const srcLines = doc.splitTextToSize(asciiSafe(CONFIG.legalAid.sourceDisclaimer), maxWidth);
  ensureSpace(srcLines.length * 11 + 4);
  doc.text(srcLines, margin, y);

  doc.save('KanoonSakhi_Legal_Action_Plan.pdf');
  logInfo('export_service.exportActionPlanPdf', 'pdf_saved', {
    filename: 'KanoonSakhi_Legal_Action_Plan.pdf',
  });
}
