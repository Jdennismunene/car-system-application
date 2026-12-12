import { useEffect, useMemo, useRef, useState, type ChangeEvent } from "react";
import {
  ShieldCheck,
  FileText,
  Upload,
  CheckCircle2,
  Clock3,
  AlertCircle,
  Trash2,
  Eye,
  Send,
  RefreshCw,
  CarFront,
  IdCard,
  BadgeCheck,
} from "lucide-react";
import gsap from "gsap";

const gold = "#D6AE55";
const lightGold = "#F2D58A";
const muted = "#A1A1AA";
const panel = "#171717";
const STORAGE_KEY = "carz_driver_verification";

type DocumentId =
  | "nationalId"
  | "drivingLicence"
  | "vehicleLogbook"
  | "insurance"
  | "psvBadge";

type UploadedDocument = {
  name: string;
  dataUrl: string;
  fileType: string;
  uploadedAt: string;
};

type VerificationStatus =
  | "Not submitted"
  | "Pending review"
  | "Approved"
  | "Rejected";

type VerificationData = {
  documents: Partial<Record<DocumentId, UploadedDocument>>;
  status: VerificationStatus;
  submittedAt: string | null;
  reviewerMessage: string;
};

const documentDefinitions: {
  id: DocumentId;
  title: string;
  description: string;
  required: boolean;
  icon: typeof FileText;
}[] = [
  {
    id: "nationalId",
    title: "National ID / Passport",
    description: "Upload a clear copy of your national ID or passport.",
    required: true,
    icon: IdCard,
  },
  {
    id: "drivingLicence",
    title: "Driving Licence",
    description: "Upload a valid copy of your driving licence.",
    required: true,
    icon: BadgeCheck,
  },
  {
    id: "vehicleLogbook",
    title: "Vehicle Logbook",
    description: "Upload the logbook for the vehicle you will use.",
    required: true,
    icon: CarFront,
  },
  {
    id: "insurance",
    title: "Vehicle Insurance Certificate",
    description: "Upload a current insurance certificate.",
    required: true,
    icon: ShieldCheck,
  },
  {
    id: "psvBadge",
    title: "PSV Badge / Permit",
    description:
      "Upload your PSV badge or relevant operating permit, if applicable.",
    required: false,
    icon: FileText,
  },
];

const initialData: VerificationData = {
  documents: {},
  status: "Not submitted",
  submittedAt: null,
  reviewerMessage: "",
};

const loadVerification = (): VerificationData => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);

    if (saved) {
      return {
        ...initialData,
        ...JSON.parse(saved),
      };
    }
  } catch (error) {
    console.error("Unable to load verification data:", error);
  }

  return initialData;
};

const DriverVerification = () => {
  const pageRef = useRef<HTMLDivElement>(null);
  const [verification, setVerification] =
    useState<VerificationData>(loadVerification);
  const [feedback, setFeedback] = useState("");
  const [feedbackType, setFeedbackType] = useState<"success" | "error">(
    "success",
  );
  const [uploadingDocument, setUploadingDocument] = useState<DocumentId | null>(
    null,
  );

  useEffect(() => {
    if (!pageRef.current) return;

    const animation = gsap.context(() => {
      gsap.from(".verification-animate", {
        opacity: 0,
        y: 22,
        duration: 0.65,
        stagger: 0.09,
        ease: "power3.out",
      });
    }, pageRef);

    return () => animation.revert();
  }, []);

  const uploadedCount = useMemo(
    () => Object.keys(verification.documents).length,
    [verification.documents],
  );

  const requiredDocuments = documentDefinitions.filter(
    (document) => document.required,
  );

  const uploadedRequiredCount = requiredDocuments.filter(
    (document) => verification.documents[document.id],
  ).length;

  const completionPercentage = Math.round(
    (uploadedRequiredCount / requiredDocuments.length) * 100,
  );

  const persistData = (data: VerificationData) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
      setVerification(data);
      return true;
    } catch (error) {
      console.error("Unable to save verification data:", error);
      setFeedbackType("error");
      setFeedback(
        "Unable to save the document. Try a smaller file or remove an existing upload.",
      );
      return false;
    }
  };

  const handleUpload = (
    event: ChangeEvent<HTMLInputElement>,
    documentId: DocumentId,
  ) => {
    const file = event.target.files?.[0];

    if (!file) return;

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
      "application/pdf",
    ];

    if (!allowedTypes.includes(file.type)) {
      setFeedbackType("error");
      setFeedback("Please upload a JPG, PNG, WEBP, or PDF document.");
      event.target.value = "";
      return;
    }

    if (file.size > 800 * 1024) {
      setFeedbackType("error");
      setFeedback("Please choose a file smaller than 800 KB.");
      event.target.value = "";
      return;
    }

    setUploadingDocument(documentId);
    setFeedback("");

    const reader = new FileReader();

    reader.onload = () => {
      if (typeof reader.result !== "string") {
        setUploadingDocument(null);
        setFeedbackType("error");
        setFeedback("Unable to read this file. Please try again.");
        return;
      }

      const updatedData: VerificationData = {
        ...verification,
        documents: {
          ...verification.documents,
          [documentId]: {
            name: file.name,
            dataUrl: reader.result,
            fileType: file.type,
            uploadedAt: new Date().toISOString(),
          },
        },
        status: "Not submitted",
        submittedAt: null,
        reviewerMessage: "",
      };

      const saved = persistData(updatedData);

      if (saved) {
        setFeedbackType("success");
        setFeedback(`${file.name} uploaded successfully.`);
      }

      setUploadingDocument(null);
    };

    reader.onerror = () => {
      setUploadingDocument(null);
      setFeedbackType("error");
      setFeedback("Unable to read this file. Please try another one.");
    };

    reader.readAsDataURL(file);
    event.target.value = "";
  };

  const removeDocument = (documentId: DocumentId) => {
    const updatedDocuments = { ...verification.documents };
    delete updatedDocuments[documentId];

    const updatedData: VerificationData = {
      ...verification,
      documents: updatedDocuments,
      status: "Not submitted",
      submittedAt: null,
      reviewerMessage: "",
    };

    if (persistData(updatedData)) {
      setFeedbackType("success");
      setFeedback("Document removed successfully.");
    }
  };

  const submitForReview = () => {
    const missingDocuments = requiredDocuments.filter(
      (document) => !verification.documents[document.id],
    );

    if (missingDocuments.length > 0) {
      setFeedbackType("error");
      setFeedback(
        `Please upload all required documents. Missing: ${missingDocuments
          .map((document) => document.title)
          .join(", ")}.`,
      );
      return;
    }

    const updatedData: VerificationData = {
      ...verification,
      status: "Pending review",
      submittedAt: new Date().toISOString(),
      reviewerMessage: "",
    };

    if (persistData(updatedData)) {
      setFeedbackType("success");
      setFeedback(
        "Your documents have been submitted for review. This is a frontend demonstration; no review request has been sent to a server.",
      );
    }
  };

  const statusColor =
    verification.status === "Approved"
      ? "#86EFAC"
      : verification.status === "Rejected"
        ? "#FCA5A5"
        : verification.status === "Pending review"
          ? lightGold
          : "#A1A1AA";

  const statusBackground =
    verification.status === "Approved"
      ? "rgba(34,197,94,0.10)"
      : verification.status === "Rejected"
        ? "rgba(239,68,68,0.10)"
        : verification.status === "Pending review"
          ? "rgba(214,174,85,0.10)"
          : "#242424";

  const cardStyle: React.CSSProperties = {
    background: `linear-gradient(145deg, ${panel}, #101010)`,
    border: "1px solid #292929",
    borderRadius: "16px",
    color: "#F5F5F5",
  };

  const secondaryButtonStyle: React.CSSProperties = {
    border: "1px solid #454545",
    color: "#D4D4D8",
    borderRadius: "8px",
    fontSize: "12px",
  };

  return (
    <div
      ref={pageRef}
      className="container-fluid px-3 px-lg-4 py-4"
      style={{
        background: "#080808",
        minHeight: "100vh",
        color: "#F5F5F5",
      }}
    >
      {/* Heading */}
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4 verification-animate">
        <div>
          <div
            className="d-flex align-items-center gap-2 mb-2"
            style={{ color: gold, fontSize: "12px", letterSpacing: "2px" }}
          >
            <ShieldCheck size={16} />
            DRIVER ACCOUNT
          </div>

          <h3 className="fw-bold mb-1">Driver Verification</h3>

          <p className="mb-0" style={{ color: muted, fontSize: "14px" }}>
            Upload the required documents to complete your driver verification.
          </p>
        </div>

        <div
          className="d-flex align-items-center gap-2 px-3 py-2"
          style={{
            background: statusBackground,
            border: `1px solid ${statusColor}45`,
            borderRadius: "10px",
            color: statusColor,
            fontSize: "12px",
            fontWeight: 600,
          }}
        >
          <Clock3 size={16} />
          {verification.status}
        </div>
      </div>

      {/* Status and progress */}
      <div className="row g-4 mb-4">
        <div className="col-xl-8 verification-animate">
          <div className="p-4 h-100" style={cardStyle}>
            <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-3">
              <div>
                <h6 className="fw-bold mb-1">Document completion</h6>
                <p className="mb-0" style={{ color: muted, fontSize: "12px" }}>
                  Required documents uploaded
                </p>
              </div>

              <h4 className="fw-bold mb-0" style={{ color: lightGold }}>
                {completionPercentage}%
              </h4>
            </div>

            <div
              className="progress mb-3"
              style={{
                height: "9px",
                background: "#303030",
                borderRadius: "20px",
              }}
            >
              <div
                className="progress-bar"
                role="progressbar"
                aria-valuenow={completionPercentage}
                aria-valuemin={0}
                aria-valuemax={100}
                style={{
                  width: `${completionPercentage}%`,
                  background: `linear-gradient(90deg, #B88932, ${lightGold})`,
                  borderRadius: "20px",
                  transition: "width 0.4s ease",
                }}
              />
            </div>

            <div className="d-flex flex-wrap justify-content-between gap-2">
              <span style={{ color: muted, fontSize: "12px" }}>
                {uploadedRequiredCount} of {requiredDocuments.length} required
                documents uploaded
              </span>

              <span style={{ color: muted, fontSize: "12px" }}>
                {uploadedCount} total uploaded
              </span>
            </div>
          </div>
        </div>

        <div className="col-xl-4 verification-animate">
          <div className="p-4 h-100" style={cardStyle}>
            <div className="d-flex align-items-center gap-2 mb-3">
              <ShieldCheck size={20} color={gold} />
              <h6 className="fw-bold mb-0">Verification status</h6>
            </div>

            <div
              className="rounded-3 p-3"
              style={{
                background: statusBackground,
                border: `1px solid ${statusColor}35`,
              }}
            >
              <div
                className="fw-semibold mb-1"
                style={{ color: statusColor, fontSize: "14px" }}
              >
                {verification.status}
              </div>

              <p
                className="mb-0"
                style={{ color: muted, fontSize: "12px", lineHeight: 1.6 }}
              >
                {verification.status === "Approved"
                  ? "Your submitted documents have been approved."
                  : verification.status === "Rejected"
                    ? "Some documents require correction. Review the feedback and upload updated files."
                    : verification.status === "Pending review"
                      ? "Your documents are awaiting review."
                      : "Complete the required uploads and submit your documents for review."}
              </p>
            </div>

            {verification.submittedAt && (
              <p
                className="mb-0 mt-3"
                style={{ color: muted, fontSize: "11px" }}
              >
                Submitted: {new Date(verification.submittedAt).toLocaleString()}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Documents */}
      <div className="p-4 mb-4 verification-animate" style={cardStyle}>
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
          <div>
            <h6 className="fw-bold mb-1">Required Documents</h6>
            <p className="mb-0" style={{ color: muted, fontSize: "12px" }}>
              Accepted formats: JPG, PNG, WEBP and PDF. Maximum file size: 800
              KB.
            </p>
          </div>

          <span
            className="px-3 py-2 rounded-pill"
            style={{
              background: "rgba(214,174,85,0.10)",
              color: lightGold,
              fontSize: "11px",
            }}
          >
            {uploadedRequiredCount}/{requiredDocuments.length} completed
          </span>
        </div>

        <div className="row g-3">
          {documentDefinitions.map((document) => {
            const uploaded = verification.documents[document.id];
            const Icon = document.icon;
            const isUploading = uploadingDocument === document.id;

            return (
              <div className="col-12 col-lg-6" key={document.id}>
                <div
                  className="p-3 h-100"
                  style={{
                    background: "#101010",
                    border: `1px solid ${uploaded ? "#4B422E" : "#303030"}`,
                    borderRadius: "12px",
                  }}
                >
                  <div className="d-flex align-items-start gap-3">
                    <div
                      className="d-flex align-items-center justify-content-center flex-shrink-0"
                      style={{
                        width: "43px",
                        height: "43px",
                        borderRadius: "11px",
                        background: "rgba(214,174,85,0.10)",
                        color: gold,
                      }}
                    >
                      <Icon size={21} />
                    </div>

                    <div className="flex-grow-1 min-width-0">
                      <div className="d-flex flex-wrap align-items-center gap-2 mb-1">
                        <h6
                          className="fw-semibold mb-0"
                          style={{ fontSize: "13px" }}
                        >
                          {document.title}
                        </h6>

                        {document.required ? (
                          <span style={{ color: "#FCA5A5", fontSize: "10px" }}>
                            Required
                          </span>
                        ) : (
                          <span style={{ color: muted, fontSize: "10px" }}>
                            Optional
                          </span>
                        )}
                      </div>

                      <p
                        className="mb-2"
                        style={{
                          color: muted,
                          fontSize: "11px",
                          lineHeight: 1.5,
                        }}
                      >
                        {document.description}
                      </p>

                      {uploaded ? (
                        <div
                          className="d-flex flex-wrap align-items-center justify-content-between gap-2 p-2"
                          style={{
                            background: "rgba(34,197,94,0.07)",
                            borderRadius: "8px",
                          }}
                        >
                          <div className="d-flex align-items-center gap-2 min-width-0">
                            <CheckCircle2
                              size={15}
                              color="#86EFAC"
                              className="flex-shrink-0"
                            />
                            <span
                              className="text-truncate"
                              style={{
                                color: "#D4D4D8",
                                fontSize: "11px",
                                maxWidth: "180px",
                              }}
                              title={uploaded.name}
                            >
                              {uploaded.name}
                            </span>
                          </div>

                          <div className="d-flex gap-2">
                            <a
                              href={uploaded.dataUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="btn btn-sm d-flex align-items-center gap-1"
                              style={secondaryButtonStyle}
                            >
                              <Eye size={13} />
                              View
                            </a>

                            <button
                              type="button"
                              onClick={() => removeDocument(document.id)}
                              className="btn btn-sm d-flex align-items-center"
                              title="Remove document"
                              style={{
                                border: "1px solid #713535",
                                color: "#FCA5A5",
                                borderRadius: "8px",
                              }}
                            >
                              <Trash2 size={13} />
                            </button>
                          </div>
                        </div>
                      ) : (
                        <label
                          className="d-flex align-items-center justify-content-center gap-2 py-2 mt-2"
                          style={{
                            border: "1px dashed #62502E",
                            borderRadius: "8px",
                            color: lightGold,
                            cursor: isUploading ? "wait" : "pointer",
                            fontSize: "12px",
                          }}
                        >
                          {isUploading ? (
                            <>
                              <RefreshCw size={14} className="spin" />
                              Uploading...
                            </>
                          ) : (
                            <>
                              <Upload size={14} />
                              Choose document
                            </>
                          )}

                          <input
                            type="file"
                            accept=".jpg,.jpeg,.png,.webp,.pdf"
                            className="d-none"
                            disabled={isUploading}
                            onChange={(event) =>
                              handleUpload(event, document.id)
                            }
                          />
                        </label>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Reviewer feedback */}
      {verification.reviewerMessage && (
        <div
          className="p-3 mb-4 verification-animate"
          style={{
            background: "rgba(239,68,68,0.08)",
            border: "1px solid #713535",
            borderRadius: "12px",
          }}
        >
          <div className="d-flex align-items-center gap-2 mb-2">
            <AlertCircle size={17} color="#FCA5A5" />
            <strong style={{ color: "#FCA5A5", fontSize: "13px" }}>
              Reviewer feedback
            </strong>
          </div>

          <p className="mb-0" style={{ color: "#D4D4D8", fontSize: "12px" }}>
            {verification.reviewerMessage}
          </p>
        </div>
      )}

      {/* Submission guidance and action */}
      <div className="row g-4">
        <div className="col-lg-7 verification-animate">
          <div className="p-4 h-100" style={cardStyle}>
            <div className="d-flex align-items-center gap-2 mb-3">
              <AlertCircle size={19} color={gold} />
              <h6 className="fw-bold mb-0">Before submitting</h6>
            </div>

            <ul
              className="mb-0 ps-3"
              style={{
                color: muted,
                fontSize: "12px",
                lineHeight: 2,
              }}
            >
              <li>Ensure all required documents are uploaded.</li>
              <li>Use clear, readable images or PDF documents.</li>
              <li>Check that your documents have not expired.</li>
              <li>Make sure the information matches your driver profile.</li>
              <li>
                Upload genuine documents belonging to you or your vehicle.
              </li>
            </ul>
          </div>
        </div>

        <div className="col-lg-5 verification-animate">
          <div
            className="p-4 h-100 d-flex flex-column justify-content-between"
            style={cardStyle}
          >
            <div>
              <h6 className="fw-bold mb-2">Submit for verification</h6>

              <p
                className="mb-3"
                style={{ color: muted, fontSize: "12px", lineHeight: 1.6 }}
              >
                Once all required documents are uploaded, submit them for
                verification.
              </p>

              <div
                className="d-flex align-items-center gap-2 mb-3"
                style={{
                  color:
                    uploadedRequiredCount === requiredDocuments.length
                      ? "#86EFAC"
                      : muted,
                  fontSize: "12px",
                }}
              >
                {uploadedRequiredCount === requiredDocuments.length ? (
                  <CheckCircle2 size={16} />
                ) : (
                  <Clock3 size={16} />
                )}

                {uploadedRequiredCount === requiredDocuments.length
                  ? "All required documents are ready."
                  : `${requiredDocuments.length - uploadedRequiredCount} required document(s) remaining.`}
              </div>
            </div>

            <button
              type="button"
              onClick={submitForReview}
              disabled={
                verification.status === "Pending review" ||
                verification.status === "Approved"
              }
              className="btn w-100 d-flex align-items-center justify-content-center gap-2 py-2 fw-semibold"
              style={{
                background:
                  verification.status === "Pending review" ||
                  verification.status === "Approved"
                    ? "#343434"
                    : `linear-gradient(135deg, ${gold}, ${lightGold})`,
                color:
                  verification.status === "Pending review" ||
                  verification.status === "Approved"
                    ? "#A1A1AA"
                    : "#080808",
                border: "none",
                borderRadius: "9px",
                fontSize: "13px",
              }}
            >
              <Send size={16} />
              {verification.status === "Pending review"
                ? "Awaiting Review"
                : verification.status === "Approved"
                  ? "Verification Approved"
                  : "Submit Documents"}
            </button>
          </div>
        </div>
      </div>

      {/* Feedback */}
      {feedback && (
        <div
          className="d-flex align-items-start gap-2 p-3 mt-4 verification-animate"
          role="alert"
          style={{
            background:
              feedbackType === "success"
                ? "rgba(34,197,94,0.09)"
                : "rgba(239,68,68,0.09)",
            border: `1px solid ${
              feedbackType === "success" ? "#28583A" : "#713535"
            }`,
            borderRadius: "10px",
            color: feedbackType === "success" ? "#86EFAC" : "#FCA5A5",
            fontSize: "12px",
          }}
        >
          {feedbackType === "success" ? (
            <CheckCircle2 size={17} className="flex-shrink-0" />
          ) : (
            <AlertCircle size={17} className="flex-shrink-0" />
          )}
          {feedback}
        </div>
      )}

      <p
        className="mt-4 mb-0 text-center"
        style={{ color: "#666666", fontSize: "11px" }}
      >
        CaRz document verification interface · Frontend demonstration
      </p>
    </div>
  );
};

export default DriverVerification;
