/* src/app/legal/terms/page.tsx */
import React from 'react';
import { promises as fs } from 'fs';
import path from 'path';
import LegalDocumentLayout from '@/components/legal/LegalDocumentLayout';

export const metadata = {
  title: 'Terms of Service | Alternative Solutions',
  description:
    'Plain-English terms governing custom websites, hosting subscriptions, and Client Portal access provided by Alternative Solutions IO LLC.',
};

export default async function TermsOfServicePage() {
  let content = 'Document currently unavailable.';

  try {
    const filePath = path.join(process.cwd(), 'docs', 'TERMS_OF_SERVICE.md');
    content = await fs.readFile(filePath, 'utf8');
  } catch (error) {
    console.error('Error reading Terms of Service:', error);
  }

  return (
    <LegalDocumentLayout
      activeDoc="terms"
      eyebrow="Legal · Rules of Engagement"
      titleLead="Terms of"
      titleAccent="Service."
      subtitle="Clear, plain-English terms covering custom website builds, month-to-month hosting, ownership rights, and your Client Portal."
      lastUpdated="December 2026"
      content={content}
    />
  );
}