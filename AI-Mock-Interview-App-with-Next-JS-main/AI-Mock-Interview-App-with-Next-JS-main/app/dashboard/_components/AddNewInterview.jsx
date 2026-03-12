"use client";
import React, { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { LoaderCircle, Upload, FileText } from "lucide-react";
import { v4 as uuidv4 } from 'uuid';
import moment from "moment";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

// Mock user for development without Clerk
const mockUser = {
  id: "demo-user",
  primaryEmailAddress: {
    emailAddress: "demo@example.com"
  }
};

function AddNewInterview() {
  const [openDialog, setOpenDialog] = useState(false);
  const [jobPosition, setJobPosition] = useState("");
  const [jobDescription, setJobDescription] = useState("");
  const [jobExperience, setJobExperience] = useState("");
  const [loading, setLoading] = useState(false);
  const [jsonResponse, setJsonResponse] = useState([]);
  const [useCVUpload, setUseCVUpload] = useState(false);
  const [cvFile, setCvFile] = useState(null);
  const [atsAnalysis, setAtsAnalysis] = useState(null);
  const [atsLoading, setAtsLoading] = useState(false);
  const user = mockUser;
  const router = useRouter();

  const handleCVUpload = (e) => {
    const file = e.target.files[0];
    if (!file) {
      alert('Please select a file');
      return;
    }
    
    // Check file type
    if (file.type !== 'application/pdf') {
      alert('Please upload a PDF file only');
      return;
    }
    
    // Check file size (max 10MB)
    if (file.size > 10 * 1024 * 1024) {
      alert('File size must be less than 10MB');
      return;
    }
    
    setCvFile(file);
    console.log('✅ CV file selected:', file.name, 'Size:', (file.size / 1024 / 1024).toFixed(2) + 'MB');
  };

  const analyzeCVWithATS = async () => {
    if (!cvFile) return;
    
    setAtsLoading(true);
    try {
      const form = new FormData();
      form.append("file", cvFile);

      const resp = await fetch("/api/ats/analyze", {
        method: "POST",
        body: form,
      });

      const contentType = resp.headers.get("content-type") || "";
      let payload;
      let rawText;
      
      try {
        if (contentType.includes("application/json")) {
          payload = await resp.json();
        } else {
          rawText = await resp.text();
        }
      } catch (parseError) {
        console.error("Response parsing error:", parseError);
        alert('Failed to parse server response. Please try again.');
        return;
      }

      if (!resp.ok || !payload?.ok) {
        const msg =
          payload?.error ||
          (rawText ? rawText.slice(0, 300) : `CV analysis failed (HTTP ${resp.status})`);
        alert(msg);
        return;
      }

      const analysis = payload?.data;
      if (!analysis || typeof analysis !== 'object' || Array.isArray(analysis)) {
        console.error('Invalid analysis data:', analysis);
        alert('Invalid CV analysis response. Please try manual entry.');
        return;
      }
      
      setAtsAnalysis(analysis);
      setJobPosition(analysis?.jobPosition || "");
      setJobDescription(analysis?.jobDescription || "");
      setJobExperience(analysis?.jobExperience || "");
      
    } catch (error) {
      console.error("❌ ATS Analysis Error:", error);
      alert(error?.message || "CV analysis failed. Please try manual entry.");
    } finally {
      setAtsLoading(false);
    }
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    
    // Validate user is logged in
    if (!user?.primaryEmailAddress?.emailAddress) {
      alert('Please sign in to create an interview.');
      return;
    }
    
    // Validate required fields
    if (!jobPosition.trim() || !jobDescription.trim() || !jobExperience.trim()) {
      alert('Please fill in all required fields.');
      return;
    }
    
    console.log("Form submitted with:", { jobPosition, jobDescription, jobExperience });

    const questionCount = Math.min(
      Math.max(Number(process.env.NEXT_PUBLIC_INTERVIEW_QUESTION_COUNT) || 5, 1),
      5
    );
    console.log("Question count:", questionCount);
    setLoading(true);

    try {
      console.log("🚀 ~ Generating interview questions with AI...");
      
      // Call the AI API to generate questions
      const response = await fetch("/api/interview/generate-questions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          jobPosition: jobPosition.trim(),
          jobDesc: jobDescription.trim(),
          jobExperience: jobExperience.trim(),
          questionCount: questionCount,
        }),
      });

      const payload = await response.json();

      if (!response.ok || !payload?.ok) {
        const errorMsg = payload?.error || `Failed to generate questions (HTTP ${response.status})`;
        console.error("❌ Error generating questions:", errorMsg);
        toast.error(`Failed to generate questions: ${errorMsg}`, {
          description: "Please check your API key and try again.",
        });
        setLoading(false);
        return;
      }

      const questions = payload?.data;
      
      if (!Array.isArray(questions) || questions.length === 0) {
        console.error("❌ Invalid questions response:", questions);
        toast.error("Failed to generate valid interview questions. Please try again.");
        setLoading(false);
        return;
      }

      console.log("✅ Successfully generated", questions.length, "questions:", questions);
      toast.success(`Successfully generated ${questions.length} interview questions!`);
      
      setJsonResponse(questions);
      const jsonString = JSON.stringify(questions);
      const mockId = uuidv4();

      const { createMockInterview } = await import("@/utils/firebase-db");
      
      const actualDocId = await createMockInterview({
        mockId: mockId,
        jsonMockResp: jsonString,
        jobPosition: jobPosition || '',
        jobDesc: jobDescription || '',
        jobExperience: jobExperience || '',
        createdBy: user?.primaryEmailAddress?.emailAddress || '',
        createdAt: moment().format('DD-MM-YYYY'),
      });
      
      console.log("🚀 ~ Interview created with ID:", actualDocId);
      
      setLoading(false);
      router.push(`dashboard/interview/${actualDocId}/start`);
    } catch (error) {
      console.error("❌ Error fetching interview questions:", error);
      toast.error(`An error occurred: ${error?.message || "Unknown error"}`, {
        description: "Please try again.",
      });
      setLoading(false);
    }
  };

  return (
    <div>
      <div
        className="p-10 border rounded-lg bg-secondary hover:scale-105 hover:shadow-md cursor-pointer transition-all"
        onClick={() => setOpenDialog(true)}
      >
        <h1 className="font-bold text-lg text-center">+ Add New</h1>
      </div>
      <Dialog open={openDialog} onOpenChange={setOpenDialog}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="font-bold text-2xl">
              Tell us more about your job Interviewing
            </DialogTitle>
          </DialogHeader>
          <DialogDescription>
            {/* Toggle between manual entry and CV upload */}
            <div className="flex gap-2 mb-4">
              <Button
                type="button"
                variant={!useCVUpload ? "default" : "outline"}
                size="sm"
                onClick={() => setUseCVUpload(false)}
              >
                Manual Entry
              </Button>
              <Button
                type="button"
                variant={useCVUpload ? "default" : "outline"}
                size="sm"
                onClick={() => setUseCVUpload(true)}
              >
                Upload CV
              </Button>
            </div>

            <form onSubmit={onSubmit}>
              {useCVUpload ? (
                <div>
                  <p className="mb-4">
                    Upload your CV/Resume and let AI extract job details automatically
                  </p>
                  <div className="mt-7 my-3">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <FileText className="w-4 h-4" />
                      Upload CV/Resume (PDF only)
                    </label>
                    <input
                      type="file"
                      accept=".pdf"
                      onChange={handleCVUpload}
                      className="hidden"
                      id="cv-upload"
                    />
                    <label
                      htmlFor="cv-upload"
                      className="flex items-center justify-center w-full p-8 border-2 border-dashed border-gray-300 rounded-lg cursor-pointer hover:border-gray-400 transition-colors"
                    >
                      {cvFile ? (
                        <div className="text-center">
                          <FileText className="w-12 h-12 mx-auto mb-2 text-green-600" />
                          <p className="text-sm font-medium">{cvFile.name}</p>
                        </div>
                      ) : (
                        <div className="text-center">
                          <Upload className="w-12 h-12 mx-auto mb-2 text-gray-400" />
                          <p className="text-sm text-gray-600">Click to upload PDF</p>
                        </div>
                      )}
                    </label>
                  </div>

                  {cvFile && (
                    <div className="my-3">
                      <Button
                        type="button"
                        onClick={analyzeCVWithATS}
                        disabled={atsLoading}
                        className="w-full"
                      >
                        {atsLoading ? (
                          <>
                            <LoaderCircle className="animate-spin mr-2" />
                            Analyzing CV...
                          </>
                        ) : (
                          "Analyze with AI"
                        )}
                      </Button>
                    </div>
                  )}

                  {atsAnalysis && (
                    <div className="mt-4 p-4 bg-green-50 border border-green-200 rounded-lg">
                      <h3 className="font-semibold text-green-800 mb-2">CV Analysis Complete</h3>
                      <div className="text-sm text-green-700">
                        <p><strong>Detected Role:</strong> {atsAnalysis.jobPosition}</p>
                        <p><strong>Experience:</strong> {atsAnalysis.jobExperience}</p>
                        {atsAnalysis.skills && (
                          <p><strong>Key Skills:</strong> {atsAnalysis.skills}</p>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div>
                  <p>
                    Add details about your job position/role, job description, and
                    years of experience
                  </p>
                  <div className="mt-7 my-3">
                    <label>Job Role/Job Position</label>
                    <Input
                      placeholder="Ex. Full Stack Developer"
                      required
                      value={jobPosition}
                      onChange={(e) => setJobPosition(e.target.value)}
                    />
                  </div>
                  <div className="my-3">
                    <label>Job Description/Tech Stack (In short)</label>
                    <Textarea
                      placeholder="Ex. React, Angular, NodeJs, MySql etc"
                      required
                      value={jobDescription}
                      onChange={(e) => setJobDescription(e.target.value)}
                    />
                  </div>
                  <div className="my-3">
                    <label>Years of Experience</label>
                    <Input
                      placeholder="Ex. 5"
                      type="number"
                      min="1"
                      max="70"
                      required
                      value={jobExperience}
                      onChange={(e) => setJobExperience(e.target.value)}
                    />
                  </div>
                </div>
              )}

              <div className="flex gap-5 justify-end">
                <Button type="button" variant="ghost" onClick={() => setOpenDialog(false)}>
                  Cancel
                </Button>
                <Button type="submit" disabled={loading}>
                  {loading ? (
                    <>
                      <LoaderCircle className="animate-spin" /> Generating from AI
                    </>
                  ) : (
                    'Start Interview'
                  )}
                </Button>
              </div>
            </form>
          </DialogDescription>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default AddNewInterview;
