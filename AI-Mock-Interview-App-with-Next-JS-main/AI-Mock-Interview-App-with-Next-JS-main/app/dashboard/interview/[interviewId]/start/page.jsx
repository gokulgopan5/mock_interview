"use client";
import { getMockInterview } from "@/utils/firebase-db";
import React, { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { toast } from "sonner";

const QuestionsSection = dynamic(() => import("./_components/QuestionsSection"), {
  ssr: false,
});

const RecordAnswerSection = dynamic(() => import("./_components/RecordAnswerSection"), {
  ssr: false,
});

const StartInterview = ({ params }) => {
  const [interViewData, setInterviewData] = useState();
  const [mockInterviewQuestion, setMockInterviewQuestion] = useState();
  const [activeQuestionIndex, setActiveQuestionIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [generatingNext, setGeneratingNext] = useState(false);

  useEffect(() => {
    GetInterviewDetails();
  }, []);

  const GetInterviewDetails = async () => {
    try {
      setLoading(true);
      setError(null);

      const result = await getMockInterview(params.interviewId);

      if (!result) {
        console.error('Interview not found:', params.interviewId);
        setError('Interview not found. It may have been deleted or the link is incorrect.');
        return;
      }

      if (!result.jsonMockResp) {
        console.error('No interview questions found for:', params.interviewId);
        setError('No interview questions found. Please create a new interview.');
        return;
      }

      const jsonMockResp = JSON.parse(result.jsonMockResp);
      console.log(
        "🚀 ~ file: page.jsx:18 ~ GetInterviewDetails ~ jsonMockResp:",
        jsonMockResp
      );
      setMockInterviewQuestion(jsonMockResp);
      setInterviewData(result);
    } catch (error) {
      console.error('Error loading interview details:', error);
      setError('Failed to load interview. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const maxQuestionCount = 5; // Fixed to 5 questions as requested

  const generateNextQuestion = async () => {
    if (generatingNext) return;
    if (!interViewData) return;
    if (!Array.isArray(mockInterviewQuestion)) return;
    if (mockInterviewQuestion.length >= maxQuestionCount) return;

    try {
      setGeneratingNext(true);
      const resp = await fetch("/api/interview/next-question", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          jobPosition: interViewData?.jobPosition,
          jobDesc: interViewData?.jobDesc,
          jobExperience: interViewData?.jobExperience,
          history: mockInterviewQuestion,
        }),
      });

      const payload = await resp.json().catch(() => null);
      if (!resp.ok || !payload?.ok) {
        throw new Error(payload?.error || `Failed to generate next question (HTTP ${resp.status})`);
      }

      setMockInterviewQuestion((prev) => {
        const next = Array.isArray(prev) ? prev : [];
        return [...next, payload.data];
      });

      setActiveQuestionIndex((prev) => prev + 1);
    } catch (e) {
      console.error(e);
      toast.error(e?.message || "Failed to generate next question");
    } finally {
      setGeneratingNext(false);
    }
  };

  const handleAnswerSaved = async () => {
    if (!Array.isArray(mockInterviewQuestion)) return;

    const isLast = activeQuestionIndex >= mockInterviewQuestion.length - 1;
    if (!isLast) {
      setActiveQuestionIndex((prev) => prev + 1);
      return;
    }

    if (mockInterviewQuestion.length >= maxQuestionCount) {
      return;
    }

    await generateNextQuestion();
  };

  const handleNextQuestion = async () => {
    if (!Array.isArray(mockInterviewQuestion)) return;
    const isLast = activeQuestionIndex >= mockInterviewQuestion.length - 1;
    if (!isLast) {
      setActiveQuestionIndex((prev) => prev + 1);
      return;
    }
    await generateNextQuestion();
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p>Loading interview...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center p-8 bg-red-50 rounded-lg border border-red-200">
          <h2 className="text-xl font-semibold text-red-800 mb-2">Error</h2>
          <p className="text-red-600 mb-4">{error}</p>
          <Link href="/dashboard">
            <Button>Back to Dashboard</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
        {/* Questions */}
        <QuestionsSection
          mockInterviewQuestion={mockInterviewQuestion}
          activeQuestionIndex={activeQuestionIndex}
        />
        {/* video or audion recording */}
        <RecordAnswerSection
          mockInterviewQuestion={mockInterviewQuestion}
          activeQuestionIndex={activeQuestionIndex}
          interviewData={interViewData}
          onAnswerSaved={handleAnswerSaved}
        />
      </div>
      <div className="flex justify-end gap-6">
        {activeQuestionIndex > 0 && <Button disabled={generatingNext} onClick={() => setActiveQuestionIndex(activeQuestionIndex - 1)}>Previous Question</Button>}
        {activeQuestionIndex != mockInterviewQuestion?.length - 1 && <Button disabled={generatingNext} onClick={handleNextQuestion}>Next Question</Button>}
        {/* Show Next Question button only if we haven't reached max questions */}
        {activeQuestionIndex == mockInterviewQuestion?.length - 1 && mockInterviewQuestion?.length < maxQuestionCount &&
          <Button disabled={generatingNext} onClick={handleNextQuestion}>{generatingNext ? 'Generating...' : 'Next Question'}</Button>}
        {/* Show Finish Interview button only if we've reached max questions */}
        {activeQuestionIndex == mockInterviewQuestion?.length - 1 && mockInterviewQuestion?.length >= maxQuestionCount &&
          <Link href={'/dashboard/interview/' + params.interviewId + '/feedback'}>
            <Button className="bg-green-600 hover:bg-green-700">Finish Interview</Button>
          </Link>}
      </div>
    </div>
  );
};

export default StartInterview;
