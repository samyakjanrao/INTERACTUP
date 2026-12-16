import React, { useEffect, useRef, useState, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { X, CheckCircle2, Loader2, AlertCircle } from 'lucide-react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { supabase, getVisitorId } from '../lib/supabase';

/**
 * Shared portal modal (`ActionModal`) for registration, inquiry, proposal and preview flows.
 *
 * WHY FORM STATE IS LOCAL & ONCLOSE USES A REF:
 * 1. Keeping form values, validation errors and confirmation state inside `ActionModalContent`
 *    prevents every keystroke from re-rendering the parent page component.
 * 2. Storing `onClose` in `onCloseRef` keeps the keyboard/focus `useEffect` strictly keyed to
 *    `[isOpen]`, so even inline `onClose={() => ...}` callbacks never steal focus back to the
 *    close button or re-mount listeners while the user is typing.
 * 3. Closing on backdrop `onMouseDown` (only when `e.target === e.currentTarget`) instead of
 *    `onClick` prevents drag-selecting text inside an input and releasing over the backdrop from
 *    accidentally closing the modal.
 */

const FOCUSABLE_SELECTOR =
  'input:not([disabled]):not([type="hidden"]), textarea:not([disabled]), select:not([disabled]), button:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const IN_PHONE_RE = /^(?:\+?91[\s-]?)?[6-9]\d{9}$/;

function buildInitialState(fields = [], initialValues = {}) {
  const next = {};
  for (const field of fields) {
    next[field.name] =
      initialValues?.[field.name] !== undefined && initialValues?.[field.name] !== null
        ? String(initialValues[field.name])
        : field.defaultValue ?? '';
  }
  return next;
}

function getButtonTextColor(hex) {
  if (!hex) return '#FFFFFF';
  const normalized = hex.toUpperCase();
  if (normalized === '#10B981' || normalized === '#F59E0B' || normalized === '#FF5A36') {
    return '#0B0F1A';
  }
  return '#FFFFFF';
}

function ActionModalForm({
  description,
  fields,
  initialValues,
  submitLabel,
  accent,
  sourceTab,
  trackType,
  title,
  subtitle,
  onSubmit,
  onDone,
  onAutoClose,
}) {
  const [values, setValues] = useState(() => buildInitialState(fields, initialValues));
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [submittedSummary, setSubmittedSummary] = useState(null);
  const submitBtnRef = useRef(null);
  const mountedRef = useRef(true);
  const autoCloseTimerRef = useRef(null);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      if (autoCloseTimerRef.current) clearTimeout(autoCloseTimerRef.current);
    };
  }, []);

  const handleFieldChange = (name, nextVal) => {
    setValues((prev) => ({ ...prev, [name]: nextVal }));
    if (submitError) setSubmitError(null);
    setErrors((prev) => {
      if (!prev[name]) return prev;
      const copy = { ...prev };
      delete copy[name];
      return copy;
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting || submittedSummary) return;

    const nextErrors = {};
    const cleaned = {};

    for (const field of fields) {
      const raw = String(values[field.name] ?? '').trim();
      cleaned[field.name] = raw;

      if (field.required && !raw) {
        nextErrors[field.name] = `${field.label} is required.`;
        continue;
      }
      if (raw && field.type === 'email' && !EMAIL_RE.test(raw)) {
        nextErrors[field.name] = 'Enter a valid email address.';
      }
      if (raw && field.type === 'tel') {
        const digitsOnly = raw.replace(/[\s()-]/g, '');
        if (!IN_PHONE_RE.test(digitsOnly)) {
          nextErrors[field.name] = 'Enter a valid 10-digit Indian mobile number.';
        }
      }
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      const firstErrName = Object.keys(nextErrors)[0];
      const errInput = document.getElementById(`action-field-${firstErrName}`);
      errInput?.focus();
      return;
    }

    setSubmitError(null);
    setSubmitting(true);

    try {
      if (!supabase) {
        const missingErr = new Error(
          'Supabase is not configured. Check VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in demo/.env.'
        );
        console.error('Supabase insert error:', missingErr);
        if (mountedRef.current) {
          setSubmitError(missingErr.message);
          setSubmitting(false);
        }
        return;
      }

      const row = {
        source_tab: sourceTab || 'general',
        track_type: trackType || title || 'Registration',
        name: cleaned.name || cleaned.contactName || cleaned.organization || '',
        email: cleaned.email || '',
        organization:
          cleaned.organization ||
          cleaned.orgOrStream ||
          cleaned.cityOrOrg ||
          cleaned.orgOrCity ||
          '',
        notes:
          cleaned.notes ||
          (cleaned.city ? `City: ${cleaned.city}` : '') ||
          description ||
          '',
        meta: {
          ...cleaned,
          subtitle: subtitle || '',
          cta: submitLabel || '',
          visitor_id: getVisitorId(),
        },
      };

      const { error } = await supabase.from('registrations').insert([row]);
      if (error) {
        console.error('Supabase insert error:', error.message, error);
        if (mountedRef.current) {
          setSubmitError(error.message || 'Could not save your registration. Please try again.');
          setSubmitting(false);
        }
        return;
      }

      await onSubmit?.(cleaned, submitBtnRef.current);

      if (!mountedRef.current) return;
      setSubmitting(false);
      const primaryPerson =
        cleaned.name || cleaned.contactName || cleaned.organization || 'Participant';
      const primaryContact = cleaned.email || cleaned.city || cleaned.orgOrCity || '';
      setSubmittedSummary({
        primaryPerson,
        primaryContact,
        values: cleaned,
      });
      autoCloseTimerRef.current = setTimeout(() => {
        if (mountedRef.current) onAutoClose?.();
      }, 1600);
    } catch (err) {
      console.error('Supabase insert error:', err);
      if (mountedRef.current) {
        setSubmitError(err?.message || 'Unexpected error while saving registration.');
        setSubmitting(false);
      }
    }
  };

  if (submittedSummary) {
    return (
      <div className="space-y-4">
        <div
          role="status"
          aria-live="polite"
          className="p-4 sm:p-5 rounded-2xl border border-[#10B981]/35 bg-[#ECFDF5] dark:bg-[#10B981]/10 flex items-start gap-3"
        >
          <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5 text-[#047857] dark:text-[#34D399]" />
          <div className="min-w-0">
            <p className="font-display text-sm sm:text-base font-bold text-[#0F172A] dark:text-[#F8FAFC]">
              Registration Confirmed
            </p>
            <p className="text-xs sm:text-sm text-[#475569] dark:text-[#CBD5E1] mt-1 leading-relaxed">
              Saved for <strong className="text-[#0F172A] dark:text-[#F8FAFC]">{submittedSummary.primaryPerson}</strong>
              {submittedSummary.primaryContact ? ` (${submittedSummary.primaryContact})` : ''}.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => {
            if (autoCloseTimerRef.current) clearTimeout(autoCloseTimerRef.current);
            onDone?.();
          }}
          className="w-full min-h-[44px] py-2.5 rounded-xl border border-[#E2E8F0] dark:border-white/[0.1] bg-[#F5F7FB] dark:bg-[#141C2E] text-xs font-semibold text-[#0F172A] dark:text-[#F8FAFC] hover:opacity-90 transition-opacity cursor-pointer"
        >
          Done
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      {description && (
        <p className="text-sm text-[#475569] dark:text-[#94A3B8] leading-relaxed">{description}</p>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        {fields.map((field) => {
          const id = `action-field-${field.name}`;
          const errorId = `${id}-err`;
          const errMsg = errors[field.name];
          const colClass = field.halfWidth ? 'sm:col-span-1' : 'sm:col-span-2';
          const baseInputClass = `w-full px-3.5 py-2.5 rounded-xl text-sm bg-[#F5F7FB] dark:bg-[#141C2E] border text-[#0F172A] dark:text-[#F8FAFC] placeholder:text-[#94A3B8] dark:placeholder:text-[#64748B] focus:outline-none focus:ring-2 transition-colors ${
            errMsg
              ? 'border-[#EF4444] focus:ring-[#EF4444]/40'
              : 'border-[#E2E8F0] dark:border-white/[0.1] focus:ring-[#3B82F6]/40'
          }`;

          return (
            <div key={field.name} className={colClass}>
              <label
                htmlFor={id}
                className="block text-xs font-medium text-[#0F172A] dark:text-[#F8FAFC] mb-1.5"
              >
                {field.label}
                {field.required && <span className="text-[#FF5A36] ml-0.5">*</span>}
              </label>

              {field.type === 'textarea' ? (
                <textarea
                  id={id}
                  rows={field.rows || 3}
                  required={Boolean(field.required)}
                  aria-invalid={Boolean(errMsg)}
                  aria-describedby={errMsg ? errorId : undefined}
                  value={values[field.name] ?? ''}
                  onChange={(e) => handleFieldChange(field.name, e.target.value)}
                  placeholder={field.placeholder || ''}
                  className={baseInputClass}
                />
              ) : (
                <input
                  id={id}
                  type={field.type || 'text'}
                  required={Boolean(field.required)}
                  aria-invalid={Boolean(errMsg)}
                  aria-describedby={errMsg ? errorId : undefined}
                  value={values[field.name] ?? ''}
                  onChange={(e) => handleFieldChange(field.name, e.target.value)}
                  placeholder={field.placeholder || ''}
                  className={`${baseInputClass} min-h-[44px]`}
                />
              )}

              {errMsg && (
                <p
                  id={errorId}
                  role="alert"
                  className="mt-1 inline-flex items-center gap-1 text-[11px] font-medium text-[#DC2626] dark:text-[#F87171]"
                >
                  <AlertCircle className="w-3 h-3 shrink-0" aria-hidden="true" />
                  <span>{errMsg}</span>
                </p>
              )}
            </div>
          );
        })}
      </div>

      {submitError && (
        <div
          role="alert"
          className="p-3.5 rounded-xl border border-[#EF4444]/40 bg-[#FEF2F2] dark:bg-[#EF4444]/10 flex items-start gap-2.5 text-xs text-[#B91C1C] dark:text-[#FCA5A5]"
        >
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
          <span className="leading-relaxed break-words">{submitError}</span>
        </div>
      )}

      <div className="pt-2 flex items-center justify-end gap-3">
        <button
          type="button"
          onClick={onDone}
          disabled={submitting}
          className="min-h-[44px] px-4 py-2 rounded-xl border border-[#E2E8F0] dark:border-white/[0.1] bg-[#F5F7FB] dark:bg-[#141C2E] text-xs font-semibold text-[#0F172A] dark:text-[#F8FAFC] hover:opacity-90 disabled:opacity-50 transition-opacity cursor-pointer"
        >
          Cancel
        </button>
        <button
          ref={submitBtnRef}
          type="submit"
          disabled={submitting}
          style={{
            backgroundColor: accent || '#3B82F6',
            color: getButtonTextColor(accent),
          }}
          className="min-h-[44px] px-5 py-2 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-2 hover:opacity-90 disabled:opacity-60 transition-opacity cursor-pointer"
        >
          {submitting && <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />}
          <span>{submitting ? 'Submitting...' : submitLabel || 'Confirm'}</span>
        </button>
      </div>
    </form>
  );
}

export default function ActionModal({
  isOpen,
  onClose,
  title,
  subtitle,
  description,
  accent = '#3B82F6',
  submitLabel = 'Confirm',
  sourceTab = 'general',
  trackType = '',
  fields = null,
  initialValues = null,
  onSubmit = null,
  children = null,
}) {
  const prefersReducedMotion = useReducedMotion();
  const dialogRef = useRef(null);
  const bodyRef = useRef(null);
  const previousFocusRef = useRef(null);
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  const requestClose = useCallback(() => {
    onCloseRef.current?.();
  }, []);

  // Strict [isOpen] dependency ensures typing or parent re-renders never rerun focus/scroll effects.
  useEffect(() => {
    if (!isOpen) return undefined;

    previousFocusRef.current = document.activeElement;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const timer = setTimeout(() => {
      // Auto-focus first editable field in body, or fall back to first focusable inside dialog.
      const firstInput = bodyRef.current?.querySelector(
        'input:not([disabled]):not([type="hidden"]), textarea:not([disabled]), select:not([disabled])'
      );
      if (firstInput) {
        firstInput.focus();
        return;
      }
      if (dialogRef.current) {
        const focusables = dialogRef.current.querySelectorAll(FOCUSABLE_SELECTOR);
        if (focusables.length > 0) {
          focusables[0].focus();
        } else {
          dialogRef.current.focus();
        }
      }
    }, 30);

    const handleKeyDown = (e) => {
      // Respect higher stacking layer: if Quick Launcher is open above this modal, let it handle Esc.
      if (e.defaultPrevented || document.querySelector('[data-quick-launcher="open"]')) {
        return;
      }

      if (e.key === 'Escape') {
        e.preventDefault();
        requestClose();
        return;
      }

      if (e.key === 'Tab' && dialogRef.current) {
        const focusables = Array.from(dialogRef.current.querySelectorAll(FOCUSABLE_SELECTOR));
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey) {
          if (
            document.activeElement === first ||
            !dialogRef.current.contains(document.activeElement)
          ) {
            e.preventDefault();
            last.focus();
          }
        } else if (
          document.activeElement === last ||
          !dialogRef.current.contains(document.activeElement)
        ) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);

    return () => {
      clearTimeout(timer);
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = prevOverflow || '';
      if (previousFocusRef.current && typeof previousFocusRef.current.focus === 'function') {
        try {
          previousFocusRef.current.focus();
        } catch {
          // Ignore focus restore if element was unmounted
        }
      }
    };
  }, [isOpen, requestClose]);

  if (typeof document === 'undefined') return null;

  return createPortal(
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="action-modal"
          data-action-modal="open"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: prefersReducedMotion ? 0.1 : 0.16 }}
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) {
              requestClose();
            }
          }}
          className="fixed inset-0 z-[90] flex items-center justify-center p-4 sm:p-6 bg-[#0F172A]/60 dark:bg-[#060911]/80 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="action-modal-title"
        >
          <motion.div
            ref={dialogRef}
            tabIndex={-1}
            initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 14, scale: 0.98 }}
            animate={{
              opacity: 1,
              y: 0,
              scale: 1,
              transition: { type: 'spring', stiffness: 360, damping: 30 },
            }}
            exit={
              prefersReducedMotion
                ? { opacity: 0, transition: { duration: 0.1 } }
                : { opacity: 0, y: 8, scale: 0.98, transition: { duration: 0.14, ease: 'easeIn' } }
            }
            onMouseDown={(e) => e.stopPropagation()}
            onClick={(e) => e.stopPropagation()}
            className="relative overflow-hidden w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-3xl bg-[#FFFFFF] dark:bg-[#0E1422] border border-[#E2E8F0] dark:border-white/[0.08] shadow-2xl p-6 md:p-8"
          >
            {/* Top Pillar Accent Bar */}
            <span
              aria-hidden="true"
              className="absolute top-0 inset-x-0 h-[3px]"
              style={{ backgroundColor: accent || '#3B82F6' }}
            />

            <div className="flex items-start justify-between gap-4 pb-5 border-b border-[#E2E8F0] dark:border-white/[0.08]">
              <div className="min-w-0">
                {subtitle && (
                  <p
                    className="font-mono-data text-xs font-semibold mb-1.5"
                    style={{ color: accent || '#3B82F6' }}
                  >
                    {subtitle}
                  </p>
                )}
                <h3
                  id="action-modal-title"
                  className="font-display text-xl sm:text-2xl font-bold leading-tight text-[#0F172A] dark:text-[#F8FAFC]"
                >
                  {title}
                </h3>
              </div>

              <button
                type="button"
                onClick={requestClose}
                aria-label="Close dialog"
                className="min-w-[44px] min-h-[44px] rounded-xl flex items-center justify-center border border-[#E2E8F0] dark:border-white/[0.08] bg-[#F5F7FB] dark:bg-[#141C2E] text-[#0F172A] dark:text-[#F8FAFC] hover:opacity-85 transition-opacity shrink-0 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div ref={bodyRef} className="pt-6 action-modal-body">
              {Array.isArray(fields) && fields.length > 0 ? (
                <ActionModalForm
                  description={description}
                  fields={fields}
                  initialValues={initialValues}
                  submitLabel={submitLabel}
                  accent={accent}
                  sourceTab={sourceTab}
                  trackType={trackType}
                  title={title}
                  subtitle={subtitle}
                  onSubmit={onSubmit}
                  onDone={requestClose}
                  onAutoClose={requestClose}
                />
              ) : (
                children
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
}
