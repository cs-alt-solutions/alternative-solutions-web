/* src/components/emails/BaseEmailLayout.tsx */
import React from 'react';
import { Html, Head, Body, Container, Section, Tailwind, Img, Text, Heading, Hr } from '@react-email/components';
import { EMAIL_ASSETS, EMAIL_COPY } from '@/config/emails';

type HeaderAccent = 'cyan' | 'emerald' | 'amber' | 'violet' | 'fuchsia';

const ACCENT_STYLES: Record<HeaderAccent, { border: string; text: string }> = {
  cyan: { border: 'border-cyan-400', text: 'text-cyan-400' },
  emerald: { border: 'border-emerald-500', text: 'text-emerald-400' },
  amber: { border: 'border-amber-500', text: 'text-amber-400' },
  violet: { border: 'border-violet-500', text: 'text-violet-400' },
  fuchsia: { border: 'border-fuchsia-500', text: 'text-fuchsia-400' },
};

export interface BaseEmailHeader {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  accent?: HeaderAccent;
}

interface BaseEmailLayoutProps {
  children: React.ReactNode;
  header?: BaseEmailHeader;
  showSignature?: boolean;
}

export default function BaseEmailLayout({
  children,
  header,
  showSignature = false,
}: BaseEmailLayoutProps) {
  const accent = ACCENT_STYLES[header?.accent || 'cyan'];
  const sig = EMAIL_COPY.STOREFRONT_CONFIRMATION;

  return (
    <Html>
      <Tailwind>
        <Head>
          <meta name="viewport" content="width=device-width, initial-scale=1.0" />
          <style>{`
            *, *::before, *::after { box-sizing: border-box !important; }
            html, body { margin: 0 !important; padding: 0 !important; width: 100% !important; background-color: #000000 !important; color-scheme: dark; overflow-x: hidden; }
            img { max-width: 100% !important; height: auto !important; }
          `}</style>
        </Head>
        <Body
          className="bg-black font-sans text-white"
          style={{ margin: 0, padding: '16px 12px', backgroundColor: '#000000' }}
        >
          <Container
            className="mx-auto bg-zinc-900 rounded-2xl border border-zinc-800 shadow-2xl overflow-hidden"
            style={{ width: '100%', maxWidth: '600px', margin: '0 auto' }}
          >
            <Section className="pt-7 pb-5 text-center w-full">
              <Img
                src={EMAIL_ASSETS.LOGO_URL}
                width="96"
                height="96"
                alt="Alternative Solutions"
                className="mx-auto block rounded-full"
                style={{ borderRadius: '9999px', overflow: 'hidden', display: 'block', margin: '0 auto' }}
              />
            </Section>

            {header && (
              <Section className={`bg-zinc-950/70 text-left px-7 py-6 border-y ${accent.border} mb-7`}>
                {header.eyebrow && (
                  <Text className={`${accent.text} font-mono text-[11px] uppercase tracking-widest m-0 mb-2`}>
                    {header.eyebrow}
                  </Text>
                )}
                <Heading className="text-white text-2xl font-bold tracking-tight leading-snug m-0">
                  {header.title}
                </Heading>
                {header.subtitle && (
                  <Text className="text-zinc-400 font-mono text-xs font-semibold m-0 mt-2">
                    {header.subtitle}
                  </Text>
                )}
              </Section>
            )}

            <Section className={header ? 'px-7 pb-8' : 'px-10 pb-10'}>
              {children}

              {showSignature && (
                <>
                  <Hr className="border-zinc-800/80 my-7" />
                  <Text className="text-zinc-400 text-sm m-0 mb-1 font-light">{sig.SIGN_OFF}</Text>
                  <Text className="text-white font-bold text-base m-0">{sig.NAME}</Text>
                  <Text className="text-cyan-400 font-mono text-xs m-0 mt-0.5">{sig.SIGNATURE_TITLE}</Text>
                </>
              )}
            </Section>
          </Container>
        </Body>
      </Tailwind>
    </Html>
  );
}