import { useEffect, useRef, useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import {
  ShieldCheck,
  Building2,
  FileText,
  Upload,
  CheckCircle2,
  Clock3,
  AlertCircle,
  LockKeyhole,
  BadgeCheck,
  MapPin,
  CalendarDays,
  Trash2,
} from "lucide-react";
import gsap from "gsap";

const gold = "#D6AE55";
const lightGold = "#F2D58A";
const muted = "#999999";

type DocumentKey =
  | "businessRegistration"
  | "kraCertificate"
  | "representativeId"
  | "proofOfAddress";

type VerificationStatus =
  | "Not Submitted"
  | "Under Review"
  | "Approved"
  | "Changes Required";

interface DocumentDefinition {
  key: DocumentKey;
  title: string;
  description: string;
  required: boolean;
  accepted: string;
}

interface UploadedDocument {
  file: File;
  uploadedAt: string;
}

const documentDefinitions: DocumentDefinition[] = [
  {
    key: "businessRegistration",
    title: "Business Registration Certificate",
    description:
      "Upload the official certificate showing that your dealership is registered.",
    required: true,
    accepted: "PDF, JPG, PNG or WEBP",
  },
  {
    key: "kraCertificate",
    title: "KRA PIN Certificate",
    description:
      "Provide the business KRA PIN certificate for tax identification.",
    required: true,
    accepted: "PDF, JPG, PNG or WEBP",
  },
  {
    key: "representativeId",
    title: "Business Representative ID",
    description:
      "Upload the National ID or passport of the business owner or authorised representative.",
    required: true,
    accepted: "PDF, JPG, PNG or WEBP",
  },
  {
    key: "proofOfAddress",
    title: "Proof of Business Address",
    description:
      "A recent utility bill, lease document or other accepted proof of your business location.",
    required: false,
    accepted: "PDF, JPG, PNG or WEBP",
  },
];

const initialDocuments: Record<DocumentKey, UploadedDocument | null> = {
  businessRegistration: null,
  kraCertificate: null,
  representativeId: null,
  proofOfAddress: null,
};

function formatFileSize(bytes: number) {
  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(1)} KB`;
  }

  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function DealerVerification() {
  const pageRef = useRef<HTMLDivElement | null>(null);
  const [documents, setDocuments] =
    useState<Record<DocumentKey, UploadedDocument | null>>(initialDocuments);
  const [errors, setErrors] = useState<Partial<Record<DocumentKey, string>>>(
    {},
  );
  const [status, setStatus] = useState<VerificationStatus>("Not Submitted");
  const [submittedAt, setSubmittedAt] = useState("");
  const [showSubmitConfirmation, setShowSubmitConfirmation] = useState(false);
  const [notice, setNotice] = useState("");

  const requiredDocuments = documentDefinitions.filter(
    (document) => document.required,
  );

  const completedRequired = requiredDocuments.filter(
    (document) => documents[document.key] !== null,
  ).length;

  const completion = Math.round(
    (completedRequired / requiredDocuments.length) * 100,
  );

  const canSubmit = completedRequired === requiredDocuments.length;

  const isLocked = status === "Under Review" || status === "Approved";

  useEffect(() => {
    const context = gsap.context(() => {
      gsap.from(".dealer-verification-header", {
        opacity: 0,
        y: 20,
        duration: 0.6,
        ease: "power3.out",
      });

      gsap.from(".dealer-verification-card", {
        opacity: 0,
        y: 18,
        duration: 0.55,
        stagger: 0.1,
        delay: 0.1,
        ease: "power3.out",
      });
    }, pageRef);

    return () => context.revert();
  }, []);

  const handleFileChange = (
    key: DocumentKey,
    event: ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.target.files?.[0];

    if (!file) return;

    const acceptedTypes = [
      "application/pdf",
      "image/jpeg",
      "image/png",
      "image/webp",
    ];

    if (!acceptedTypes.includes(file.type)) {
      setErrors((current) => ({
        ...current,
        [key]: "Unsupported file format. Upload a PDF, JPG, PNG or WEBP.",
      }));
      event.target.value = "";
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setErrors((current) => ({
        ...current,
        [key]: "File is too large. Maximum file size is 10MB.",
      }));
      event.target.value = "";
      return;
    }

    setDocuments((current) => ({
      ...current,
      [key]: {
        file,
        uploadedAt: new Date().toLocaleString("en-KE", {
          dateStyle: "medium",
          timeStyle: "short",
        }),
      },
    }));

    setErrors((current) => ({
      ...current,
      [key]: "",
    }));

    setNotice("");
    setStatus((current) =>
      current === "Changes Required" ? "Not Submitted" : current,
    );
    event.target.value = "";
  };

  const removeDocument = (key: DocumentKey) => {
    setDocuments((current) => ({
      ...current,
      [key]: null,
    }));

    setErrors((current) => ({
      ...current,
      [key]: "",
    }));

    setNotice("");
    setStatus((current) =>
      current === "Changes Required" ? "Not Submitted" : current,
    );
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!canSubmit) {
      const nextErrors: Partial<Record<DocumentKey, string>> = {};

      requiredDocuments.forEach((document) => {
        if (!documents[document.key]) {
          nextErrors[document.key] = "This document is required.";
        }
      });

      setErrors(nextErrors);
      setNotice("Upload all required documents before submitting.");
      return;
    }

    setShowSubmitConfirmation(true);
  };

  const confirmSubmission = () => {
    setStatus("Under Review");
    setSubmittedAt(
      new Date().toLocaleString("en-KE", {
        dateStyle: "medium",
        timeStyle: "short",
      }),
    );
    setShowSubmitConfirmation(false);
    setNotice("Your documents have been submitted for verification review.");
  };

  const handleReupload = () => {
    setStatus("Not Submitted");
    setSubmittedAt("");
    setNotice("You can now update your documents and submit them again.");
  };

  const sectionStyle = {
    background: "linear-gradient(145deg, #191919, #111111)",
    border: "1px solid rgba(214,174,85,0.14)",
    borderRadius: "16px",
  };

  const statusStyle = {
    "Not Submitted": {
      color: "#AAAAAA",
      background: "rgba(150,150,150,0.12)",
      border: "rgba(150,150,150,0.25)",
    },
    "Under Review": {
      color: lightGold,
      background: "rgba(214,174,85,0.12)",
      border: "rgba(214,174,85,0.3)",
    },
    Approved: {
      color: "#75D6A0",
      background: "rgba(75,200,130,0.12)",
      border: "rgba(75,200,130,0.3)",
    },
    "Changes Required": {
      color: "#F08A8A",
      background: "rgba(229,100,100,0.12)",
      border: "rgba(229,100,100,0.3)",
    },
  }[status];

  return (
    <div ref={pageRef} className="dealer-verification-page text-white">
      {/* Header */}
      <div className="dealer-verification-header mb-4">
        <div
          className="small fw-bold mb-2"
          style={{ color: gold, letterSpacing: "2px" }}
        >
          DEALER WORKSPACE / BUSINESS VERIFICATION
        </div>

        <div className="d-flex flex-wrap justify-content-between align-items-center gap-3">
          <div>
            <h2 className="fw-bold mb-2">Business Verification</h2>
            <p className="mb-0" style={{ color: muted }}>
              Submit your business documents to establish trust and unlock
              verified dealer features.
            </p>
          </div>

          <span
            className="badge d-flex align-items-center gap-2 px-3 py-2"
            style={{
              background: statusStyle.background,
              color: statusStyle.color,
              border: `1px solid ${statusStyle.border}`,
              borderRadius: "9px",
              fontSize: "0.8rem",
            }}
          >
            {status === "Approved" ? (
              <BadgeCheck size={16} />
            ) : status === "Under Review" ? (
              <Clock3 size={16} />
            ) : status === "Changes Required" ? (
              <AlertCircle size={16} />
            ) : (
              <ShieldCheck size={16} />
            )}
            {status}
          </span>
        </div>
      </div>

      {/* Status notice */}
      {notice && (
        <div
          className="d-flex align-items-start gap-2 p-3 mb-4"
          style={{
            background: "rgba(214,174,85,0.08)",
            border: "1px solid rgba(214,174,85,0.22)",
            borderRadius: "10px",
            color: lightGold,
          }}
        >
          <AlertCircle size={18} className="flex-shrink-0 mt-1" />
          <span className="small">{notice}</span>
        </div>
      )}

      {/* Progress and summary */}
      <div className="row g-3 mb-4">
        <div className="col-12 col-xl-8">
          <div
            className="dealer-verification-card h-100 p-3 p-lg-4"
            style={sectionStyle}
          >
            <div className="d-flex justify-content-between align-items-start gap-3 mb-3">
              <div>
                <h5 className="fw-bold mb-1">Verification Progress</h5>
                <p className="small mb-0" style={{ color: muted }}>
                  Complete the required document uploads.
                </p>
              </div>

              <strong style={{ color: lightGold, fontSize: "1.4rem" }}>
                {completion}%
              </strong>
            </div>

            <div
              style={{
                height: 10,
                background: "#303030",
                borderRadius: "20px",
                overflow: "hidden",
              }}
            >
              <div
                style={{
                  width: `${completion}%`,
                  height: "100%",
                  background: `linear-gradient(90deg, ${gold}, ${lightGold})`,
                  borderRadius: "20px",
                  transition: "width 0.3s ease",
                }}
              />
            </div>

            <div className="d-flex flex-wrap justify-content-between gap-2 mt-3">
              <small style={{ color: muted }}>
                {completedRequired} of {requiredDocuments.length} required
                documents uploaded
              </small>
              <small style={{ color: muted }}>
                {canSubmit ? "Ready to submit" : "More documents needed"}
              </small>
            </div>
          </div>
        </div>

        <div className="col-12 col-xl-4">
          <div
            className="dealer-verification-card h-100 p-3 p-lg-4"
            style={sectionStyle}
          >
            <div className="d-flex align-items-center gap-2 mb-3">
              <LockKeyhole color={gold} size={21} />
              <h6 className="fw-bold mb-0">Secure Submission</h6>
            </div>

            <p className="small mb-0" style={{ color: muted, lineHeight: 1.7 }}>
              Business documents should only be accessible to authorised
              verification reviewers. Avoid uploading unrelated personal
              information.
            </p>
          </div>
        </div>
      </div>

      {/* Verification information */}
      <div className="row g-4">
        <div className="col-12 col-xl-8">
          <form onSubmit={handleSubmit}>
            <section
              className="dealer-verification-card p-3 p-lg-4 mb-4"
              style={sectionStyle}
            >
              <div className="d-flex align-items-center gap-2 mb-2">
                <Building2 color={gold} size={21} />
                <h5 className="fw-bold mb-0">
                  Business Verification Documents
                </h5>
              </div>

              <p
                className="small mb-4"
                style={{ color: muted, lineHeight: 1.6 }}
              >
                Upload clear, readable copies of the following documents.
                Required documents are marked with an asterisk.
              </p>

              <div className="d-flex flex-column gap-3">
                {documentDefinitions.map((document) => {
                  const uploaded = documents[document.key];
                  const error = errors[document.key];

                  return (
                    <div
                      key={document.key}
                      className="p-3"
                      style={{
                        background: uploaded
                          ? "rgba(75,200,130,0.035)"
                          : "#151515",
                        border: uploaded
                          ? "1px solid rgba(75,200,130,0.23)"
                          : error
                            ? "1px solid rgba(229,100,100,0.5)"
                            : "1px solid #333",
                        borderRadius: "12px",
                      }}
                    >
                      <div className="d-flex flex-wrap justify-content-between align-items-start gap-3">
                        <div className="d-flex align-items-start gap-3 flex-grow-1">
                          <div
                            className="d-flex align-items-center justify-content-center flex-shrink-0"
                            style={{
                              width: 43,
                              height: 43,
                              borderRadius: "10px",
                              background: uploaded
                                ? "rgba(75,200,130,0.13)"
                                : "rgba(214,174,85,0.12)",
                              color: uploaded ? "#75D6A0" : gold,
                            }}
                          >
                            {uploaded ? (
                              <CheckCircle2 size={21} />
                            ) : (
                              <FileText size={21} />
                            )}
                          </div>

                          <div className="flex-grow-1">
                            <div className="d-flex flex-wrap align-items-center gap-2 mb-1">
                              <h6 className="fw-bold mb-0">{document.title}</h6>

                              {document.required ? (
                                <span
                                  className="small"
                                  style={{ color: "#E58C8C" }}
                                >
                                  Required *
                                </span>
                              ) : (
                                <span
                                  className="small"
                                  style={{ color: muted }}
                                >
                                  Optional
                                </span>
                              )}
                            </div>

                            <p
                              className="small mb-2"
                              style={{ color: muted, lineHeight: 1.5 }}
                            >
                              {document.description}
                            </p>

                            <small style={{ color: "#777" }}>
                              {document.accepted} · Max 10MB
                            </small>
                          </div>
                        </div>

                        {!isLocked && (
                          <label
                            className="btn btn-sm d-flex align-items-center gap-2 flex-shrink-0"
                            style={{
                              background: "rgba(214,174,85,0.12)",
                              border: "1px solid rgba(214,174,85,0.3)",
                              color: lightGold,
                              borderRadius: "8px",
                              cursor: "pointer",
                            }}
                          >
                            <Upload size={15} />
                            {uploaded ? "Replace" : "Upload"}
                            <input
                              type="file"
                              accept=".pdf,.jpg,.jpeg,.png,.webp"
                              hidden
                              onChange={(event) =>
                                handleFileChange(document.key, event)
                              }
                            />
                          </label>
                        )}
                      </div>

                      {uploaded && (
                        <div
                          className="d-flex flex-wrap align-items-center justify-content-between gap-2 mt-3 p-2"
                          style={{
                            background: "rgba(75,200,130,0.07)",
                            borderRadius: "8px",
                          }}
                        >
                          <div className="d-flex align-items-center gap-2 overflow-hidden">
                            <FileText
                              size={16}
                              color="#75D6A0"
                              className="flex-shrink-0"
                            />
                            <div className="overflow-hidden">
                              <div
                                className="small text-truncate"
                                style={{ color: "#ddd" }}
                              >
                                {uploaded.file.name}
                              </div>
                              <small style={{ color: muted }}>
                                {formatFileSize(uploaded.file.size)} · Uploaded{" "}
                                {uploaded.uploadedAt}
                              </small>
                            </div>
                          </div>

                          {!isLocked && (
                            <button
                              type="button"
                              title="Remove document"
                              aria-label={`Remove ${document.title}`}
                              onClick={() => removeDocument(document.key)}
                              className="btn btn-sm"
                              style={{
                                color: "#E58C8C",
                                background: "transparent",
                              }}
                            >
                              <Trash2 size={16} />
                            </button>
                          )}
                        </div>
                      )}

                      {error && (
                        <small
                          className="d-block mt-2"
                          style={{ color: "#F07878" }}
                        >
                          {error}
                        </small>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Submission actions */}
            <section
              className="dealer-verification-card p-3 p-lg-4"
              style={sectionStyle}
            >
              {status === "Under Review" ? (
                <div className="d-flex align-items-start gap-3">
                  <div
                    className="d-flex align-items-center justify-content-center flex-shrink-0"
                    style={{
                      width: 45,
                      height: 45,
                      borderRadius: "12px",
                      background: "rgba(214,174,85,0.13)",
                      color: lightGold,
                    }}
                  >
                    <Clock3 size={22} />
                  </div>

                  <div>
                    <h6 className="fw-bold mb-1">Documents Submitted</h6>
                    <p className="small mb-1" style={{ color: muted }}>
                      Your business verification is awaiting review.
                    </p>
                    <small style={{ color: muted }}>
                      Submitted: {submittedAt}
                    </small>
                  </div>
                </div>
              ) : status === "Approved" ? (
                <div className="d-flex align-items-center gap-3">
                  <BadgeCheck size={30} color="#75D6A0" />
                  <div>
                    <h6 className="fw-bold mb-1">Business Verified</h6>
                    <p className="small mb-0" style={{ color: muted }}>
                      Your dealership has been verified.
                    </p>
                  </div>
                </div>
              ) : (
                <>
                  <div className="d-flex align-items-start gap-2 mb-3">
                    <ShieldCheck color={gold} size={20} />
                    <div>
                      <h6 className="fw-bold mb-1">Ready to Submit?</h6>
                      <p className="small mb-0" style={{ color: muted }}>
                        Confirm that your documents are accurate, current and
                        readable before submitting.
                      </p>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={!canSubmit}
                    className="btn w-100 py-3 d-flex align-items-center justify-content-center gap-2 fw-bold"
                    style={{
                      background: canSubmit
                        ? `linear-gradient(135deg, ${lightGold}, ${gold})`
                        : "#333",
                      color: canSubmit ? "#111" : "#777",
                      borderRadius: "10px",
                      cursor: canSubmit ? "pointer" : "not-allowed",
                    }}
                  >
                    <ShieldCheck size={18} />
                    Submit for Verification
                  </button>

                  {!canSubmit && (
                    <small
                      className="d-block text-center mt-2"
                      style={{ color: muted }}
                    >
                      Upload all required documents to continue.
                    </small>
                  )}
                </>
              )}
            </section>
          </form>
        </div>

        {/* Right information column */}
        <div className="col-12 col-xl-4">
          <section
            className="dealer-verification-card p-3 p-lg-4 mb-4"
            style={sectionStyle}
          >
            <div className="d-flex align-items-center gap-2 mb-3">
              <CalendarDays color={gold} size={20} />
              <h6 className="fw-bold mb-0">Verification Process</h6>
            </div>

            <div className="d-flex flex-column gap-4">
              {[
                {
                  number: "01",
                  title: "Upload Documents",
                  description: "Provide all required business documents.",
                  complete: canSubmit,
                },
                {
                  number: "02",
                  title: "Admin Review",
                  description: "The verification team checks your submission.",
                  complete: status === "Under Review" || status === "Approved",
                },
                {
                  number: "03",
                  title: "Verification Result",
                  description:
                    "Your dealer account receives a verification decision.",
                  complete: status === "Approved",
                },
              ].map((step) => (
                <div key={step.number} className="d-flex gap-3">
                  <div
                    className="d-flex align-items-center justify-content-center flex-shrink-0 fw-bold"
                    style={{
                      width: 37,
                      height: 37,
                      borderRadius: "50%",
                      background: step.complete
                        ? "rgba(75,200,130,0.14)"
                        : "rgba(214,174,85,0.1)",
                      color: step.complete ? "#75D6A0" : lightGold,
                      border: `1px solid ${
                        step.complete
                          ? "rgba(75,200,130,0.3)"
                          : "rgba(214,174,85,0.2)"
                      }`,
                    }}
                  >
                    {step.complete ? <CheckCircle2 size={18} /> : step.number}
                  </div>

                  <div>
                    <div className="small fw-semibold mb-1">{step.title}</div>
                    <small style={{ color: muted, lineHeight: 1.5 }}>
                      {step.description}
                    </small>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section
            className="dealer-verification-card p-3 p-lg-4 mb-4"
            style={sectionStyle}
          >
            <div className="d-flex align-items-center gap-2 mb-3">
              <LockKeyhole color={gold} size={20} />
              <h6 className="fw-bold mb-0">Document Guidelines</h6>
            </div>

            {[
              "Use clear images or readable PDF documents.",
              "Make sure the business name and details are visible.",
              "Do not upload expired or altered documents.",
              "Upload files no larger than 10MB each.",
              "Only submit documents belonging to your business or authorised representative.",
            ].map((guideline) => (
              <div
                key={guideline}
                className="d-flex align-items-start gap-2 mb-3"
              >
                <CheckCircle2
                  size={15}
                  color={gold}
                  className="flex-shrink-0 mt-1"
                />
                <small style={{ color: "#ccc", lineHeight: 1.5 }}>
                  {guideline}
                </small>
              </div>
            ))}
          </section>

          <section
            className="dealer-verification-card p-3 p-lg-4"
            style={sectionStyle}
          >
            <div className="d-flex align-items-center gap-2 mb-3">
              <AlertCircle color={gold} size={20} />
              <h6 className="fw-bold mb-0">Need Assistance?</h6>
            </div>

            <p className="small mb-3" style={{ color: muted, lineHeight: 1.6 }}>
              Contact the CaRz support team if you experience issues with your
              business verification submission.
            </p>

            <div
              className="d-flex align-items-center gap-2 small"
              style={{ color: lightGold }}
            >
              <MapPin size={15} />
              Dealer Support Centre
            </div>
          </section>
        </div>
      </div>

      {/* Submission confirmation modal */}
      {showSubmitConfirmation && (
        <div
          className="position-fixed top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center p-3"
          style={{
            zIndex: 2200,
            background: "rgba(0,0,0,0.8)",
            backdropFilter: "blur(7px)",
          }}
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setShowSubmitConfirmation(false);
            }
          }}
        >
          <div
            className="w-100 p-4 text-center"
            style={{
              maxWidth: "440px",
              background: "#191919",
              border: "1px solid rgba(214,174,85,0.25)",
              borderRadius: "16px",
            }}
          >
            <div
              className="mx-auto d-flex align-items-center justify-content-center mb-3"
              style={{
                width: 60,
                height: 60,
                borderRadius: "50%",
                background: "rgba(214,174,85,0.12)",
                color: lightGold,
              }}
            >
              <ShieldCheck size={28} />
            </div>

            <h5 className="fw-bold mb-2">Submit Business Documents?</h5>

            <p className="small mb-4" style={{ color: muted, lineHeight: 1.7 }}>
              You are about to submit your documents for verification. Review
              your uploaded files before continuing.
            </p>

            <div className="d-flex justify-content-center gap-2">
              <button
                type="button"
                className="btn"
                onClick={() => setShowSubmitConfirmation(false)}
                style={{
                  background: "#292929",
                  color: "#ddd",
                  borderRadius: "9px",
                }}
              >
                Go Back
              </button>

              <button
                type="button"
                className="btn fw-semibold d-flex align-items-center gap-2"
                onClick={confirmSubmission}
                style={{
                  background: `linear-gradient(135deg, ${lightGold}, ${gold})`,
                  color: "#111",
                  borderRadius: "9px",
                }}
              >
                <CheckCircle2 size={16} />
                Confirm Submission
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Changes required / resubmission demonstration */}
      {status === "Changes Required" && (
        <div
          className="mt-4 p-3"
          style={{
            background: "rgba(229,100,100,0.08)",
            border: "1px solid rgba(229,100,100,0.25)",
            borderRadius: "10px",
          }}
        >
          <div className="d-flex align-items-center gap-2 mb-2">
            <AlertCircle color="#F08A8A" size={18} />
            <strong className="small">Changes Required</strong>
          </div>

          <p className="small mb-3" style={{ color: muted }}>
            Your submitted documents need an update. Replace the relevant files
            and submit them again.
          </p>

          <button
            type="button"
            className="btn btn-sm"
            onClick={handleReupload}
            style={{
              background: "rgba(229,100,100,0.15)",
              border: "1px solid rgba(229,100,100,0.3)",
              color: "#F08A8A",
              borderRadius: "8px",
            }}
          >
            Update Documents
          </button>
        </div>
      )}

      {/* Frontend demonstration note */}
      <div
        className="d-flex align-items-start gap-2 mt-4 p-3"
        style={{
          background: "rgba(214,174,85,0.06)",
          border: "1px solid rgba(214,174,85,0.16)",
          borderRadius: "10px",
        }}
      >
        <AlertCircle size={17} color={gold} className="flex-shrink-0 mt-1" />
        <small style={{ color: muted, lineHeight: 1.6 }}>
          This is the frontend verification workflow. Files and submission
          status are held in page state only. Actual secure document storage,
          admin review, approval and rejection will be implemented through the
          backend.
        </small>
      </div>
    </div>
  );
}

export default DealerVerification;
