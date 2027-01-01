"use client";

import * as React from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { toast } from "sonner";
import {
  AlertCircle,
  BookOpen,
  CheckCircle2,
  Info,
  RotateCcw,
  Send,
  UserCheck,
} from "lucide-react";

import {
  submitProgrammeRegistrationAction,
  type PublicRegistrationState,
} from "@/app/(marketing)/contact/actions";
import {
  TurnstileWidget,
  type TurnstileWidgetHandle,
} from "@/components/security/turnstile-widget";
import { AppButton } from "@/components/ui/app-button";

export interface ProgrammeOption {
  id: string;
  slug: string;
  title: string;
  category: string;
  isSeasonal: boolean;
}

const RETURN_DELAY_SECONDS = 8;
const PHONE_REGEX = /^[+]?[\d\s()-]{7,32}$/;

const formSchema = z.object({
  programmeId: z.string().min(1, "Please select a learning programme."),
  applicantName: z
    .string()
    .trim()
    .min(2, "Full name must be at least 2 characters.")
    .max(120, "Full name is too long."),
  applicantEmail: z
    .string()
    .trim()
    .email("Enter a valid email address.")
    .max(160, "Email address is too long."),
  applicantPhone: z
    .string()
    .trim()
    .regex(PHONE_REGEX, "Enter a valid phone or WhatsApp number."),
  studentName: z
    .string()
    .trim()
    .min(2, "Student name must be at least 2 characters.")
    .max(120, "Student name is too long."),
  learningLevel: z
    .string()
    .trim()
    .max(80, "Learning level is too long.")
    .optional()
    .default(""),
  notes: z
    .string()
    .trim()
    .max(1500, "Notes must be 1500 characters or fewer.")
    .optional()
    .default(""),
});

type FormValues = z.infer<typeof formSchema>;

const inputClassName =
  "h-12 w-full rounded-xl border border-input bg-background px-4 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground/70 focus:border-brand focus:ring-2 focus:ring-brand/15 aria-invalid:border-destructive aria-invalid:ring-destructive/15";

const labelClassName = "block text-sm font-semibold text-foreground";

export function ProgrammeRegistrationForm({
  programmes,
  selectedProgrammeId,
}: {
  programmes: ProgrammeOption[];
  selectedProgrammeId?: string;
}) {
  const defaultId =
    selectedProgrammeId && programmes.some((p) => p.id === selectedProgrammeId)
      ? selectedProgrammeId
      : "";

  const {
    register,
    handleSubmit,
    setError,
    clearErrors,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    mode: "onTouched",
    reValidateMode: "onChange",
    defaultValues: {
      programmeId: defaultId,
      applicantName: "",
      applicantEmail: "",
      applicantPhone: "",
      studentName: "",
      learningLevel: "",
      notes: "",
    },
  });

  const turnstileRef = React.useRef<TurnstileWidgetHandle>(null);
  const [submitState, setSubmitState] = React.useState<PublicRegistrationState>({
    status: "idle",
  });
  const [formHidden, setFormHidden] = React.useState(false);
  const [secondsLeft, setSecondsLeft] = React.useState(0);
  const [turnstileToken, setTurnstileToken] = React.useState("");
  const [turnstileError, setTurnstileError] = React.useState<string | null>(
    null,
  );

  const restoreForm = React.useCallback(() => {
    setFormHidden(false);
    setSecondsLeft(0);
    setSubmitState({ status: "idle" });
    setTurnstileToken("");
    setTurnstileError(null);
    reset({
      programmeId: defaultId,
      applicantName: "",
      applicantEmail: "",
      applicantPhone: "",
      studentName: "",
      learningLevel: "",
      notes: "",
    });
    turnstileRef.current?.reset();
  }, [defaultId, reset]);

  React.useEffect(() => {
    if (!formHidden || secondsLeft <= 0) return;

    const timer = window.setTimeout(() => {
      if (secondsLeft === 1) {
        restoreForm();
      } else {
        setSecondsLeft((prev) => prev - 1);
      }
    }, 1000);

    return () => window.clearTimeout(timer);
  }, [formHidden, secondsLeft, restoreForm]);

  const seasonalProgrammes = programmes.filter((p) => p.isSeasonal);
  const coreProgrammes = programmes.filter((p) => !p.isSeasonal);

  if (programmes.length === 0) {
    return (
      <div className="rounded-xl border border-border bg-muted/30 p-6 text-center">
        <BookOpen className="mx-auto h-8 w-8 text-brand" aria-hidden="true" />
        <h3 className="mt-4 font-semibold text-foreground">
          No Programmes Currently Available
        </h3>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          Programme registration is currently unavailable. Please contact
          admissions for further information.
        </p>
      </div>
    );
  }

  async function onValidSubmit(values: FormValues) {
    setSubmitState({ status: "idle" });
    clearErrors();

    const activeToken = turnstileRef.current?.getResponse() || turnstileToken;
    if (!activeToken) {
      setTurnstileError("Please complete the security check before submitting.");
      toast.error("Please complete the security check before submitting.");
      return;
    }

    setTurnstileError(null);

    const res = await submitProgrammeRegistrationAction({
      ...values,
      turnstileToken: activeToken,
    });

    if (res.fieldErrors) {
      (Object.keys(res.fieldErrors) as Array<keyof FormValues>).forEach(
        (key) => {
          const msg = res.fieldErrors?.[key]?.[0];
          if (msg) setError(key, { type: "server", message: msg });
        },
      );
    }

    setSubmitState(res);
    setTurnstileToken("");
    turnstileRef.current?.reset();

    if (res.status === "success") {
      toast.success(res.message ?? "Registration submitted.");
      setFormHidden(true);
      setSecondsLeft(RETURN_DELAY_SECONDS);
    } else if (res.status === "existing_account") {
      toast.info(res.message ?? "This email already has an account.");
    } else if (res.status === "duplicate") {
      toast.info(res.message ?? "Duplicate registration detected.");
    } else if (res.status === "error") {
      toast.error(res.message ?? "Could not submit registration.");
    }
  }

  const onSubmit = handleSubmit((values) => {
    const parsed = formSchema.safeParse(values);
    if (!parsed.success) {
      const flat = parsed.error.flatten().fieldErrors;
      (Object.keys(flat) as Array<keyof FormValues>).forEach((key) => {
        const msg = flat[key]?.[0];
        if (msg) setError(key, { type: "validate", message: msg });
      });
      return;
    }
    return onValidSubmit(parsed.data);
  });

  if (formHidden && submitState.status === "success") {
    return (
      <div
        role="status"
        aria-live="polite"
        className="rounded-2xl border border-brand/30 bg-brand/5 p-6 text-center sm:p-8"
      >
        <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-brand/15 text-brand">
          <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
        </div>

        <h3 className="mt-4 text-xl font-bold text-foreground">
          Registration Submitted
        </h3>

        <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted-foreground">
          {submitState.message}
        </p>

        <p className="mt-4 text-xs font-medium text-brand">
          The registration form will reappear in {secondsLeft}s.
        </p>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={restoreForm}
            className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-xl border border-border bg-background px-4 text-xs font-semibold text-foreground transition-colors hover:bg-muted"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Register another learner</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="space-y-6" noValidate>
      {submitState.status === "existing_account" && submitState.message ? (
        <div
          role="status"
          aria-live="polite"
          className="flex items-start gap-3 rounded-xl border border-brand/30 bg-brand/10 p-4 text-sm font-medium text-foreground"
        >
          <UserCheck
            className="mt-0.5 h-5 w-5 shrink-0 text-brand"
            aria-hidden="true"
          />
          <div className="space-y-2">
            <p>{submitState.message}</p>
            <Link
              href="/login"
              className="inline-flex text-xs font-semibold text-brand underline underline-offset-4 hover:opacity-80"
            >
              Sign in to your account
            </Link>
          </div>
        </div>
      ) : null}

      {submitState.status === "duplicate" && submitState.message ? (
        <div
          role="status"
          aria-live="polite"
          className="flex items-start gap-3 rounded-xl border border-gold/40 bg-accent p-4 text-sm font-medium text-accent-foreground"
        >
          <Info className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
          <span>{submitState.message}</span>
        </div>
      ) : null}

      {submitState.status === "error" && submitState.message ? (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-xl border border-destructive/30 bg-destructive/10 p-4 text-sm font-medium text-destructive"
        >
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
          <span>{submitState.message}</span>
        </div>
      ) : null}

      <div className="space-y-2">
        <label htmlFor="reg-programme" className={labelClassName}>
          Programme or subject track <span className="text-destructive">*</span>
        </label>
        <select
          id="reg-programme"
          {...register("programmeId", {
            onChange: () => clearErrors("programmeId"),
          })}
          aria-invalid={Boolean(errors.programmeId)}
          className={inputClassName}
        >
          <option value="" disabled>
            Select a learning programme
          </option>
          {seasonalProgrammes.length > 0 ? (
            <optgroup label="Seasonal & Term Cohorts">
              {seasonalProgrammes.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.title} ({p.category})
                </option>
              ))}
            </optgroup>
          ) : null}
          {coreProgrammes.length > 0 ? (
            <optgroup label="Core Subjects & Tracks">
              {coreProgrammes.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.title} ({p.category})
                </option>
              ))}
            </optgroup>
          ) : null}
        </select>
        {errors.programmeId?.message ? (
          <p className="text-xs font-medium text-destructive">
            {errors.programmeId.message}
          </p>
        ) : null}
      </div>

      <div className="border-t border-border pt-6">
        <h3 className="text-base font-bold text-foreground">
          Applicant Information
        </h3>
      </div>

      <div className="space-y-2">
        <label htmlFor="reg-applicant-name" className={labelClassName}>
          Full name <span className="text-destructive">*</span>
        </label>
        <input
          id="reg-applicant-name"
          type="text"
          autoComplete="name"
          placeholder="Enter your full name"
          aria-invalid={Boolean(errors.applicantName)}
          {...register("applicantName", {
            onChange: () => clearErrors("applicantName"),
          })}
          className={inputClassName}
        />
        {errors.applicantName?.message ? (
          <p className="text-xs font-medium text-destructive">
            {errors.applicantName.message}
          </p>
        ) : null}
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div className="space-y-2">
          <label htmlFor="reg-email" className={labelClassName}>
            Email address <span className="text-destructive">*</span>
          </label>
          <input
            id="reg-email"
            type="email"
            autoComplete="email"
            placeholder="name@example.com"
            aria-invalid={Boolean(errors.applicantEmail)}
            {...register("applicantEmail", {
              onChange: () => clearErrors("applicantEmail"),
            })}
            className={inputClassName}
          />
          {errors.applicantEmail?.message ? (
            <p className="text-xs font-medium text-destructive">
              {errors.applicantEmail.message}
            </p>
          ) : null}
        </div>

        <div className="space-y-2">
          <label htmlFor="reg-phone" className={labelClassName}>
            Phone / WhatsApp <span className="text-destructive">*</span>
          </label>
          <input
            id="reg-phone"
            type="tel"
            autoComplete="tel"
            placeholder="+234 800 000 0000"
            aria-invalid={Boolean(errors.applicantPhone)}
            {...register("applicantPhone", {
              onChange: () => clearErrors("applicantPhone"),
            })}
            className={inputClassName}
          />
          {errors.applicantPhone?.message ? (
            <p className="text-xs font-medium text-destructive">
              {errors.applicantPhone.message}
            </p>
          ) : null}
        </div>
      </div>

      <div className="border-t border-border pt-6">
        <h3 className="text-base font-bold text-foreground">
          Learner Information
        </h3>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div className="space-y-2">
          <label htmlFor="reg-student-name" className={labelClassName}>
            Student / learner name <span className="text-destructive">*</span>
          </label>
          <input
            id="reg-student-name"
            type="text"
            placeholder="Enter learner's full name"
            aria-invalid={Boolean(errors.studentName)}
            {...register("studentName", {
              onChange: () => clearErrors("studentName"),
            })}
            className={inputClassName}
          />
          {errors.studentName?.message ? (
            <p className="text-xs font-medium text-destructive">
              {errors.studentName.message}
            </p>
          ) : null}
        </div>

        <div className="space-y-2">
          <label htmlFor="reg-level" className={labelClassName}>
            Current learning level{" "}
            <span className="font-normal text-muted-foreground">(Optional)</span>
          </label>
          <input
            id="reg-level"
            type="text"
            placeholder="e.g. Beginner, Intermediate"
            {...register("learningLevel")}
            className={inputClassName}
          />
        </div>
      </div>

      <div className="space-y-2">
        <label htmlFor="reg-notes" className={labelClassName}>
          Preferred time slot or additional notes{" "}
          <span className="font-normal text-muted-foreground">(Optional)</span>
        </label>
        <textarea
          id="reg-notes"
          rows={4}
          placeholder="Share your preferred days, times (WAT), learning goals or any questions."
          {...register("notes")}
          className="w-full resize-y rounded-xl border border-input bg-background p-4 text-sm leading-6 text-foreground outline-none transition-colors placeholder:text-muted-foreground/70 focus:border-brand focus:ring-2 focus:ring-brand/15"
        />
      </div>

      <div className="space-y-1.5">
        <TurnstileWidget
          ref={turnstileRef}
          action="contact"
          onSuccess={(token) => {
            setTurnstileToken(token);
            setTurnstileError(null);
          }}
          onExpire={() => {
            setTurnstileToken("");
            setTurnstileError("Security check expired. Please verify again.");
          }}
          onError={() => {
            setTurnstileToken("");
            setTurnstileError("Could not load security check. Please retry.");
          }}
        />
        {turnstileError ? (
          <p className="text-xs font-medium text-destructive" role="alert">
            {turnstileError}
          </p>
        ) : null}
      </div>

      <div className="border-t border-border pt-6">
        <AppButton
          type="submit"
          variant="primary"
          size="lg"
          fullWidth
          isLoading={isSubmitting}
          loadingText="Submitting registration..."
          className="min-h-12 w-full rounded-xl"
        >
          <span className="inline-flex items-center justify-center gap-2 whitespace-nowrap">
            <span>Submit Registration</span>
            <Send className="h-4 w-4 shrink-0 text-gold" aria-hidden="true" />
          </span>
        </AppButton>
      </div>
    </form>
  );
}
