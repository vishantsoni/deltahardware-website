'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ArrowRight, CheckCircle2, Cog, FlaskConical, ShieldCheck } from 'lucide-react';
import { motion } from 'motion/react';
import { BRAND_IMAGES } from '@/lib/hardware-data';
import { StorefrontShell } from '@/components/StorefrontShell';
import { HardwareImage } from '@/components/HardwareImage';

interface FinishLabSpec {
  id: string;
  name: string;
  code: string;
  swatchClass: string;
  spec: string;
}

const FINISH_LAB_SPECS: FinishLabSpec[] = [
  {
    id: 'mb',
    name: 'Matte Black PVD',
    code: 'CODE: MB-01 · LOW SHEEN',
    swatchClass: 'bg-finish-matte-black',
    spec: 'Micro-textured electrophoretic matte coat · Fingerprint & scratch resistant · Ideal for modern oak & aluminium frames.',
  },
  {
    id: 'sb',
    name: 'Satin Brass PVD',
    code: 'CODE: SB-02 · WARM BRUSHED',
    swatchClass: 'bg-finish-satin-brass',
    spec: 'Vacuum-deposited titanium nitride over brushed brass · Tarnish-free in humid climates · Ideal for warm timber interiors.',
  },
  {
    id: 'bn',
    name: 'Brushed Nickel 304',
    code: 'CODE: BN-03 · HAIRLINE SATIN',
    swatchClass: 'bg-finish-brushed-nickel',
    spec: 'Fine linear hairline satin finish on 304 stainless steel · Zero peeling · Ideal for coastal & commercial projects.',
  },
];

export function AboutUsView() {
  const [selectedLabId, setSelectedLabId] = useState<string>('mb');
  const activeFinish =
    FINISH_LAB_SPECS.find((f) => f.id === selectedLabId) ?? FINISH_LAB_SPECS[0];

  return (
    <StorefrontShell activePage="about">
      {/* Brand Heritage Hero */}
      <section className="max-w-7xl mx-auto px-gutter-md md:px-page-margin pt-gutter-lg pb-section">
        <div className="bg-light-inverse-surface text-light-inverse-on-surface rounded-xl p-gutter-md sm:p-gutter-lg md:p-gutter-xl grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg lg:gap-gutter-xl items-center">
          {/* Full DELTA Brand Lockup Card — FIRST on mobile, RIGHT on desktop */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
            className="order-1 lg:order-2 lg:col-span-5"
          >
            <div className="rounded-xl bg-light-surface-container-lowest p-gutter-lg sm:p-gutter-xl flex flex-col items-center justify-center gap-gutter-md text-center border border-light-outline-variant">
              <div className="relative w-full max-w-52 sm:max-w-64 aspect-[3/2]">
                <HardwareImage
                  src={BRAND_IMAGES.logoLockup}
                  alt="DELTA official brand logo"
                  fill
                  priority
                  sizes="256px"
                  className="object-contain"
                />
              </div>
              <span className="font-mono text-mono-sm text-light-on-surface-variant">
                REGISTERED ARCHITECTURAL HARDWARE MARK
              </span>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.42, delay: 0.06, ease: [0.16, 1, 0.3, 1] }}
            className="order-2 lg:order-1 lg:col-span-7 flex flex-col gap-gutter-md sm:gap-gutter-lg items-start"
          >
            <span className="px-gutter-md py-1.5 rounded-full bg-light-primary text-light-on-primary font-mono text-mono-sm">
              MADE IN INDIA · GLOBAL EXPORTER
            </span>
            <h1 className="font-headline text-display-lg-mobile md:text-display-lg text-light-inverse-on-surface text-balance">
              Crafted in Metal. Exported from India Worldwide.
            </h1>
            <p className="font-body text-body-md sm:text-body-lg text-light-inverse-on-surface/90 max-w-prose text-pretty">
              DELTAHARDWARE designs and manufactures architectural door locks, 304-grade stainless
              window stays, and concealed hinges in India—exporting to international importers,
              architects, and hardware distributors across 25+ countries.
            </p>
            <div className="w-full grid grid-cols-3 gap-2 sm:gap-gutter-md pt-gutter-md border-t border-light-on-surface-variant">
              <div>
                <span className="font-headline text-title-lg sm:text-headline-md text-light-inverse-on-surface tabular-nums block">
                  18+ Yrs
                </span>
                <p className="font-body text-[12px] sm:text-body-md text-light-inverse-on-surface/90">
                  Precision Casting
                </p>
              </div>
              <div>
                <span className="font-headline text-title-lg sm:text-headline-md text-light-inverse-on-surface tabular-nums block">
                  25+
                </span>
                <p className="font-body text-[12px] sm:text-body-md text-light-inverse-on-surface/90">
                  Export Countries
                </p>
              </div>
              <div>
                <span className="font-headline text-title-lg sm:text-headline-md text-light-inverse-on-surface tabular-nums block">
                  350+
                </span>
                <p className="font-body text-[12px] sm:text-body-md text-light-inverse-on-surface/90">
                  Global Partners
                </p>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Workshop & Manufacturing Precision */}
      <section className="bg-light-surface-container-low border-y border-light-outline-variant py-section">
        <div className="max-w-7xl mx-auto px-gutter-md md:px-page-margin flex flex-col gap-gutter-xl">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-center">
            <div className="lg:col-span-7 relative rounded-xl overflow-hidden border border-light-outline-variant bg-light-surface-container aspect-video">
              <HardwareImage
                src={BRAND_IMAGES.aboutWorkshop}
                alt="DELTAHARDWARE CNC machining and stainless steel assembly workshop"
                fill
                sizes="(max-width: 1024px) 100vw, 58vw"
                className="object-cover"
              />
            </div>
            <div className="lg:col-span-5 flex flex-col gap-gutter-md">
              <span className="font-mono text-mono-sm text-light-secondary">
                CNC &amp; ASSEMBLY FACILITY
              </span>
              <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-on-surface text-balance">
                Zero-Play Tolerances on Every Latch &amp; Stay.
              </h2>
              <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
                Every mortise lock chassis and 4-bar window stay track is CNC-punched from virgin
                304 stainless steel and solid forged brass, eliminating rattle and premature wear.
              </p>
              <div className="flex flex-col gap-gutter-sm pt-gutter-xs">
                <div className="flex items-center gap-gutter-sm">
                  <Cog className="w-5 h-5 text-light-primary shrink-0" aria-hidden="true" />
                  <span className="font-label text-label-lg text-light-on-surface">
                    Automated 5-axis CNC milling
                  </span>
                </div>
                <div className="flex items-center gap-gutter-sm">
                  <FlaskConical
                    className="w-5 h-5 text-light-primary shrink-0"
                    aria-hidden="true"
                  />
                  <span className="font-label text-label-lg text-light-on-surface">
                    500-hour coastal salt-spray tested
                  </span>
                </div>
                <div className="flex items-center gap-gutter-sm">
                  <ShieldCheck
                    className="w-5 h-5 text-light-primary shrink-0"
                    aria-hidden="true"
                  />
                  <span className="font-label text-label-lg text-light-on-surface">
                    5-year mechanical replacement warranty
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* PVD Finish Lab */}
      <section className="max-w-7xl mx-auto px-gutter-md md:px-page-margin py-section">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg lg:gap-gutter-xl items-center">
          <div className="order-1 lg:order-2 lg:col-span-6">
            <div className="relative rounded-xl overflow-hidden border border-light-outline-variant bg-light-surface-container aspect-[4/3]">
              <HardwareImage
                src={BRAND_IMAGES.aboutFinishes}
                alt="DELTAHARDWARE Matte Black, Satin Brass, and Brushed Nickel finish samples"
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
            </div>
          </div>

          <div className="order-2 lg:order-1 lg:col-span-6 flex flex-col gap-gutter-lg">
            <div>
              <span className="font-mono text-mono-sm text-light-secondary">
                SURFACE ENGINEERING
              </span>
              <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-on-surface mt-1">
                Three Matched PVD Finishes
              </h2>
              <p className="font-body text-body-md text-light-on-surface-variant mt-2">
                Tap a finish below to inspect its coating spec so your door locks, window stays,
                and hinges match seamlessly across every room.
              </p>
            </div>

            <div className="flex flex-col gap-gutter-sm">
              {FINISH_LAB_SPECS.map((finish) => {
                const active = finish.id === selectedLabId;
                return (
                  <button
                    key={finish.id}
                    type="button"
                    onClick={() => setSelectedLabId(finish.id)}
                    className={`text-left p-gutter-md rounded-lg flex items-center justify-between gap-gutter-md transition-colors ${
                      active
                        ? 'bg-light-surface-container-lowest border-2 border-light-primary'
                        : 'bg-light-surface-container-low border border-light-outline-variant hover:bg-light-surface-container'
                    }`}
                  >
                    <div className="flex items-center gap-gutter-md">
                      <span
                        className={`w-8 h-8 rounded-full ${finish.swatchClass} shrink-0`}
                      />
                      <div>
                        <p className="font-headline text-title-md text-light-on-surface">
                          {finish.name}
                        </p>
                        <p className="font-mono text-mono-sm text-light-on-surface-variant">
                          {finish.code}
                        </p>
                      </div>
                    </div>
                    {active ? (
                      <CheckCircle2
                        className="w-5 h-5 text-light-primary shrink-0"
                        aria-hidden="true"
                      />
                    ) : (
                      <ArrowRight
                        className="w-5 h-5 text-light-on-surface-variant shrink-0"
                        aria-hidden="true"
                      />
                    )}
                  </button>
                );
              })}
            </div>

            <div className="rounded-lg bg-light-surface-container p-gutter-md border border-light-outline-variant">
              <p className="font-label text-label-lg text-light-on-surface">{activeFinish.name}</p>
              <p className="font-body text-body-md text-light-on-surface-variant mt-1">
                {activeFinish.spec}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Banner */}
      <section className="bg-light-surface-container border-t border-light-outline-variant py-section">
        <div className="max-w-7xl mx-auto px-gutter-md md:px-page-margin">
          <div className="bg-light-inverse-surface text-light-inverse-on-surface rounded-xl p-gutter-lg md:p-gutter-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-gutter-lg">
            <div className="flex flex-col gap-gutter-xs max-w-xl">
              <span className="font-mono text-mono-sm text-light-inverse-primary">
                DEALER &amp; ARCHITECT PARTNERSHIPS
              </span>
              <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-inverse-on-surface">
                Request a Physical Finish Sample Box
              </h2>
              <p className="font-body text-body-md text-light-inverse-on-surface/90">
                Evaluate our lock weights, window stay tension, and PVD finishes in person before
                specifying for your project or showroom.
              </p>
            </div>
            <div className="w-full md:w-auto grid grid-cols-1 min-[420px]:grid-cols-2 md:flex md:flex-wrap gap-gutter-sm md:gap-gutter-md shrink-0">
              <Link
                href="/#quote-desk"
                className="inline-flex items-center justify-center px-gutter-lg py-3 min-h-[44px] rounded-full bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container transition-colors whitespace-nowrap"
              >
                Order Sample Kit
              </Link>
              <Link
                href="/catalogue"
                className="inline-flex items-center justify-center px-gutter-lg py-3 min-h-[44px] rounded-full bg-light-surface-container-lowest text-light-on-surface font-label text-label-lg hover:bg-light-surface-container transition-colors whitespace-nowrap"
              >
                Browse Catalogue
              </Link>
            </div>
          </div>
        </div>
      </section>
    </StorefrontShell>
  );
}
