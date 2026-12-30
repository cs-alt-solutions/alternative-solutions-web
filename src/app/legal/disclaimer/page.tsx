/* src/app/legal/disclaimer/page.tsx */
import React from 'react';
import { promises as fs } from 'fs';
import path from 'path';
import LegalDocumentLayout from '@/components/legal/LegalDocumentLayout';

export const metadata = {
  title: 'Disclaimer | Alternative Solutions',
  description:
    'Service expectations, active platform notice, and liability disclaimers for Alternative Solutions IO LLC.',
};

export default async function DisclaimerPage() {
  let content = 'Document currently unavailable.';

  try {
    const filePath = path.join(process.cwd(), 'docs', 'DISCLAIMER.md');
    content = await fs.readFile(filePath, 'utf8');
  } catch (error) {
    console.error('Error reading Disclaimer:', error);
  }

  return (
    <LegalDocumentLayout
      activeDoc="disclaimer"
      eyebrow="Legal · Expectations & Notice"
      titleLead="Platform"
      titleAccent="Disclaimer."
      subtitle="Straightforward expectations around our active platform, third-party infrastructure, and business results."
      lastUpdated="December 2026"
      content={content}
    />
  );
}