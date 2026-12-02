import { useEffect, useRef, useState } from 'react';
import {
  ArrowUp,
  ArrowUpRight,
  CheckCircle2,
  AlertCircle,
  Copy,
  Check,
  Send,
  Mail,
  Phone,
} from 'lucide-react';
import { BRAND, PROJECT_TYPES } from '../data/portfolioData';
import { SocialBrandIcon } from './SocialIcons';

interface ContactSectionProps {
  prefilledTopic: string | null;
  onBackToTop: () => void;
}

interface FormValues {
  name: string;
  email: string;
  projectType: string;
  message: string;
}

interface FormErrors {
  name?: string;
  email?: string;
  projectType?: string;
  message?: string;
}

export default function ContactSection({
  prefilledTopic,
  onBackToTop,
}: ContactSectionProps) {
  const [values, setValues] = useState<FormValues>({
    name: '',
    email: '',
    projectType: PROJECT_TYPES[0],
    message: '',
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [statusMessage, setStatusMessage] = useState('');
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [avatarError, setAvatarError] = useState(false);
  const [honeypot, setHoneypot] = useState('');

  const submittingRef = useRef(false);
  const formStartedAtRef = useRef<number>(Date.now());

  useEffect(() => {
    if (!prefilledTopic) return;
    setValues((prev) => ({
      ...prev,
      projectType:
        PROJECT_TYPES.find((t) =>
          t.toLowerCase().includes(prefilledTopic.toLowerCase().split(' ')[0])
        ) ?? prev.projectType,
      message:
        prev.message.trim().length === 0
          ? `Hi Hammad, I'd like to discuss a project related to ${prefilledTopic}.`
          : prev.message,
    }));
  }, [prefilledTopic]);

  const validate = (data: FormValues): FormErrors => {
    const next: FormErrors = {};
    const trimmedName = data.name.trim();
    const trimmedEmail = data.email.trim();
    const trimmedMessage = data.message.trim();

    if (trimmedName.length < 2 || trimmedName.length > 100) {
      next.name = 'Please enter your name (2 to 100 characters).';
    }
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    if (trimmedEmail.length > 254 || !emailPattern.test(trimmedEmail)) {
      next.email = 'Please provide a valid email address.';
    }
    if (!data.projectType.trim()) {
      next.projectType = 'Please select a project type.';
    }
    if (trimmedMessage.length < 15 || trimmedMessage.length > 3000) {
      next.message = 'Please share a brief overview of your project (15 to 3000 characters).';
    }
    return next;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submittingRef.current) return;

    const validationErrors = validate(values);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) {
      setStatus('error');
      setStatusMessage('Please review the highlighted fields before sending.');
      return;
    }

    submittingRef.current = true;
    setStatus('submitting');
    setStatusMessage('');

    const endpoint = BRAND.contact.formEndpoint.trim() || '/api/contact';

    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          name: values.name.trim(),
          email: values.email.trim(),
          projectType: values.projectType.trim(),
          message: values.message.trim(),
          website: honeypot,
          formStartedAt: formStartedAtRef.current,
        }),
      });

      const contentType = res.headers.get('content-type') || '';
      const isJson = contentType.toLowerCase().includes('application/json');
      const data = isJson
        ? ((await res.json().catch(() => null)) as { ok?: boolean; message?: string; error?: string } | null)
        : null;

      const accepted = res.ok && (endpoint === '/api/contact' ? data?.ok === true : isJson ? data?.ok !== false : false);

      if (!accepted) {
        setStatus('error');
        setStatusMessage(
          data?.error ||
            'Unable to send your message through the form server right now. Please try again shortly or email Hammaddeveloper2000@gmail.com directly.'
        );
        return;
      }

      setStatus('success');
      setStatusMessage(
        data?.message ||
          `Thank you, ${values.name.trim()}. Your message has been sent and Hammad will respond shortly.`
      );
      setValues({
        name: '',
        email: '',
        projectType: PROJECT_TYPES[0],
        message: '',
      });
      setHoneypot('');
      formStartedAtRef.current = Date.now();
    } catch {
      setStatus('error');
      setStatusMessage(
        'Could not reach the email delivery service. Please check your connection or email Hammaddeveloper2000@gmail.com directly.'
      );
    } finally {
      submittingRef.current = false;
    }
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(BRAND.contact.email);
      setCopiedEmail(true);
      window.setTimeout(() => setCopiedEmail(false), 2200);
    } catch {
      setCopiedEmail(false);
    }
  };

  return (
    <footer
      id="contact"
      className="relative bg-[#080808] border-t border-white/[0.08] pt-16 sm:pt-28 lg:pt-40 pb-12 px-5 sm:px-10 lg:px-16 overflow-hidden"
    >
      {/* Dramatic Orange Accent Studio Lighting */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[55vh]"
        style={{
          background:
            'radial-gradient(ellipse 68% 72% at 50% 100%, rgba(255, 90, 31, 0.22) 0%, rgba(255, 90, 31, 0.05) 45%, rgba(8, 8, 8, 0) 78%)',
        }}
      />

      <div className="relative z-10 mx-auto max-w-[1260px]">
        {/* Dramatic Closing Headline */}
        <div className="border-b border-white/[0.08] pb-12 sm:pb-14 lg:pb-20">
          <p className="font-mono text-xs tracking-[0.22em] uppercase text-[#FF8A45] mb-6">
            08 — Contact
          </p>

          <h2 className="font-display font-extrabold tracking-[-0.04em] leading-[0.94] text-[#F5F5F5] text-[clamp(2.1rem,6.5vw,5.6rem)]">
            HAVE A PROJECT
            <br />
            IN MIND?
            <br />
            <span className="text-ember-gradient">LET&apos;S BUILD</span>
            <br />
            <span className="text-ember-gradient">SOMETHING GREAT.</span>
          </h2>

          <p className="mt-8 max-w-xl text-base sm:text-lg leading-relaxed text-[#B3B3B3]">
            Have an idea, a project, or an interesting challenge? Let&apos;s turn it into something
            meaningful.
          </p>
        </div>

        {/* Contact Grid: Validated Form + Editable Direct Details */}
        <div className="mt-14 lg:mt-20 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16">
          {/* Interactive Contact Form */}
          <form
            onSubmit={handleSubmit}
            noValidate
            className="lg:col-span-7 space-y-6"
            aria-label="Project inquiry form"
          >
            {/* Hidden honeypot field for anti-spam protection */}
            <div className="sr-only" aria-hidden="true">
              <label htmlFor="contact-website">Website</label>
              <input
                id="contact-website"
                name="website"
                type="text"
                tabIndex={-1}
                autoComplete="off"
                value={honeypot}
                onChange={(e) => setHoneypot(e.target.value)}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div>
                <label
                  htmlFor="contact-name"
                  className="block font-mono text-[11px] tracking-[0.18em] uppercase text-[#A3A3A3] mb-2.5"
                >
                  Name *
                </label>
                <input
                  id="contact-name"
                  type="text"
                  autoComplete="name"
                  value={values.name}
                  onChange={(e) => {
                    setValues((prev) => ({ ...prev, name: e.target.value }));
                    if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }));
                  }}
                  placeholder="Your full name"
                  aria-invalid={Boolean(errors.name)}
                  className={`w-full border bg-[#111111] px-4 py-3.5 text-sm text-[#F5F5F5] placeholder:text-[#666666] transition-colors focus:border-[#FF5A1F] focus:outline-none ${
                    errors.name ? 'border-red-500/80' : 'border-white/[0.12]'
                  }`}
                />
                {errors.name && (
                  <p className="mt-2 flex items-center gap-1.5 text-xs text-red-400">
                    <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                    <span>{errors.name}</span>
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="contact-email"
                  className="block font-mono text-[11px] tracking-[0.18em] uppercase text-[#A3A3A3] mb-2.5"
                >
                  Email *
                </label>
                <input
                  id="contact-email"
                  type="email"
                  autoComplete="email"
                  value={values.email}
                  onChange={(e) => {
                    setValues((prev) => ({ ...prev, email: e.target.value }));
                    if (errors.email) setErrors((prev) => ({ ...prev, email: undefined }));
                  }}
                  placeholder="you@domain.com"
                  aria-invalid={Boolean(errors.email)}
                  className={`w-full border bg-[#111111] px-4 py-3.5 text-sm text-[#F5F5F5] placeholder:text-[#666666] transition-colors focus:border-[#FF5A1F] focus:outline-none ${
                    errors.email ? 'border-red-500/80' : 'border-white/[0.12]'
                  }`}
                />
                {errors.email && (
                  <p className="mt-2 flex items-center gap-1.5 text-xs text-red-400">
                    <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                    <span>{errors.email}</span>
                  </p>
                )}
              </div>
            </div>

            <div>
              <label
                htmlFor="contact-type"
                className="block font-mono text-[11px] tracking-[0.18em] uppercase text-[#A3A3A3] mb-2.5"
              >
                Project Type *
              </label>
              <select
                id="contact-type"
                value={values.projectType}
                onChange={(e) => setValues((prev) => ({ ...prev, projectType: e.target.value }))}
                className="w-full border border-white/[0.12] bg-[#111111] px-4 py-3.5 text-sm text-[#F5F5F5] transition-colors focus:border-[#FF5A1F] focus:outline-none"
              >
                {PROJECT_TYPES.map((type) => (
                  <option key={type} value={type} className="bg-[#111111] text-[#F5F5F5]">
                    {type}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="contact-message"
                className="block font-mono text-[11px] tracking-[0.18em] uppercase text-[#A3A3A3] mb-2.5"
              >
                Message *
              </label>
              <textarea
                id="contact-message"
                rows={5}
                value={values.message}
                onChange={(e) => {
                  setValues((prev) => ({ ...prev, message: e.target.value }));
                  if (errors.message) setErrors((prev) => ({ ...prev, message: undefined }));
                }}
                placeholder="Tell me about your goals, timeline, and what you want to build..."
                aria-invalid={Boolean(errors.message)}
                className={`w-full border bg-[#111111] px-4 py-3.5 text-sm leading-relaxed text-[#F5F5F5] placeholder:text-[#666666] transition-colors focus:border-[#FF5A1F] focus:outline-none resize-y ${
                  errors.message ? 'border-red-500/80' : 'border-white/[0.12]'
                }`}
              />
              {errors.message && (
                <p className="mt-2 flex items-center gap-1.5 text-xs text-red-400">
                  <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                  <span>{errors.message}</span>
                </p>
              )}
            </div>

            {status === 'success' && (
              <div
                role="status"
                className="flex items-start gap-3 border border-[#FF5A1F]/40 bg-[#14110F] p-4 text-sm text-[#F5F5F5]"
              >
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#FF5A1F]" />
                <span>{statusMessage}</span>
              </div>
            )}

            {status === 'error' && statusMessage && (
              <div
                role="alert"
                className="flex items-start gap-3 border border-red-500/40 bg-red-950/20 p-4 text-sm text-red-200"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-400" />
                <span>{statusMessage}</span>
              </div>
            )}

            <div className="pt-2 flex flex-wrap items-center justify-between gap-4">
              <button
                type="submit"
                disabled={status === 'submitting'}
                data-cursor="SEND"
                className="inline-flex items-center gap-3 bg-[#FF5A1F] px-8 py-4 text-xs font-semibold tracking-[0.22em] uppercase text-[#080808] transition-colors hover:bg-[#FF8A45] disabled:opacity-60 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>{status === 'submitting' ? 'Sending...' : 'Send Message'}</span>
                <Send className="h-3.5 w-3.5" />
              </button>

              <span className="text-xs text-[#737373]">
                Sent directly to Hammad · Typically responds within 24 hours
              </span>
            </div>
          </form>

          {/* Profile & Direct Contact Directory */}
          <div className="lg:col-span-5 flex flex-col justify-between gap-10 border-t lg:border-t-0 lg:border-l border-white/[0.08] pt-10 lg:pt-0 lg:pl-12">
            <div className="space-y-9">
              {/* Premium Circular Profile Card */}
              <div className="flex items-center gap-5 border-b border-white/[0.08] pb-7">
                <div className="relative shrink-0 rounded-full border border-[#FF5A1F]/55 p-1.5 bg-[#111111]">
                  <div className="h-20 w-20 sm:h-24 sm:w-24 overflow-hidden rounded-full bg-[#191919]">
                    {!avatarError ? (
                      <img
                        src={BRAND.aboutPortrait}
                        alt={BRAND.aboutPortraitAlt}
                        loading="lazy"
                        referrerPolicy="no-referrer"
                        onError={() => setAvatarError(true)}
                        className="h-full w-full object-cover object-top"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center font-display text-2xl font-extrabold text-[#FF5A1F]">
                        {BRAND.monogram}
                      </div>
                    )}
                  </div>
                </div>

                <div className="min-w-0">
                  <p className="font-mono text-[11px] tracking-[0.2em] uppercase text-[#FF8A45]">
                    Direct Profile
                  </p>
                  <h3 className="mt-1 font-display text-2xl font-extrabold tracking-tight text-[#F5F5F5]">
                    {BRAND.name}
                  </h3>
                  <p className="mt-1 text-xs text-[#929292]">
                    {BRAND.role} · {BRAND.location}
                  </p>
                </div>
              </div>

              {/* Direct Email & Phone */}
              <div className="space-y-6">
                <div>
                  <p className="font-mono text-[11px] tracking-[0.2em] uppercase text-[#929292]">
                    Email
                  </p>
                  <div className="mt-2.5 flex flex-wrap items-center gap-3">
                    <a
                      href={BRAND.contact.emailHref}
                      className="inline-flex items-center gap-2.5 font-display text-lg sm:text-xl font-bold tracking-tight text-[#F5F5F5] hover:text-[#FF8A45] transition-colors break-all"
                    >
                      <Mail className="h-4 w-4 shrink-0 text-[#FF5A1F]" />
                      <span>{BRAND.contact.email}</span>
                    </a>
                    <button
                      type="button"
                      onClick={handleCopyEmail}
                      aria-label="Copy email address"
                      className="inline-flex items-center gap-1.5 border border-white/[0.14] px-3 py-1.5 font-mono text-[11px] uppercase tracking-[0.14em] text-[#C8C8C8] hover:border-[#FF5A1F] hover:text-[#FF5A1F] transition-colors cursor-pointer"
                    >
                      {copiedEmail ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-[#FF5A1F]" />
                          <span>Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" />
                          <span>Copy</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>

                <div>
                  <p className="font-mono text-[11px] tracking-[0.2em] uppercase text-[#929292]">
                    Phone
                  </p>
                  <div className="mt-2.5">
                    <a
                      href={BRAND.contact.phoneHref}
                      className="inline-flex items-center gap-2.5 font-display text-lg sm:text-xl font-bold tabular-nums tracking-tight text-[#F5F5F5] hover:text-[#FF8A45] transition-colors"
                    >
                      <Phone className="h-4 w-4 shrink-0 text-[#FF5A1F]" />
                      <span>{BRAND.contact.phone}</span>
                    </a>
                  </div>
                </div>
              </div>

              {/* Social Profiles */}
              <div>
                <p className="font-mono text-[11px] tracking-[0.2em] uppercase text-[#929292] mb-4">
                  Social Profiles
                </p>
                <div className="divide-y divide-white/[0.08] border-y border-white/[0.08]">
                  {BRAND.contact.socials.map((social) => (
                    <a
                      key={social.id}
                      href={social.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group flex items-center justify-between gap-4 py-3.5 text-sm transition-colors hover:text-[#FF5A1F]"
                    >
                      <span className="inline-flex items-center gap-3 font-medium text-[#F5F5F5] group-hover:text-[#FF8A45]">
                        <span className="flex h-8 w-8 items-center justify-center border border-white/[0.12] text-[#C8C8C8] group-hover:border-[#FF5A1F] group-hover:text-[#FF5A1F] transition-colors">
                          <SocialBrandIcon platform={social.id} className="h-3.5 w-3.5" />
                        </span>
                        <span>{social.label}</span>
                      </span>
                      <span className="inline-flex items-center gap-2 font-mono text-xs text-[#8A8A8A] group-hover:text-[#F5F5F5] truncate">
                        <span className="hidden sm:inline truncate">{social.handle}</span>
                        <ArrowUpRight className="h-3.5 w-3.5 shrink-0" />
                      </span>
                    </a>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/[0.08] pt-6 text-xs text-[#929292]">
              <div>
                <p className="text-[#F5F5F5] font-medium">{BRAND.availability}</p>
                <p className="mt-1">{BRAND.location} · Remote Worldwide</p>
              </div>

              <button
                type="button"
                onClick={onBackToTop}
                data-cursor="TOP"
                aria-label="Back to top"
                className="group inline-flex items-center gap-2.5 border border-white/[0.14] px-4 py-3 font-mono text-[11px] tracking-[0.18em] uppercase text-[#F5F5F5] hover:border-[#FF5A1F] hover:text-[#FF5A1F] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>Back to Top</span>
                <ArrowUp className="h-3.5 w-3.5 transition-transform duration-200 group-hover:-translate-y-0.5" />
              </button>
            </div>
          </div>
        </div>

        {/* Footer Bar with Clickable Social & Direct Contact Links */}
        <div className="mt-20 border-t border-white/[0.08] pt-7 flex flex-col md:flex-row items-start md:items-center justify-between gap-5 text-xs text-[#737373]">
          <p>
            © {new Date().getFullYear()} {BRAND.name} — {BRAND.role}. All rights reserved.
          </p>

          <div className="flex flex-wrap items-center gap-4">
            {BRAND.contact.socials.map((social) => (
              <a
                key={social.id}
                href={social.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${BRAND.name} on ${social.label}`}
                title={social.label}
                className="inline-flex items-center gap-1.5 text-[#929292] hover:text-[#FF5A1F] transition-colors"
              >
                <SocialBrandIcon platform={social.id} className="h-3.5 w-3.5" />
                <span className="font-mono text-[11px] uppercase tracking-[0.12em]">
                  {social.label}
                </span>
              </a>
            ))}
            <span className="text-white/[0.16]" aria-hidden="true">
              ·
            </span>
            <a
              href={BRAND.contact.emailHref}
              className="font-mono text-[11px] text-[#929292] hover:text-[#FF5A1F] transition-colors"
            >
              {BRAND.contact.email}
            </a>
            <span className="text-white/[0.16]" aria-hidden="true">
              ·
            </span>
            <a
              href={BRAND.contact.phoneHref}
              className="font-mono text-[11px] tabular-nums text-[#929292] hover:text-[#FF5A1F] transition-colors"
            >
              {BRAND.contact.phone}
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
