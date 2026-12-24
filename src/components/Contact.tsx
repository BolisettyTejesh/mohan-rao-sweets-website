import { type FormEvent, useState } from 'react';
import { Check, Copy, MessageSquare, Phone } from 'lucide-react';
import { BUSINESS } from '../config/business';
import { useLanguage } from '../i18n/LanguageContext';
import { GoldDivider } from './BrandEmblem';

export function Contact() {
  const { t } = useLanguage();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [message, setMessage] = useState('');
  const [preparedBody, setPreparedBody] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const lines = [
      t.contact.smsGreeting,
      name.trim() ? `${t.contact.smsNamePrefix} ${name.trim()}` : null,
      phone.trim() ? `${t.contact.smsPhonePrefix} ${phone.trim()}` : null,
      message.trim() ? `${t.contact.smsEnquiryPrefix} ${message.trim()}` : null,
    ].filter(Boolean);

    const body = lines.join('\n');
    setPreparedBody(body);
    setCopied(false);

    // Hand off honestly to the visitor's native SMS composer — no fake backend submission.
    const smsUrl = `sms:${BUSINESS.primaryPhone.raw}?body=${encodeURIComponent(body)}`;
    window.location.href = smsUrl;
  };

  const handleCopy = async () => {
    if (!preparedBody) return;
    try {
      await navigator.clipboard.writeText(preparedBody);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section id="contact" className="bg-surface py-20 sm:py-24 lg:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
        <div className="grid items-start gap-12 lg:grid-cols-12 lg:gap-16">
          {/* Left: Direct Call Options */}
          <div className="lg:col-span-5">
            <p className="text-xs font-semibold tracking-[0.22em] text-gold-dark uppercase">
              {t.contact.eyebrow}
            </p>
            <h2 className="mt-3 font-serif text-3xl leading-[1.18] font-semibold text-burgundy sm:text-4xl lg:text-[2.75rem]">
              {t.contact.heading}
            </h2>

            <GoldDivider align="left" className="my-6" />

            <p className="max-w-md text-base leading-relaxed text-cocoa-muted">
              {t.contact.supportingText}
            </p>

            {/* Clickable Phone Cards */}
            <div className="mt-8 space-y-3.5">
              <a
                href={BUSINESS.primaryPhone.telHref}
                className="group flex items-center justify-between gap-3 rounded-2xl border border-gold/30 bg-cream-light p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-burgundy/40 hover:bg-cream hover:shadow-sm"
              >
                <div className="flex min-w-0 items-center gap-4">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-burgundy text-gold-soft">
                    <Phone className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[11px] font-semibold tracking-[0.14em] text-gold-dark uppercase">
                      {t.contact.primaryPhoneLabel}
                    </p>
                    <p className="mt-0.5 font-serif text-xl font-semibold text-burgundy">
                      {BUSINESS.primaryPhone.display}
                    </p>
                  </div>
                </div>
                <span className="shrink-0 text-xs font-medium text-cocoa-muted transition-colors group-hover:text-burgundy">
                  {t.contact.tapToCall}
                </span>
              </a>

              <a
                href={BUSINESS.secondaryPhone.telHref}
                className="group flex items-center justify-between gap-3 rounded-2xl border border-gold/30 bg-cream-light p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-burgundy/40 hover:bg-cream hover:shadow-sm"
              >
                <div className="flex min-w-0 items-center gap-4">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-surface text-burgundy ring-1 ring-gold/40">
                    <Phone className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[11px] font-semibold tracking-[0.14em] text-gold-dark uppercase">
                      {t.contact.secondaryPhoneLabel}
                    </p>
                    <p className="mt-0.5 font-serif text-xl font-semibold text-burgundy">
                      {BUSINESS.secondaryPhone.display}
                    </p>
                  </div>
                </div>
                <span className="shrink-0 text-xs font-medium text-cocoa-muted transition-colors group-hover:text-burgundy">
                  {t.contact.tapToCall}
                </span>
              </a>
            </div>

            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <a
                href={BUSINESS.primaryPhone.telHref}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-burgundy px-6 py-3.5 text-sm font-medium text-surface shadow-[0_12px_26px_-14px_rgba(100,30,40,0.65)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-burgundy-dark"
              >
                <Phone className="h-4 w-4 shrink-0 text-gold-soft" aria-hidden="true" />
                <span>{t.contact.callNowCta}</span>
              </a>

              <a
                href={BUSINESS.secondaryPhone.telHref}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-full border border-burgundy/25 bg-surface px-6 py-3.5 text-sm font-medium text-burgundy transition-all duration-200 hover:-translate-y-0.5 hover:border-gold hover:bg-cream-light"
              >
                <Phone className="h-4 w-4 shrink-0 text-gold-dark" aria-hidden="true" />
                <span>{t.contact.contactShopCta}</span>
              </a>
            </div>
          </div>

          {/* Right: Honest Phone/SMS-Based Enquiry Form (No Fake Submission) */}
          <div className="rounded-[2rem] border border-gold/25 bg-cream p-7 shadow-[var(--shadow-card)] sm:p-10 lg:col-span-7">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3 className="font-serif text-2xl font-semibold text-burgundy">
                  {t.contact.formTitle}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-cocoa-muted">
                  {t.contact.formSubtitle}
                </p>
              </div>
              <div className="hidden h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-surface text-burgundy shadow-sm sm:flex">
                <MessageSquare className="h-5 w-5" aria-hidden="true" />
              </div>
            </div>

            <form onSubmit={handleSubmit} className="mt-7 space-y-5">
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="enquiry-name"
                    className="mb-1.5 block text-xs font-semibold tracking-[0.12em] text-cocoa uppercase"
                  >
                    {t.contact.nameLabel}
                  </label>
                  <input
                    id="enquiry-name"
                    name="name"
                    type="text"
                    required
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    placeholder={t.contact.namePlaceholder}
                    className="w-full rounded-xl border border-gold/35 bg-surface px-4 py-3 text-sm text-cocoa placeholder:text-cocoa-light/80 transition-colors focus:border-burgundy focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="enquiry-phone"
                    className="mb-1.5 block text-xs font-semibold tracking-[0.12em] text-cocoa uppercase"
                  >
                    {t.contact.phoneLabel}
                  </label>
                  <input
                    id="enquiry-phone"
                    name="phone"
                    type="tel"
                    required
                    value={phone}
                    onChange={(event) => setPhone(event.target.value)}
                    placeholder={t.contact.phonePlaceholder}
                    className="w-full rounded-xl border border-gold/35 bg-surface px-4 py-3 text-sm text-cocoa placeholder:text-cocoa-light/80 transition-colors focus:border-burgundy focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="enquiry-message"
                  className="mb-1.5 block text-xs font-semibold tracking-[0.12em] text-cocoa uppercase"
                >
                  {t.contact.messageLabel}
                </label>
                <textarea
                  id="enquiry-message"
                  name="message"
                  rows={4}
                  required
                  value={message}
                  onChange={(event) => setMessage(event.target.value)}
                  placeholder={t.contact.messagePlaceholder}
                  className="w-full resize-none rounded-xl border border-gold/35 bg-surface px-4 py-3 text-sm leading-relaxed text-cocoa placeholder:text-cocoa-light/80 transition-colors focus:border-burgundy focus:outline-none"
                />
              </div>

              <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                <button
                  type="submit"
                  className="inline-flex w-full shrink-0 cursor-pointer items-center justify-center gap-2 rounded-full bg-burgundy px-7 py-3.5 text-sm font-medium text-surface shadow-[0_12px_26px_-14px_rgba(100,30,40,0.65)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-burgundy-dark sm:w-auto"
                >
                  <MessageSquare className="h-4 w-4 shrink-0 text-gold-soft" aria-hidden="true" />
                  <span>{t.contact.submitCta}</span>
                </button>
                <span className="text-xs leading-relaxed text-cocoa-muted">
                  {t.contact.honestNote}
                </span>
              </div>
            </form>

            {preparedBody && (
              <div
                className="mt-6 rounded-2xl border border-gold/40 bg-surface p-5"
                role="status"
                aria-live="polite"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-xs font-semibold tracking-[0.12em] text-burgundy uppercase">
                    {t.contact.readyTitle}
                  </p>
                  <button
                    type="button"
                    onClick={handleCopy}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-gold/40 px-3 py-1 text-xs font-medium text-burgundy transition-colors hover:bg-cream"
                  >
                    {copied ? (
                      <>
                        <Check className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{t.contact.copiedText}</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{t.contact.copyText}</span>
                      </>
                    )}
                  </button>
                </div>
                <pre className="mt-3 whitespace-pre-wrap rounded-xl bg-cream-light p-3 font-sans text-xs leading-relaxed text-cocoa">
                  {preparedBody}
                </pre>
                <p className="mt-3 text-xs text-cocoa-muted">
                  {t.contact.desktopHint}{' '}
                  <a
                    href={BUSINESS.primaryPhone.telHref}
                    className="font-medium text-burgundy underline decoration-gold/60 underline-offset-4"
                  >
                    {BUSINESS.primaryPhone.display}
                  </a>
                  .
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
