import { describe, expect, it } from 'vitest';
import { generateMockDdrResponse } from './mockChatResponse';
import type { DdrContext } from '../model/types';

describe('generateMockDdrResponse', () => {
  const baseContext: DdrContext = {
    well: 'L1',
    reportDate: '2026-11-26',
    currentDepth: '4500.0 ft MD',
    footage24h: '120.0 ft / day',
    currentOperation: 'Drilling Ahead',
    safetyIncidents: '0 Anomalies',
    hasActivityLog: false,
    hasTimeBreakdown: false,
    hasMudProperties: false,
    hasBhaSummary: false,
  };

  it('summarizes the daily drilling report with accurate context values', () => {
    const res = generateMockDdrResponse("Summarize today's drilling report.", baseContext);
    expect(res).toContain('Daily Drilling Report Summary');
    expect(res).toContain('L1');
    expect(res).toContain('2026-11-26');
    expect(res).toContain('4500.0 ft MD');
    expect(res).toContain('120.0 ft / day');
    expect(res).toContain('Drilling Ahead');
    expect(res).toContain('0 Anomalies');
  });

  it('returns current drilling status and operation', () => {
    const res = generateMockDdrResponse('What is the current drilling status?', baseContext);
    expect(res).toContain('Current Drilling Status for L1');
    expect(res).toContain('Drilling Ahead');
    expect(res).toContain('4500.0 ft MD');
  });

  it('answers footage drilled inquiries with exact footage', () => {
    const res = generateMockDdrResponse('How much footage was drilled today?', baseContext);
    expect(res).toContain('120.0 ft / day');
    expect(res).toContain('4500.0 ft MD');
    expect(res).toContain('L1');
  });

  it('answers depth inquiries accurately', () => {
    const res = generateMockDdrResponse('What is the current depth?', baseContext);
    expect(res).toContain('4500.0 ft MD');
  });

  it('clearly states when operational time breakdown is not logged', () => {
    const res = generateMockDdrResponse('Explain today’s operational time breakdown.', baseContext);
    expect(res).toContain('No operational time breakdown has been logged');
    expect(res).toContain('L1');
  });

  it('clearly states when mud properties are not logged without fabricating fake rheology', () => {
    const res = generateMockDdrResponse('Explain the mud properties and rheology.', baseContext);
    expect(res).toContain('No mud properties or rheological parameters');
    expect(res).toContain('unpopulated');
  });

  it('clearly states when BHA configuration is unrecorded without fabricating tools', () => {
    const res = generateMockDdrResponse('What is the current BHA configuration?', baseContext);
    expect(res).toContain('No Bottom Hole Assembly (BHA) configuration details');
    expect(res).toContain('Tool string specifications have not yet been submitted');
  });

  it('answers safety incidents inquiries using recorded safety status', () => {
    const res = generateMockDdrResponse('Are there any safety incidents today?', baseContext);
    expect(res).toContain('0 Anomalies');
    expect(res).toContain('No health, safety, environmental, or abnormal well control incidents');
  });

  it('handles general greeting or short prompt with helpful guide', () => {
    const res = generateMockDdrResponse('hello', baseContext);
    expect(res).toContain('DDR AI Assistant');
    expect(res).toContain('L1');
    expect(res).toContain('Summary of today');
  });
});
