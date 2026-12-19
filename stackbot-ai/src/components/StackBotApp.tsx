"use client";

import dynamic from "next/dynamic";
import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { domAnimation, LazyMotion, MotionConfig } from "framer-motion";
import { Navbar, type NavbarUser } from "@/components/sections/Navbar";
import { Hero } from "@/components/sections/Hero";
import { WhatItDoesSection } from "@/components/sections/WhatItDoesSection";
import { ToastBanner } from "@/components/auth/ToastBanner";
import type { AiTool, LaunchFeedItem } from "@/types/stackbot";

const LaunchFeedSection = dynamic(() =>
  import("@/components/sections/LaunchFeedSection").then((m) => m.LaunchFeedSection)
);
const VerificationSection = dynamic(() =>
  import("@/components/sections/VerificationSection").then((m) => m.VerificationSection)
);
const StackBuilderSection = dynamic(() =>
  import("@/components/sections/StackBuilderSection").then((m) => m.StackBuilderSection)
);
const ToolDirectorySection = dynamic(() =>
  import("@/components/sections/ToolDirectorySection").then((m) => m.ToolDirectorySection)
);
const UseCasesSection = dynamic(() =>
  import("@/components/sections/UseCasesSection").then((m) => m.UseCasesSection)
);
const SocialProofSection = dynamic(() =>
  import("@/components/sections/SocialProofSection").then((m) => m.SocialProofSection)
);
const PricingSection = dynamic(() =>
  import("@/components/sections/PricingSection").then((m) => m.PricingSection)
);
const FaqSection = dynamic(() =>
  import("@/components/sections/FaqSection").then((m) => m.FaqSection)
);
const FinalCtaSection = dynamic(() =>
  import("@/components/sections/FinalCtaSection").then((m) => m.FinalCtaSection)
);
const Footer = dynamic(() =>
  import("@/components/sections/Footer").then((m) => m.Footer)
);

function SignedOutToast() {
  const params = useSearchParams();
  const signedOut = params.get("signedOut") === "1";
  return <ToastBanner message={signedOut ? "You've been signed out." : null} />;
}

interface StackBotAppProps {
  user?: NavbarUser | null;
  initialTools?: AiTool[];
  initialLaunches?: LaunchFeedItem[];
  toolsSource?: "mysql" | "fallback";
}

export function StackBotApp({
  user,
  initialTools,
  initialLaunches,
  toolsSource,
}: StackBotAppProps) {
  return (
    <LazyMotion features={domAnimation}>
      <MotionConfig reducedMotion="user">
        <Navbar user={user} />
        <Suspense fallback={null}>
          <SignedOutToast />
        </Suspense>
        <main>
          <Hero />
          <WhatItDoesSection />
          <LaunchFeedSection initialLaunches={initialLaunches} />
          <VerificationSection />
          <StackBuilderSection />
          <ToolDirectorySection initialTools={initialTools} initialSource={toolsSource} />
          <UseCasesSection />
          <SocialProofSection />
          <PricingSection />
          <FaqSection />
          <FinalCtaSection />
        </main>
        <Footer />
      </MotionConfig>
    </LazyMotion>
  );
}
