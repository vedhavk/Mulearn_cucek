"use client";
import * as Accordion from "@radix-ui/react-accordion";
import { ChevronDown } from "lucide-react";
export function FaqAccordion({ items }: { items: { question: string; answer: string }[] }) {
  return <Accordion.Root type="single" collapsible className="divide-y divide-line rounded-panel border border-line bg-white px-5">
    {items.map(({ question, answer }) => <Accordion.Item key={question} value={question}>
      <Accordion.Header><Accordion.Trigger className="group flex min-h-14 w-full items-center justify-between gap-4 text-left font-semibold">
        {question}<ChevronDown aria-hidden="true" className="shrink-0 group-data-[state=open]:rotate-180" size={18} />
      </Accordion.Trigger></Accordion.Header>
      <Accordion.Content className="pb-5 text-muted">{answer}</Accordion.Content>
    </Accordion.Item>)}
  </Accordion.Root>;
}
