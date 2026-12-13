"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";

/* Five logo slots that swap between two brands on a staggered vertical slide.
   Timings measured on the reference row:
     card travel  64px over ~310ms, ease-out
     stagger      ~153ms between slots
     cycle        ~9.6s between swaps
   Card metrics: 202x80, 24px radius, 16px padding, 12px grid gap. */

const TRAVEL_PX = 64;
const STAGGER_MS = 153;
const CYCLE_MS = 9600;

type Logo = { name: string; src: string };

const SLOTS: [Logo, Logo][] = [
  [
    { name: "Webflow", src: "/marketing/logos/webflow.svg" },
    { name: "Calendly", src: "/marketing/logos/calendly.svg" },
  ],
  [
    { name: "Zapier", src: "/marketing/logos/zapier.svg" },
    { name: "citizenM", src: "/marketing/logos/citizenm.svg" },
  ],
  [
    { name: "Barry's", src: "/marketing/logos/barrys.svg" },
    { name: "L'Occitane", src: "/marketing/logos/loccitane.svg" },
  ],
  [
    { name: "HubSpot", src: "/marketing/logos/hubspot.svg" },
    { name: "WeTransfer", src: "/marketing/logos/wetransfer.svg" },
  ],
  [
    { name: "Hermès", src: "/marketing/logos/hermes.svg" },
    { name: "Slack", src: "/marketing/logos/slack.svg" },
  ],
];

export function CustomerLogoRow(): React.ReactElement {
  const [flipped, setFlipped] = useState(false);

  useEffect(() => {
    const id = window.setInterval(() => setFlipped((v) => !v), CYCLE_MS);
    return () => window.clearInterval(id);
  }, []);

  return (
    <div className="mx-auto grid w-full max-w-[1056px] grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
      {SLOTS.map(([first, second], index) => (
        <LogoSlot
          key={first.name}
          first={first}
          second={second}
          showSecond={flipped}
          delay={index * STAGGER_MS}
        />
      ))}
    </div>
  );
}

function LogoSlot({
  first,
  second,
  showSecond,
  delay,
}: {
  first: Logo;
  second: Logo;
  showSecond: boolean;
  delay: number;
}): React.ReactElement {
  return (
    <div className="relative h-20 overflow-hidden">
      <LogoCard logo={first} offset={showSecond ? TRAVEL_PX : 0} delay={delay} />
      <LogoCard logo={second} offset={showSecond ? 0 : -TRAVEL_PX} delay={delay} />
    </div>
  );
}

function LogoCard({
  logo,
  offset,
  delay,
}: {
  logo: Logo;
  offset: number;
  delay: number;
}): React.ReactElement {
  return (
    <div
      data-keep-light
      className="absolute inset-0 flex items-center justify-center rounded-[24px] bg-white p-4 ease-out"
      style={{
        transform: `translateY(${offset}px)`,
        transitionProperty: "transform",
        transitionDuration: "310ms",
        transitionDelay: `${delay}ms`,
      }}
      aria-hidden={offset !== 0}
    >
      <Image
        src={logo.src}
        alt={logo.name}
        width={144}
        height={30}
        className="h-[30px] w-[144px] max-w-full object-contain"
      />
    </div>
  );
}
