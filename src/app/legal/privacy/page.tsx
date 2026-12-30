/* src/app/legal/privacy/page.tsx */
import React from 'react';
import { promises as fs } from 'fs';
import path from 'path';
import LegalDocumentLayout from '@/components/legal/LegalDocumentLayout';

export const metadata = {
  title: 'Privacy Policy | Alternative Solutions',
  description:
    'How Alternative Solutions IO LLC collects, stores, and protects client and visitor data.',
};

export default async function PrivacyPolicyPage() {
  let content = 'Document currently unavailable.';

  try {
    const filePath = path.join(process.cwd(), 'docs', 'PRIVACY_POLICY.md');
    content = await fs.readFile(filePath, 'utf8');
  } catch (error) {
    console.error('Error reading Privacy Policy:', error);
  }

  return (
    <LegalDocumentLayout
      activeDoc="privacy"
      eyebrow="Legal · Data Protocol"
      titleLead="Privacy"
      titleAccent="Policy."
      subtitle="Exactly what we collect, which trusted tools store it, and our commitment to never selling your data."
      lastUpdated="December 2026"
      content={content}
    />
  );
}