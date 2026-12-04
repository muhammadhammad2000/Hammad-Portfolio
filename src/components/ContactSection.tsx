import { memo, useEffect, useRef, useState } from 'react';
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
  Loader2,
  ChevronDown,
} from 'lucide-react';
import {
  BRAND,
  CONTACT_METHODS,
  PROJECT_BUDGETS,
  PROJECT_TIMELINES,
  PROJECT_TYPES,
} from '../data/portfolioData';
import { SocialBrandIcon } from './SocialIcons';

interface ContactSectionProps {
  prefilledTopic: string | null;
  onBackToTop: () => void;
}

interface FormValues {
  name: string;
  email: string;
  phone: string;
  company: string;
  websiteUrl: string;
  projectType: string;
  budget: string;
  timeline: string;
  preferredContactMethod: string;
  referenceUrl: string;
  message: string;
}

interface FormErrors {
  name?: string;
  email?: string;
  phone?: string;
  websiteUrl?: string;
  projectType?: string;
  budget?: string;
  timeline?: string;
  referenceUrl?: string;
  message?: string;
}

const INITIAL_VALUES: FormValues = {
  name: '',
  email: '',
  phone: '',
  company: '',
  websiteUrl: '',
  projectType: '',
  budget: '',
  timeline: '',
  preferredContactMethod: '',
  referenceUrl: '',
  message: '',
};

function mapTopicToProjectType(topic: string): string {
  const lower = topic.toLowerCase();
  if (lower.includes('elementor')) return 'Elementor Website';
  if (lower.includes('wordpress')) return 'WordPress Website';
  if (lower.includes('commerce') || lower.includes('woocommerce')) return 'E-commerce / WooCommerce';
  if (lower.includes('landing')) return 'Landing Page';
  if (lower.includes('optimization') || lower.includes('speed')) return 'Website Speed Optimization';
  if (lower.includes('front-end') || lower.includes('frontend') || lower.includes('react') || lower.includes('ui') || lower.includes('interactive')) {
    return 'React / Frontend Development';
  }
  if (lower.includes('redesign')) return 'Website Redesign';
  if (lower.includes('bug') || lower.includes('maintenance')) return 'Bug Fixing / Website Maintenance';
  if (lower.includes('web') || lower.includes('corporate')) return 'Custom Website Development';
  return '';
}

function normalizeOptionalUrl(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  return /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
}

function sanitizeSingleLine(raw: string): string {
  return raw.replace(/[\r\n\t]+/g, ' ').trim();
}

function isValidOptionalUrl(raw: string): boolean {
  const candidate = normalizeOptionalUrl(raw);
  if (!candidate) return true;
  try {
    const parsed = new URL(candidate);
    return (
      (parsed.protocol === 'http:' || parsed.protocol === 'https:') &&
      parsed.hostname.includes('.') &&
      !parsed.hostname.startsWith('.') &&
      !parsed.hostname.endsWith('.')
    );
  } catch {
    return false;
  }
}

function ContactSectionComponent({
  prefilledTopic,
  onBackToTop,
}: ContactSectionProps) {
  const [values, setValues] = useState<FormValues>(INITIAL_VALUES);
  const [errors, setErrors] = useState<FormErrors>({});
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [statusMessage, setStatusMessage] = useState('');
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [avatarError, setAvatarError] = useState(false);
  const [botcheck, setBotcheck] = useState(false);

  const submittingRef = useRef(false);

  useEffect(() => {
    if (!prefilledTopic) return;
    const mappedType = mapTopicToProjectType(prefilledTopic);
    setValues((prev) => ({
      ...prev,
      projectType: mappedType || prev.projectType,
      message:
        prev.message.trim().length === 0
          ? `Hi Hammad, I'd like to discuss a project related to ${prefilledTopic}.`
          : prev.message,
    }));
    if (mappedType) {
      setErrors((prev) => ({ ...prev, projectType: undefined }));
    }
  }, [prefilledTopic]);

  const validate = (data: FormValues): FormErrors => {
    const next: FormErrors = {};
    const trimmedName = data.name.trim();
    const trimmedEmail = data.email.trim();
    const trimmedPhone = data.phone.trim();
    const trimmedMessage = data.message.trim();

    if (trimmedName.length < 2 || trimmedName.length > 100) {
      next.name = 'Please enter your full name (2 to 100 characters).';
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    if (trimmedEmail.length > 254 || !emailPattern.test(trimmedEmail)) {
      next.email = 'Please provide a valid email address.';
    }

    if (trimmedPhone && (trimmedPhone.length < 7 || trimmedPhone.length > 30 || !/^[+\d\s().-]+$/.test(trimmedPhone))) {
      next.phone = 'Please enter a valid phone or WhatsApp number.';
    }

    if (!isValidOptionalUrl(data.websiteUrl)) {
      next.websiteUrl = 'Please enter a valid website URL (e.g. https://example.com).';
    }

    if (!data.projectType.trim()) {
      next.projectType = 'Please select a project type.';
    }

    if (!data.budget.trim()) {
      next.budget = 'Please select an estimated project budget.';
    }

    if (!data.timeline.trim()) {
      next.timeline = 'Please select an expected project timeline.';
    }

    if (!isValidOptionalUrl(data.referenceUrl)) {
      next.referenceUrl = 'Please enter a valid reference or inspiration URL.';
    }

    if (trimmedMessage.length < 15 || trimmedMessage.length > 4000) {
      next.message = 'Please share your project details (at least 15 characters).';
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
      setStatusMessage('Please review the highlighted fields before submitting your inquiry.');
      return;
    }

    // Honeypot check — block automated spam bots cleanly
    if (botcheck) {
      setStatus('error');
      setStatusMessage('Submission blocked by spam verification. Please refresh and try again.');
      return;
    }

    const accessKey = BRAND.contact.web3formsAccessKey.trim();
    if (!accessKey) {
      setStatus('error');
      setStatusMessage(
        'Contact form submission is currently unavailable. Please email Hammaddeveloper2000@gmail.com directly.'
      );
      return;
    }

    submittingRef.current = true;
    setStatus('submitting');
    setStatusMessage('');

    const trimmedName = sanitizeSingleLine(values.name);
    const trimmedEmail = sanitizeSingleLine(values.email);
    const trimmedPhone = sanitizeSingleLine(values.phone);
    const trimmedCompany = sanitizeSingleLine(values.company);
    const normalizedWebsiteUrl = normalizeOptionalUrl(sanitizeSingleLine(values.websiteUrl));
    const trimmedProjectType = sanitizeSingleLine(values.projectType);
    const trimmedBudget = sanitizeSingleLine(values.budget);
    const trimmedTimeline = sanitizeSingleLine(values.timeline);
    const trimmedPreferredContact = sanitizeSingleLine(values.preferredContactMethod);
    const normalizedReferenceUrl = normalizeOptionalUrl(sanitizeSingleLine(values.referenceUrl));
    const trimmedMessage = values.message.trim();

    const clientInformation = [
      `Full Name: ${trimmedName}`,
      `Phone / WhatsApp: ${trimmedPhone || 'Not provided'}`,
      `Company / Business Name: ${trimmedCompany || 'Not provided'}`,
    ].join('\n');

    const projectInformation = [
      `Project Type: ${trimmedProjectType}`,
      `Website URL: ${normalizedWebsiteUrl || 'Not provided'}`,
    ].join('\n');

    const budgetAndTimeline = [
      `Estimated Project Budget: ${trimmedBudget}`,
      `Expected Project Timeline: ${trimmedTimeline}`,
    ].join('\n');

    const contactPreferences = `Preferred Contact Method: ${trimmedPreferredContact || 'Not specified'}`;

    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 15000);

    try {
      const response = await fetch(BRAND.contact.web3formsEndpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        signal: controller.signal,
        body: JSON.stringify({
          access_key: accessKey,
          from_name: 'Hammad Portfolio',
          subject: `New Project Inquiry | Hammad Portfolio — ${trimmedProjectType}`,
          email: trimmedEmail,
          replyto: trimmedEmail,
          botcheck: false,
          'Client Information': clientInformation,
          'Project Information': projectInformation,
          'Budget & Timeline': budgetAndTimeline,
          'Contact Preferences': contactPreferences,
          'Project Description': trimmedMessage,
          'Reference Website': normalizedReferenceUrl || 'Not provided',
        }),
      });

      const data = (await response.json().catch(() => null)) as {
        success?: boolean;
        message?: string;
      } | null;

      if (!response.ok || data?.success !== true) {
        setStatus('error');
        setStatusMessage(
          data?.message ||
            'Unable to submit your project inquiry right now. Please try again shortly or email Hammaddeveloper2000@gmail.com directly.'
        );
        return;
      }

      setStatus('success');
      setStatusMessage(
        `Thank you, ${trimmedName}. Your project inquiry has been received and Hammad will get back to you shortly.`
      );
      setValues(INITIAL_VALUES);
      setErrors({});
      setBotcheck(false);
    } catch (err) {
      const isTimeout = err instanceof DOMException && err.name === 'AbortError';
      setStatus('error');
      setStatusMessage(
        isTimeout
          ? 'The request timed out. Please check your internet connection and try again, or email Hammaddeveloper2000@gmail.com directly.'
          : 'Could not connect to the submission service. Please check your connection or email Hammaddeveloper2000@gmail.com directly.'
      );
    } finally {
      window.clearTimeout(timeoutId);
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

  const inputBaseClass =
    'w-full min-h-[48px] border bg-[#111111] px-4 py-3 text-sm text-[#F5F5F5] placeholder:text-[#666666] transition-colors focus:border-[#FF5A1F] focus:outline-none';

  const selectBaseClass =
    'w-full min-h-[48px] appearance-none border bg-[#111111] pl-4 pr-10 py-3 text-sm transition-colors focus:border-[#FF5A1F] focus:outline-none cursor-pointer';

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
            Have an idea, a project, or an interesting challenge? Share a few details below so I can
            understand your goals and reply with a clear plan.
          </p>
        </div>

        {/* Contact Grid: Freelance Project Inquiry Form + Direct Profile Details */}
        <div className="mt-14 lg:mt-20 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16">
          {/* Freelance Project Inquiry Form (Web3Forms) */}
          <form
            onSubmit={handleSubmit}
            noValidate
            className="lg:col-span-7 space-y-6"
            aria-label="Freelance project inquiry form"
          >
            {/* Official Web3Forms Honeypot Anti-Spam Field */}
            <input
              type="checkbox"
              name="botcheck"
              checked={botcheck}
              onChange={(e) => setBotcheck(e.target.checked)}
              tabIndex={-1}
              aria-hidden="true"
              className="hidden"
            />

            {/* Row 1: Full Name & Email Address */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 sm:gap-6">
              <div>
                <label
                  htmlFor="contact-name"
                  className="block font-mono text-[11px] tracking-[0.18em] uppercase text-[#A3A3A3] mb-2.5"
                >
                  Full Name <span className="text-[#FF5A1F]">*</span>
                </label>
                <input
                  id="contact-name"
                  name="name"
                  type="text"
                  required
                  autoComplete="name"
                  value={values.name}
                  onChange={(e) => {
                    setValues((prev) => ({ ...prev, name: e.target.value }));
                    if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }));
                  }}
                  placeholder="Your full name"
                  aria-invalid={Boolean(errors.name)}
                  className={`${inputBaseClass} ${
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
                  Email Address <span className="text-[#FF5A1F]">*</span>
                </label>
                <input
                  id="contact-email"
                  name="email"
                  type="email"
                  required
                  autoComplete="email"
                  value={values.email}
                  onChange={(e) => {
                    setValues((prev) => ({ ...prev, email: e.target.value }));
                    if (errors.email) setErrors((prev) => ({ ...prev, email: undefined }));
                  }}
                  placeholder="you@domain.com"
                  aria-invalid={Boolean(errors.email)}
                  className={`${inputBaseClass} ${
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

            {/* Row 2: Phone / WhatsApp & Company / Business Name */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 sm:gap-6">
              <div>
                <label
                  htmlFor="contact-phone"
                  className="block font-mono text-[11px] tracking-[0.18em] uppercase text-[#A3A3A3] mb-2.5"
                >
                  Phone / WhatsApp <span className="text-[#666666]">(Optional)</span>
                </label>
                <input
                  id="contact-phone"
                  name="phone"
                  type="tel"
                  autoComplete="tel"
                  value={values.phone}
                  onChange={(e) => {
                    setValues((prev) => ({ ...prev, phone: e.target.value }));
                    if (errors.phone) setErrors((prev) => ({ ...prev, phone: undefined }));
                  }}
                  placeholder="+1 234 567 8900"
                  aria-invalid={Boolean(errors.phone)}
                  className={`${inputBaseClass} ${
                    errors.phone ? 'border-red-500/80' : 'border-white/[0.12]'
                  }`}
                />
                {errors.phone && (
                  <p className="mt-2 flex items-center gap-1.5 text-xs text-red-400">
                    <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                    <span>{errors.phone}</span>
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="contact-company"
                  className="block font-mono text-[11px] tracking-[0.18em] uppercase text-[#A3A3A3] mb-2.5"
                >
                  Company / Business <span className="text-[#666666]">(Optional)</span>
                </label>
                <input
                  id="contact-company"
                  name="company"
                  type="text"
                  autoComplete="organization"
                  maxLength={120}
                  value={values.company}
                  onChange={(e) => setValues((prev) => ({ ...prev, company: e.target.value }))}
                  placeholder="Your company or brand"
                  className={`${inputBaseClass} border-white/[0.12]`}
                />
              </div>
            </div>

            {/* Row 3: Project Type & Estimated Project Budget */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 sm:gap-6">
              <div>
                <label
                  htmlFor="contact-type"
                  className="block font-mono text-[11px] tracking-[0.18em] uppercase text-[#A3A3A3] mb-2.5"
                >
                  Project Type <span className="text-[#FF5A1F]">*</span>
                </label>
                <div className="relative">
                  <select
                    id="contact-type"
                    name="projectType"
                    required
                    value={values.projectType}
                    onChange={(e) => {
                      setValues((prev) => ({ ...prev, projectType: e.target.value }));
                      if (errors.projectType) setErrors((prev) => ({ ...prev, projectType: undefined }));
                    }}
                    aria-invalid={Boolean(errors.projectType)}
                    className={`${selectBaseClass} ${
                      values.projectType ? 'text-[#F5F5F5]' : 'text-[#777777]'
                    } ${errors.projectType ? 'border-red-500/80' : 'border-white/[0.12]'}`}
                  >
                    <option value="" className="bg-[#111111] text-[#8A8A8A]">
                      Select project type
                    </option>
                    {PROJECT_TYPES.map((type) => (
                      <option key={type} value={type} className="bg-[#111111] text-[#F5F5F5]">
                        {type}
                      </option>
                    ))}
                  </select>
                  <ChevronDown
                    aria-hidden="true"
                    className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8A8A8A]"
                  />
                </div>
                {errors.projectType && (
                  <p className="mt-2 flex items-center gap-1.5 text-xs text-red-400">
                    <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                    <span>{errors.projectType}</span>
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="contact-budget"
                  className="block font-mono text-[11px] tracking-[0.18em] uppercase text-[#A3A3A3] mb-2.5"
                >
                  Estimated Budget <span className="text-[#FF5A1F]">*</span>
                </label>
                <div className="relative">
                  <select
                    id="contact-budget"
                    name="budget"
                    required
                    value={values.budget}
                    onChange={(e) => {
                      setValues((prev) => ({ ...prev, budget: e.target.value }));
                      if (errors.budget) setErrors((prev) => ({ ...prev, budget: undefined }));
                    }}
                    aria-invalid={Boolean(errors.budget)}
                    className={`${selectBaseClass} ${
                      values.budget ? 'text-[#F5F5F5]' : 'text-[#777777]'
                    } ${errors.budget ? 'border-red-500/80' : 'border-white/[0.12]'}`}
                  >
                    <option value="" className="bg-[#111111] text-[#8A8A8A]">
                      Select budget range
                    </option>
                    {PROJECT_BUDGETS.map((budget) => (
                      <option key={budget} value={budget} className="bg-[#111111] text-[#F5F5F5]">
                        {budget}
                      </option>
                    ))}
                  </select>
                  <ChevronDown
                    aria-hidden="true"
                    className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8A8A8A]"
                  />
                </div>
                {errors.budget && (
                  <p className="mt-2 flex items-center gap-1.5 text-xs text-red-400">
                    <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                    <span>{errors.budget}</span>
                  </p>
                )}
              </div>
            </div>

            {/* Row 4: Expected Project Timeline & Preferred Contact Method */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 sm:gap-6">
              <div>
                <label
                  htmlFor="contact-timeline"
                  className="block font-mono text-[11px] tracking-[0.18em] uppercase text-[#A3A3A3] mb-2.5"
                >
                  Expected Timeline <span className="text-[#FF5A1F]">*</span>
                </label>
                <div className="relative">
                  <select
                    id="contact-timeline"
                    name="timeline"
                    required
                    value={values.timeline}
                    onChange={(e) => {
                      setValues((prev) => ({ ...prev, timeline: e.target.value }));
                      if (errors.timeline) setErrors((prev) => ({ ...prev, timeline: undefined }));
                    }}
                    aria-invalid={Boolean(errors.timeline)}
                    className={`${selectBaseClass} ${
                      values.timeline ? 'text-[#F5F5F5]' : 'text-[#777777]'
                    } ${errors.timeline ? 'border-red-500/80' : 'border-white/[0.12]'}`}
                  >
                    <option value="" className="bg-[#111111] text-[#8A8A8A]">
                      Select expected timeline
                    </option>
                    {PROJECT_TIMELINES.map((timeline) => (
                      <option key={timeline} value={timeline} className="bg-[#111111] text-[#F5F5F5]">
                        {timeline}
                      </option>
                    ))}
                  </select>
                  <ChevronDown
                    aria-hidden="true"
                    className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8A8A8A]"
                  />
                </div>
                {errors.timeline && (
                  <p className="mt-2 flex items-center gap-1.5 text-xs text-red-400">
                    <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                    <span>{errors.timeline}</span>
                  </p>
                )}
              </div>

              <div>
                <span
                  id="contact-method-label"
                  className="block font-mono text-[11px] tracking-[0.18em] uppercase text-[#A3A3A3] mb-2.5"
                >
                  Preferred Contact <span className="text-[#666666]">(Optional)</span>
                </span>
                <div
                  role="group"
                  aria-labelledby="contact-method-label"
                  className="grid grid-cols-3 gap-2"
                >
                  {CONTACT_METHODS.map((method) => {
                    const selected = values.preferredContactMethod === method;
                    return (
                      <button
                        key={method}
                        type="button"
                        aria-pressed={selected}
                        onClick={() =>
                          setValues((prev) => ({
                            ...prev,
                            preferredContactMethod: prev.preferredContactMethod === method ? '' : method,
                          }))
                        }
                        className={`min-h-[48px] border px-2 py-2.5 text-xs font-medium tracking-[0.06em] transition-colors cursor-pointer ${
                          selected
                            ? 'border-[#FF5A1F] bg-[#FF5A1F] text-[#080808] font-semibold'
                            : 'border-white/[0.12] bg-[#111111] text-[#C8C8C8] hover:border-white/30 hover:text-[#F5F5F5]'
                        }`}
                      >
                        {method}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Row 5: Website URL & Reference / Inspiration URL */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 sm:gap-6">
              <div>
                <label
                  htmlFor="contact-website-url"
                  className="block font-mono text-[11px] tracking-[0.18em] uppercase text-[#A3A3A3] mb-2.5"
                >
                  Website URL <span className="text-[#666666]">(Optional)</span>
                </label>
                <input
                  id="contact-website-url"
                  name="websiteUrl"
                  type="url"
                  inputMode="url"
                  value={values.websiteUrl}
                  onChange={(e) => {
                    setValues((prev) => ({ ...prev, websiteUrl: e.target.value }));
                    if (errors.websiteUrl) setErrors((prev) => ({ ...prev, websiteUrl: undefined }));
                  }}
                  placeholder="https://yourwebsite.com"
                  aria-invalid={Boolean(errors.websiteUrl)}
                  className={`${inputBaseClass} ${
                    errors.websiteUrl ? 'border-red-500/80' : 'border-white/[0.12]'
                  }`}
                />
                {errors.websiteUrl && (
                  <p className="mt-2 flex items-center gap-1.5 text-xs text-red-400">
                    <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                    <span>{errors.websiteUrl}</span>
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="contact-reference-url"
                  className="block font-mono text-[11px] tracking-[0.18em] uppercase text-[#A3A3A3] mb-2.5"
                >
                  Reference / Inspiration URL <span className="text-[#666666]">(Optional)</span>
                </label>
                <input
                  id="contact-reference-url"
                  name="referenceUrl"
                  type="url"
                  inputMode="url"
                  value={values.referenceUrl}
                  onChange={(e) => {
                    setValues((prev) => ({ ...prev, referenceUrl: e.target.value }));
                    if (errors.referenceUrl) setErrors((prev) => ({ ...prev, referenceUrl: undefined }));
                  }}
                  placeholder="https://inspiration-site.com"
                  aria-invalid={Boolean(errors.referenceUrl)}
                  className={`${inputBaseClass} ${
                    errors.referenceUrl ? 'border-red-500/80' : 'border-white/[0.12]'
                  }`}
                />
                {errors.referenceUrl && (
                  <p className="mt-2 flex items-center gap-1.5 text-xs text-red-400">
                    <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                    <span>{errors.referenceUrl}</span>
                  </p>
                )}
              </div>
            </div>

            {/* Row 6: Project Details */}
            <div>
              <label
                htmlFor="contact-message"
                className="block font-mono text-[11px] tracking-[0.18em] uppercase text-[#A3A3A3] mb-2.5"
              >
                Project Details <span className="text-[#FF5A1F]">*</span>
              </label>
              <textarea
                id="contact-message"
                name="message"
                rows={5}
                required
                value={values.message}
                onChange={(e) => {
                  setValues((prev) => ({ ...prev, message: e.target.value }));
                  if (errors.message) setErrors((prev) => ({ ...prev, message: undefined }));
                }}
                placeholder="Describe your website goals, key features, pages needed, or any technical requirements..."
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
                aria-live="polite"
                className="flex items-start gap-3 border border-[#FF5A1F]/40 bg-[#14110F] p-4 text-sm text-[#F5F5F5]"
              >
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#FF5A1F]" />
                <span>{statusMessage}</span>
              </div>
            )}

            {status === 'error' && statusMessage && (
              <div
                role="alert"
                aria-live="assertive"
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
                className="inline-flex min-h-[48px] items-center gap-3 bg-[#FF5A1F] px-8 py-4 text-xs font-semibold tracking-[0.22em] uppercase text-[#080808] transition-colors hover:bg-[#FF8A45] disabled:opacity-60 disabled:cursor-not-allowed whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>{status === 'submitting' ? 'Sending Inquiry...' : 'Send Project Inquiry'}</span>
                {status === 'submitting' ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Send className="h-3.5 w-3.5" />
                )}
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
                        width={876}
                        height={1200}
                        loading="lazy"
                        decoding="async"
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

const ContactSection = memo(ContactSectionComponent);
export default ContactSection;
