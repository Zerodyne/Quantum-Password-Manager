import React from "react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "../components/ui/accordion";
import { PageHeader, useTheme } from "../components/PageHeader";
import { faqs } from "../mock";
import { Toaster } from "sonner";

export default function FAQPage() {
  const { isLight, toggleTheme } = useTheme();

  return (
    <>
      <PageHeader onToggleTheme={toggleTheme} isLight={isLight} />
      <div className="dark-container">
        <div className="section" id="faq">
          <div className="text-3xl font-semibold mb-6">Frequently Asked Questions</div>
          <Accordion type="single" collapsible className="space-y-3">
            {faqs.map((faq, idx) => (
              <AccordionItem key={idx} value={`faq-${idx}`} className="styled-accordion">
                <AccordionTrigger className="text-left">{faq.q}</AccordionTrigger>
                <AccordionContent className="text-white/70">{faq.a}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </div>
      <Toaster richColors theme={isLight ? 'light' : 'dark'} />
    </>
  );
}