import React from "react";
import { HelpCircle, ChevronRight, Check } from "lucide-react";

export default function HelpSection() {
  const steps = [
    {
      num: "01",
      title: "Copy TikTok Link",
      desc: "Open the TikTok app/website, tap Share on any video or slide, then tap Copy Link.",
    },
    {
      num: "02",
      title: "Paste URL above",
      desc: "Paste single or multiple links (one per line) in our fast downloader field.",
    },
    {
      num: "03",
      title: "Save Offline",
      desc: "Click Analyze, then select your file format (HD video, standard, or MP3 audio). Done!",
    },
  ];

  const faqs = [
    {
      q: "Where are my downloaded files saved?",
      a: "Everything is directly downloaded to your device's default Downloads folder (Files on iOS, or Downloads directory on Android, Windows, and macOS).",
    },
    {
      q: "Does this downloader require a login?",
      a: "No logins, no signups, and absolutely zero ads. It is completely unlimited and free to use.",
    },
    {
      q: "Can I download multiple links at once?",
      a: "Yes! Simply paste multiple video links into the box (one link per line) and click Analyze to batch extract and trigger them sequentially with a single click.",
    },
    {
      q: "Can I convert video files to MP3?",
      a: "Yes. Our tool extracts original audio tracks automatically and saves them in high-quality MP3 format.",
    },
  ];

  return (
    <div id="help-section" className="space-y-6 mt-1 w-full max-w-5xl mx-auto">
      {/* Visual Instruction Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {steps.map((step) => (
          <div
            key={step.num}
            className="p-5 bg-white rounded-2xl border border-slate-200/80 flex items-start gap-4 hover:border-slate-350 transition-all duration-300 group shadow-xs"
          >
            <div className="text-2xl font-black tracking-tight text-indigo-600 opacity-90 shrink-0 select-none">
              {step.num}
            </div>
            <div className="space-y-1">
              <h4 className="text-sm font-bold text-slate-900 group-hover:text-indigo-600 transition duration-205">
                {step.title}
              </h4>
              <p className="text-xs text-slate-500 leading-relaxed font-sans">
                {step.desc}
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* Accordion FAQs card */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 md:p-8 shadow-xs">
        <div className="flex items-center gap-2 mb-6">
          <HelpCircle className="w-4.5 h-4.5 text-indigo-600 shrink-0" />
          <h3 className="text-sm font-extrabold tracking-tight text-slate-900 font-sans uppercase">
            Frequently Asked Questions
          </h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {faqs.map((faq, index) => (
            <div
              key={index}
              className="p-5 bg-slate-50/60 rounded-xl border border-slate-100 hover:border-slate-200 transition"
            >
              <h4 className="text-xs font-bold text-slate-900 flex items-start gap-2 leading-relaxed">
                <ChevronRight className="w-3.5 h-3.5 text-indigo-600 mt-0.5 shrink-0" />
                {faq.q}
              </h4>
              <p className="text-xs text-slate-500 mt-2 ml-5.5 leading-relaxed font-sans">
                {faq.a}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
