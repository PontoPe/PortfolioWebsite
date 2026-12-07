import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/seo";
import TestProjectCaseStudy from "@/components/TestProjectCaseStudy";

export const metadata: Metadata = {
  ...buildPageMetadata({
    title: "Aegis Relay - Project Page Prototype | Pedro Martins",
    description:
      "An isolated fictional prototype for Pedro Martins' interactive technical case-study system.",
    path: "/work/test-project/",
  }),
  robots: {
    index: false,
    follow: false,
  },
};

export default function TestProjectPage() {
  return <TestProjectCaseStudy />;
}

