"use client";

import { useEffect, useState } from "react";
import { Activity, Bell, FileText, LifeBuoy, Mail, Pill, ShieldCheck, Star } from "lucide-react";
import AppLayout from "@/components/AppLayout";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input, SearchInput } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { feedbackApi } from "@/lib/api";

interface FAQItem {
  id: string;
  category: "reports" | "metrics" | "reminders" | "medications" | "privacy";
  question: string;
  answer: string;
}

const FAQS: FAQItem[] = [
  {
    id: "faq-1",
    category: "reports",
    question: "How do I upload lab reports and medical records?",
    answer: "Go to the 'Health Records' page and click 'Upload Document'. You can drag and drop PDF reports or image files (JPG/PNG). HealthVault AI will automatically parse the document using Gemini Vision OCR and extract all test values, reference ranges, and lab dates."
  },
  {
    id: "faq-2",
    category: "metrics",
    question: "How does HealthVault AI track physiological metric trends over time?",
    answer: "Every extracted value (such as HbA1c, Fasting Blood Sugar, Total Cholesterol, TSH, Vitamin D3) is automatically saved with its measurement date. You can view 1-year progression charts on the 'Health Metrics' page to monitor your health improvements."
  },
  {
    id: "faq-3",
    category: "reminders",
    question: "How do test reminders work, and when will I be notified?",
    answer: "You can create one-time or recurring test reminders (e.g., quarterly HbA1c or annual checkups). Reminders notify you ahead of time (default is 1 day before due date) via in-app alerts and email. Reminders can only be marked completed once the scheduled test date arrives."
  },
  {
    id: "faq-4",
    category: "medications",
    question: "Can I scan my medicine strip, bottle, or prescription packet?",
    answer: "Yes! On the 'Medications' page, click 'Scan Medicine Packet'. Take or upload a photo of your medicine bottle or blister pack. Our Gemini Vision AI will automatically detect the brand name, active chemical composition (generic name), dosage, and manufacturer."
  },
  {
    id: "faq-5",
    category: "privacy",
    question: "Is my medical data secure and private?",
    answer: "Yes! All your medical documents, lab metrics, and medication records are stored in your encrypted local database. Your personal data is never sold or shared with third-party advertisers."
  },
  {
    id: "faq-6",
    category: "metrics",
    question: "Can I manually add or edit a health metric value?",
    answer: "Yes! On the 'Health Metrics' page, click 'Add Entry'. You can manually input any vital sign or lab metric value, set its measurement date, and define standard reference ranges."
  }
];

const topics = [
  { id: "reports", label: "Reports", icon: FileText },
  { id: "metrics", label: "Metrics", icon: Activity },
  { id: "reminders", label: "Reminders", icon: Bell },
  { id: "medications", label: "Medications", icon: Pill },
  { id: "privacy", label: "Privacy", icon: ShieldCheck },
] as const;

const feedbackCategories = [
  { id: "general", label: "General feedback" },
  { id: "bug", label: "Report a bug" },
  { id: "feature_request", label: "Feature request" },
  { id: "data_issue", label: "OCR / data issue" },
  { id: "question", label: "Question" },
];

export default function HelpPage() {
  const [activeTab, setActiveTab] = useState("faqs");
  const [searchQuery, setSearchQuery] = useState("");
  const [faqCategory, setFaqCategory] = useState<string>("all");
  const [expandedFaq, setExpandedFaq] = useState("faq-1");

  const [feedbackType, setFeedbackType] = useState<string>("general");
  const [rating, setRating] = useState<number>(5);
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [history, setHistory] = useState<Array<{ id: string; subject: string; feedback_type: string; rating?: number; created_at: string }>>([]);

  const loadHistory = async () => {
    try {
      const res = await feedbackApi.list();
      setHistory(res.data);
    } catch {
      // Ignored if user hasn't submitted
    }
  };

  useEffect(() => {
    if (activeTab === "feedback") {
      loadHistory();
    }
  }, [activeTab]);

  const handleSubmitFeedback = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject.trim()) {
      setErrorMsg("Please enter a subject.");
      return;
    }
    if (!message.trim()) {
      setErrorMsg("Please enter your detailed feedback message.");
      return;
    }

    setSubmitting(true);
    setErrorMsg("");
    try {
      await feedbackApi.submit({
        feedback_type: feedbackType,
        rating,
        subject: subject.trim(),
        message: message.trim(),
      });
      setSuccessMsg(true);
      setSubject("");
      setMessage("");
      loadHistory();
      setTimeout(() => setSuccessMsg(false), 5000);
    } catch (err: any) {
      setErrorMsg(err.response?.data?.detail || "Failed to submit feedback. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const filteredFaqs = FAQS.filter(faq => {
    const matchesCat = faqCategory === "all" || faq.category === faqCategory;
    const matchesSearch = faq.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          faq.answer.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCat && matchesSearch;
  });

  return (
    <AppLayout>
      <div className="mx-auto grid max-w-4xl gap-6 px-4 py-6 sm:px-6 lg:py-8">
        <header className="rounded-[var(--radius-lg)] border border-border bg-primary-soft p-5 sm:p-8">
          <div className="flex items-center gap-3">
            <LifeBuoy className="size-7 shrink-0 text-primary" aria-hidden="true" />
            <h1 className="text-2xl font-semibold tracking-tight text-foreground">Help &amp; Support</h1>
          </div>
          <p className="mt-2 text-sm text-muted-foreground">Find answers, contact support, or share feedback.</p>
          {activeTab === "faqs" && (
            <div className="mt-5 max-w-xl">
              <SearchInput
                aria-label="Search frequently asked questions"
                placeholder="Search questions and answers"
                className="h-11"
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                onClear={() => setSearchQuery("")}
              />
            </div>
          )}
        </header>

        <Tabs defaultValue="faqs" value={activeTab} onValueChange={setActiveTab}>
          <TabsList aria-label="Help and support">
            <TabsTrigger value="faqs">FAQs</TabsTrigger>
            <TabsTrigger value="contact">Contact us</TabsTrigger>
            <TabsTrigger value="feedback">Feedback</TabsTrigger>
          </TabsList>

          <TabsContent value="faqs" className="grid gap-5">
            <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by topic">
              {[{ id: "all", label: "All topics" }, ...topics].map((topic) => (
                <Button key={topic.id} size="sm" variant={faqCategory === topic.id ? "soft" : "outline"}
                  aria-pressed={faqCategory === topic.id} onClick={() => setFaqCategory(topic.id)}>
                  {topic.label}
                </Button>
              ))}
            </div>
            <Accordion type="single" collapsible value={expandedFaq} onValueChange={setExpandedFaq} className="grid gap-4">
              {topics.map(({ id, label, icon: Icon }) => {
                const questions = filteredFaqs.filter((faq) => faq.category === id);
                if (!questions.length) return null;
                return (
                  <Card key={id} className="px-5 sm:px-6">
                    <h2 className="flex items-center gap-2 border-b border-border py-4 text-base font-semibold">
                      <Icon className="size-4 text-primary" aria-hidden="true" /> {label}
                    </h2>
                    {questions.map((faq) => (
                      <AccordionItem key={faq.id} value={faq.id}>
                        <AccordionTrigger className="border-0 bg-transparent text-foreground">{faq.question}</AccordionTrigger>
                        <AccordionContent className="max-w-prose leading-relaxed text-muted-foreground">{faq.answer}</AccordionContent>
                      </AccordionItem>
                    ))}
                  </Card>
                );
              })}
            </Accordion>
            {filteredFaqs.length === 0 && (
              <Card role="status" className="p-6 text-sm">No matching questions. Try another search or select All topics.</Card>
            )}
          </TabsContent>

          <TabsContent value="contact" className="grid gap-4 sm:grid-cols-2">
            <Card className="grid content-start justify-items-start gap-2 p-5">
              <Mail aria-hidden="true" className="size-5 text-primary" />
              <h2 className="text-lg font-semibold">Support email</h2>
              <p className="text-sm text-muted-foreground">For technical assistance, account inquiries, or data questions.</p>
              <a className="text-sm font-medium text-primary underline" href="mailto:support@healthvault.ai">support@healthvault.ai</a>
            </Card>
            <Card className="grid content-start justify-items-start gap-2 p-5">
              <ShieldCheck aria-hidden="true" className="size-5 text-primary" />
              <h2 className="text-lg font-semibold">Response time</h2>
              <p className="text-sm text-muted-foreground">Our clinical support team responds within 24 hours.</p>
            </Card>
            <aside className="rounded-[var(--radius-lg)] border border-border bg-surface-2 p-5 sm:col-span-2">
              <h2 className="text-base font-semibold">Medical emergencies</h2>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                HealthVault AI is a personal health tracking and AI lab report organization platform. It does not provide emergency medical treatment. If you are experiencing a medical emergency, acute chest pain, or severe shortness of breath, please call your local emergency services (e.g. 112 / 911) immediately.
              </p>
            </aside>
          </TabsContent>

          <TabsContent value="feedback" className="grid gap-5">
            <Card className="p-5 sm:p-6">
              <h2 className="mb-5 text-lg font-semibold">Share your feedback</h2>
              <form className="grid gap-5" onSubmit={handleSubmitFeedback}>
                <fieldset className="m-0 border-0 p-0">
                  <legend className="mb-1 text-sm font-medium">Overall experience</legend>
                  <div className="flex gap-1">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <label key={star} className="cursor-pointer">
                        <input type="radio" name="rating" className="peer sr-only" aria-label={star + " out of 5"}
                          checked={rating === star} onChange={() => setRating(star)} />
                        <Star aria-hidden="true" className={`size-9 rounded p-1.5 peer-focus-visible:ring-2 peer-focus-visible:ring-ring ${star <= rating ? "fill-current text-primary" : "text-subtle-foreground"}`} />
                      </label>
                    ))}
                  </div>
                </fieldset>
                <fieldset className="m-0 border-0 p-0">
                  <legend className="mb-2 text-sm font-medium">Category</legend>
                  <div className="flex flex-wrap gap-2">
                    {feedbackCategories.map((type) => (
                      <Button key={type.id} type="button" size="sm" variant={feedbackType === type.id ? "soft" : "outline"}
                        aria-pressed={feedbackType === type.id} onClick={() => setFeedbackType(type.id)}>
                        {type.label}
                      </Button>
                    ))}
                  </div>
                </fieldset>
                <div className="grid gap-1.5">
                  <Label htmlFor="fb-subject">Subject</Label>
                  <Input id="fb-subject" value={subject} onChange={(event) => setSubject(event.target.value)} />
                </div>
                <div className="grid gap-1.5">
                  <Label htmlFor="fb-message">Message</Label>
                  <Textarea id="fb-message" rows={4} value={message} onChange={(event) => setMessage(event.target.value)} />
                </div>
                {successMsg && <p role="status" className="text-sm text-success">Thank you! Your feedback has been submitted.</p>}
                {errorMsg && <p role="alert" className="text-sm text-danger">{errorMsg}</p>}
                <Button type="submit" isLoading={submitting} className="justify-self-start">
                  {submitting ? "Submitting…" : "Submit feedback"}
                </Button>
              </form>
            </Card>
            {history.length > 0 && (
              <Card className="p-5 sm:p-6">
                <h2 className="mb-2 text-lg font-semibold">Your previous feedback</h2>
                <ul className="m-0 list-none divide-y divide-border p-0">
                  {history.map((item) => (
                    <li key={item.id} className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm">
                      <div className="min-w-0">
                        <p className="font-medium break-words">{item.subject}</p>
                        <p className="mt-1 text-muted-foreground">
                          {feedbackCategories.find((type) => type.id === item.feedback_type)?.label ?? item.feedback_type}
                          {" · "}<time dateTime={item.created_at}>{new Date(item.created_at).toLocaleDateString()}</time>
                        </p>
                      </div>
                      {item.rating != null && <span className="text-muted-foreground">{item.rating} / 5 stars</span>}
                    </li>
                  ))}
                </ul>
              </Card>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </AppLayout>
  );
}
