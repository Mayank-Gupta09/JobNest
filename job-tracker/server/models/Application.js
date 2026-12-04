import mongoose from "mongoose";

const applicationSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    jobId: String,
    title: { type: String, required: true },
    company: String,
    location: String,
    salary: String,
    applyUrl: String,
    source: String,
    hrEmail: String,
    description: String,
    status: {
      type: String,
      enum: ["Applied", "Interview", "Offer", "Rejected"],
      default: "Applied",
    },
    notes: { type: String, default: "" },
    appliedDate: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

export default mongoose.model("Application", applicationSchema);
