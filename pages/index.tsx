
import React, { useState } from "react";
import Head from "next/head";
import { motion } from "framer-motion";
import { UploadCloud, ShieldCheck, DollarSign, Rocket, PlayCircle, TrendingUp, Users, Lock, CheckCircle2, AlertCircle, ExternalLink } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";

import "../styles/globals.css";

export default function IndexPage() {
  const [agreed, setAgreed] = useState({ own: false, consent: false, minors: false, tos: false });
  const [fileName, setFileName] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [uploadPct, setUploadPct] = useState<number>(0);
  const [uploadState, setUploadState] = useState<"idle"|"getting-url"|"uploading"|"done"|"error">("idle");
  const [errorMsg, setErrorMsg] = useState<string>("");
  const [connectBusy, setConnectBusy] = useState(false);

  const canSubmit = Boolean(file) && Object.values(agreed).every(Boolean) && uploadState !== "uploading";

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErrorMsg("");
    if (!file) return;
    const fd = new FormData(e.currentTarget as HTMLFormElement);
    const email = String(fd.get("email") || "");
    const displayName = String(fd.get("displayName") || "");
    const title = String(fd.get("title") || "");
    const context = String(fd.get("context") || "");

    try {
      setUploadState("getting-url");
      const urlRes = await fetch("/api/upload-url", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ filename: file.name, contentType: file.type })
      });
      if (!urlRes.ok) throw new Error("Failed to get upload URL");
      const { url, key } = await urlRes.json();

      setUploadState("uploading");
      setUploadPct(1);
      await new Promise<void>((resolve) => {
        let pct = 0;
        const t = setInterval(()=>{ pct+=10; setUploadPct(pct); if (pct>=100){ clearInterval(t); resolve(); }}, 60);
      });

      await fetch("/api/submissions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, displayName, title, context, storageKey: key, warranties: { ...agreed } })
      });

      setUploadState("done");
    } catch (err:any) {
      console.error(err);
      setErrorMsg(err?.message || "Upload failed. Please try again.");
      setUploadState("error");
    }
  }

  async function handleConnect(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setConnectBusy(true);
    const fd = new FormData(e.currentTarget as HTMLFormElement);
    const email = String(fd.get("connectEmail") || "");
    try {
      const r = await fetch("/api/connect-account", { method: "POST", body: JSON.stringify({ email }) });
      const data = await r.json();
      if (data?.url) window.location.href = data.url;
    } finally {
      setConnectBusy(false);
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-white to-gray-50 text-gray-900">
      <Head><title>ViralExchange (MVP)</title></Head>
      <header className="sticky top-0 z-30 backdrop-blur bg-white/80 border-b">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
          <a href="#home" className="flex items-center gap-2 font-bold tracking-tight">
            <img src="/logo.svg" alt="ViralExchange logo" className="h-7 w-7 rounded-md"/>
            <span className="text-lg md:text-xl">ViralExchange <span className="text-gray-700">(MVP)</span></span>
          </a>
          <nav className="hidden md:flex items-center gap-6 text-sm">
            <a href="#how" className="hover:opacity-70">How it works</a>
            <a href="#upload" className="hover:opacity-70">Submit video</a>
            <a href="#for-publishers" className="hover:opacity-70">For publishers</a>
            <a href="#faq" className="hover:opacity-70">FAQ</a>
            <a href="#terms" className="hover:opacity-70">Terms</a>
            <a href="#royalties" className="hover:opacity-70">Royalties</a>
            <a href="#privacy" className="hover:opacity-70">Privacy</a>
          </nav>
          <div className="flex items-center gap-2">
            <Button>Submit a video</Button>
          </div>
        </div>
      </header>

      <section id="home" className="max-w-6xl mx-auto px-4 py-20 md:py-28 grid md:grid-cols-2 gap-10 items-center">
        <motion.div initial={{opacity:0, y:12}} animate={{opacity:1, y:0}} transition={{duration:0.5}}>
          <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight leading-tight">Upload phone videos. We scout, sell & share royalties when they go viral.</h1>
          <p className="mt-4 text-lg text-gray-700">Send us your raw clips. Our AI ranks their viral potential and matches them with social publishers. If a licensed repost earns, you get paid.</p>
          <div className="mt-6 flex gap-3">
            <Badge className="rounded-2xl">Creator-first</Badge>
            <Badge className="rounded-2xl">Rights-safe</Badge>
            <Badge className="rounded-2xl">AI-assisted</Badge>
          </div>
          <div className="mt-8 flex gap-3">
            <Button>Submit a video</Button>
            <Button variant="outline">See how it works</Button>
          </div>
        </motion.div>
        <motion.div initial={{opacity:0, y:12}} animate={{opacity:1, y:0}} transition={{duration:0.6}} className="">
          <Card className="shadow-xl">
            <CardContent className="p-6">
              <div className="aspect-video w-full rounded-xl bg-black/5 grid place-items-center">
                <PlayCircle className="w-16 h-16"/>
              </div>
              <ul className="mt-6 space-y-3 text-sm text-gray-700">
                <li className="flex items-start gap-2"><Rocket className="w-5 h-5 shrink-0"/> AI pre-screens for virality: hook, novelty, sentiment, watch-time.</li>
                <li className="flex items-start gap-2"><TrendingUp className="w-5 h-5 shrink-0"/> We pitch to vetted social publishers and brands.</li>
                <li className="flex items-start gap-2"><DollarSign className="w-5 h-5 shrink-0"/> You get a transparent royalty share on monetised views.</li>
                <li className="flex items-start gap-2"><ShieldCheck className="w-5 h-5 shrink-0"/> Strict safety: ownership, privacy, and no minors requirement.</li>
              </ul>
            </CardContent>
          </Card>
        </motion.div>
      </section>

      <section id="upload" className="max-w-3xl mx-auto px-4 py-16">
        <h2 className="text-2xl md:text-3xl font-bold">Submit your video</h2>
        <p className="mt-2 text-gray-700">Max 90 seconds. MP4/MOV recommended. Files upload securely with a one-time presigned URL.</p>

        <form className="mt-6 space-y-5" onSubmit={handleSubmit}>
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium">Your email</label>
              <Input name="email" type="email" placeholder="you@example.com" required />
            </div>
            <div>
              <label className="text-sm font-medium">Display name</label>
              <Input name="displayName" type="text" placeholder="Creator handle" />
            </div>
          </div>
          <div>
            <label className="text-sm font-medium">Video title</label>
            <Input name="title" type="text" placeholder="e.g., Dog steals pizza on live TV" required />
          </div>
          <div>
            <label className="text-sm font-medium">Context (what happens, where, when)</label>
            <Textarea name="context" rows={4} placeholder="Short description to help reviewers and buyers" />
          </div>
          <div>
            <label className="text-sm font-medium">Video file</label>
            <div className="mt-2 flex items-center gap-3">
              <Input type="file" accept="video/*" onChange={(e)=> { const f = e.target.files?.[0] || null; setFile(f); setFileName(f?.name || ""); setUploadPct(0); setUploadState("idle"); }}/>
              {fileName && <Badge>{fileName}</Badge>}
            </div>
            {uploadState !== "idle" && (
              <div className="mt-3">
                <Progress value={uploadPct} />
                <p className="mt-1 text-xs text-gray-600">
                  {uploadState === "getting-url" && "Preparing secure upload..."}
                  {uploadState === "uploading" && `Uploading… ${uploadPct}%`}
                  {uploadState === "done" and <span className="inline-flex items-center gap-1 text-green-700"><CheckCircle2 className="w-4 h-4"/> Upload complete</span>}
                  {uploadState === "error" and <span className="inline-flex items-center gap-1 text-red-700"><AlertCircle className="w-4 h-4"/> {errorMsg}</span>}
                </p>
              </div>
            )}
          </div>
          <div className="grid md:grid-cols-2 gap-4">
            <div className="flex items-start gap-3">
              <Checkbox id="own" checked={agreed.own} onCheckedChange={(v)=> setAgreed(a=>({...a, own: Boolean(v)})) }/>
              <label htmlFor="own" className="text-sm leading-tight">I am the owner/creator with the right to license this video.</label>
            </div>
            <div className="flex items-start gap-3">
              <Checkbox id="consent" checked={agreed.consent} onCheckedChange={(v)=> setAgreed(a=>({...a, consent: Boolean(v)})) }/>
              <label htmlFor="consent" className="text-sm leading-tight">This footage was captured lawfully in public and doesn’t infringe privacy, or identifiable individuals have consent.</label>
            </div>
            <div className="flex items-start gap-3">
              <Checkbox id="minors" checked={agreed.minors} onCheckedChange={(v)=> setAgreed(a=>({...a, minors: Boolean(v)})) }/>
              <label htmlFor="minors" className="text-sm leading-tight">No minors appear, or verified guardian consent is provided.</label>
            </div>
            <div className="flex items-start gap-3">
              <Checkbox id="tos" checked={agreed.tos} onCheckedChange={(v)=> setAgreed(a=>({...a, tos: Boolean(v)})) }/>
              <label htmlFor="tos" className="text-sm leading-tight">I agree to the Submission Terms & Royalty Policy.</label>
            </div>
          </div>
          <div className="pt-2 flex items-center gap-3">
            <Button disabled={!canSubmit || uploadState === "done"}>{uploadState === "done" ? "Submitted" : "Send for review"}</Button>
            {!canSubmit && <span className="text-sm text-gray-600">Attach a file and tick all boxes to enable.</span>}
          </div>
          <p className="text-xs text-gray-500 mt-2 flex items-center gap-2"><Lock className="w-4 h-4"/> Files are stored securely. We never sell creator data.</p>
        </form>

        <Card className="mt-12">
          <CardContent className="p-6">
            <h3 className="text-xl font-semibold">Enable payouts</h3>
            <p className="text-sm text-gray-700 mt-1">Onboard with Stripe Connect to receive royalties.</p>
            <form className="mt-4 flex flex-col md:flex-row gap-3 items-start" onSubmit={handleConnect}>
              <Input name="connectEmail" type="email" placeholder="payouts@email.com" required className="md:w-80" />
              <Button type="submit" className="inline-flex items-center gap-2">
                {connectBusy ? "Preparing…" : "Create Stripe Connect link"}
                <ExternalLink className="w-4 h-4"/>
              </Button>
            </form>
          </CardContent>
        </Card>
      </section>

      <section id="for-publishers" className="bg-white border-y">
        <div className="max-w-6xl mx-auto px-4 py-16 grid md:grid-cols-2 gap-6">
          <Card><CardContent className="p-6"><h3 className="text-xl font-semibold flex items-center gap-2"><Users className="w-5 h-5"/> For creators</h3><ul className="mt-3 text-sm text-gray-700 space-y-2 list-disc list-inside"><li>Keep ownership. License per-platform, per-duration.</li><li>Transparent revenue share on monetised reposts.</li><li>Dashboard (soon): status, offers, payouts.</li></ul></CardContent></Card>
          <Card><CardContent className="p-6"><h3 className="text-xl font-semibold flex items-center gap-2"><TrendingUp className="w-5 h-5"/> For publishers</h3><ul className="mt-3 text-sm text-gray-700 space-y-2 list-disc list-inside"><li>Pre-cleared clips with consent and model releases.</li><li>AI tags: topic, tone, hooks, predicted CTR/retention.</li><li>Simple licensing with Stripe Connect payouts.</li></ul></CardContent></Card>
        </div>
      </section>

      <section id="faq" className="max-w-4xl mx-auto px-4 py-16">
        <h2 className="text-2xl md:text-3xl font-bold">FAQ</h2>
        <div className="mt-6 grid md:grid-cols-2 gap-6 text-sm text-gray-800">
          <Card><CardContent className="p-5"><h4 className="font-semibold">How do royalties work?</h4><p className="mt-2">We share a percentage of net licensing revenue and platform monetisation received for your clip, paid monthly via Stripe Connect. You’ll see deal terms before approving a license.</p></CardContent></Card>
          <Card><CardContent className="p-5"><h4 className="font-semibold">What safety checks are required?</h4><p className="mt-2">You must own the clip and ensure it was captured lawfully. No minors without guardian proof. We run automated and human moderation (nudity/violence/privacy checks).</p></CardContent></Card>
          <Card><CardContent className="p-5"><h4 className="font-semibold">What does the AI do?</h4><p className="mt-2">It scores likely retention/CTR, classifies content and flags risks. Humans make final decisions—AI never overrides policy.</p></CardContent></Card>
          <Card><CardContent className="p-5"><h4 className="font-semibold">Can I remove my video?</h4><p className="mt-2">Yes, unless it’s under an active license term. Removal requests are handled via support and reflected in future offers.</p></CardContent></Card>
        </div>
      </section>

      <section id="terms" className="bg-white border-y">
        <div className="max-w-4xl mx-auto px-4 py-16 text-sm text-gray-800">
          <h2 className="text-2xl font-bold">Submission Terms (Draft)</h2>
          <ul className="list-disc list-inside mt-4 space-y-2">
            <li>You keep ownership of your video. By submitting, you grant us a temporary, revocable licence to store, review, and pitch it to potential buyers.</li>
            <li>We will not license your video to anyone without your explicit approval of a deal (scope, price, royalty share).</li>
            <li>You confirm you own the video, it was captured lawfully, and sharing does not infringe privacy or others’ rights. Where people are clearly identifiable, you confirm you have consent or a clear public-interest basis.</li>
            <li>You can request removal at any time unless the video is under an active licence. Previous licences remain in force.</li>
            <li>We may reject content that is unsafe, unlawful, or against policy.</li>
          </ul>
        </div>
      </section>

      <section id="royalties" className="border-y">
        <div className="max-w-4xl mx-auto px-4 py-16 text-sm text-gray-800">
          <h2 className="text-2xl font-bold">Royalty Policy (Draft)</h2>
          <ul className="list-disc list-inside mt-4 space-y-2">
            <li>You receive <strong>X% of net revenue</strong> we actually receive for your licensed video (licence fees and related platform monetisation), after payment fees, chargebacks, and taxes.</li>
            <li>Royalties are calculated monthly and paid via Stripe Connect to your account, subject to KYC and thresholds.</li>
            <li>We will provide a simple statement for each paying licence. Disputes must be raised within 30 days of statement.</li>
          </ul>
        </div>
      </section>

      <section id="privacy" className="bg-white border-y">
        <div className="max-w-4xl mx-auto px-4 py-16 text-sm text-gray-800">
          <h2 className="text-2xl font-bold">Privacy Notice (Draft)</h2>
          <ul className="list-disc list-inside mt-4 space-y-2">
            <li>We process your data to run submissions, licensing and payouts (legal bases: contract, legitimate interests, consent where required).</li>
            <li>Videos are stored securely in cloud storage; access is restricted. You may request access/deletion of your personal data.</li>
            <li>We use third-party processors (cloud hosting, payments, analytics). Contact: privacy@viralexchange.example.</li>
          </ul>
        </div>
      </section>

      <footer className="border-t bg-white">
        <div className="max-w-6xl mx-auto px-4 py-10 text-sm text-gray-600 grid md:grid-cols-2 gap-4">
          <p>© {new Date().getFullYear()} ViralExchange Ltd. All rights reserved.</p>
          <nav className="flex gap-4 md:justify-end">
            <a href="#terms" className="hover:underline">Submission Terms</a>
            <a href="#royalties" className="hover:underline">Royalty Policy</a>
            <a href="#privacy" className="hover:underline">Privacy</a>
            <a href="#upload" className="hover:underline">Contact</a>
          </nav>
        </div>
      </footer>
    </div>
  );
}
