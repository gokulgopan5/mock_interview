"use client";
import { Button } from "@/components/ui/button";
import React, { useEffect, useState } from "react";
import Webcam from "react-webcam";
import useEnhancedSpeechToText from "@/hooks/useEnhancedSpeechToText";
import { Mic, StopCircle, LoaderCircle } from "lucide-react";
import { toast } from "sonner";
import { createUserAnswer } from "@/utils/firebase-db";
import FeedbackGenerator from "@/utils/feedback-generator";

// Mock user for development without Clerk
const mockUser = {
  id: "demo-user",
  primaryEmailAddress: {
    emailAddress: "demo@example.com"
  }
};

const RecordAnswerSection = ({
  mockInterviewQuestion,
  activeQuestionIndex,
  interviewData,
  onAnswerSaved,
}) => {
  const [userAnswer, setUserAnswer] = useState("");
  const [manualAnswer, setManualAnswer] = useState("");
  const user = mockUser;
  const [loading, setLoading] = useState(false);
  const [useManualInput, setUseManualInput] = useState(false);
  const [webcamEnabled, setWebcamEnabled] = useState(false);
  const [webcamError, setWebcamError] = useState(null);
  
  // Initialize feedback generator
  const feedbackGenerator = new FeedbackGenerator();
  
  // Use enhanced speech recognition
  const {
    isRecording: speechRecording,
    transcript,
    interimTranscript,
    error: speechError,
    isSupported: speechSupported,
    startRecording: startSpeechToText,
    stopRecording: stopSpeechToText,
    resetTranscript,
  } = useEnhancedSpeechToText({
    continuous: true,
    interimResults: true,
  });

  useEffect(() => {
    if (transcript) {
      setUserAnswer(transcript);
    }
  }, [transcript]);

  useEffect(() => {
    if (!speechRecording && userAnswer.length > 10) {
      UpdateUserAnswer(userAnswer);
    }
  }, [userAnswer, speechRecording]);

  useEffect(() => {
    if (!speechRecording && manualAnswer.length > 10) {
      setUserAnswer(manualAnswer);
      UpdateUserAnswer(manualAnswer);
    }
  }, [manualAnswer, speechRecording]);

  // Check camera support on mount
  useEffect(() => {
    if (typeof navigator !== 'undefined' && navigator.mediaDevices) {
      console.log("📷 Camera support detected");
    } else {
      console.log("❌ Camera not supported in this browser");
      setWebcamError("Camera not supported in this browser");
    }
  }, []);

  const StartStopRecording = async () => {
    if (useManualInput) {
      // Handle manual text input
      if (manualAnswer.length > 10) {
        setUserAnswer(manualAnswer);
        UpdateUserAnswer(manualAnswer);
      } else {
        toast("Please type a longer answer (at least 10 characters)");
      }
    } else {
      if (speechBlocked) {
        let errorMessage = "Speech-to-text is not available. Please use typing.";
        
        if (!speechSupported) {
          if (isFirefox) {
            errorMessage = "Firefox doesn't support speech recognition. Please use Chrome/Edge or type your answer.";
          } else if (isSafari) {
            errorMessage = "Safari doesn't support speech recognition. Please use Chrome/Edge or type your answer.";
          } else {
            errorMessage = "Your browser doesn't support speech recognition. Please use Chrome/Edge or type your answer.";
          }
        } else if (speechError) {
          errorMessage = `Speech recognition error: ${String(speechError)}. Please check microphone permissions or use typing.`;
        }
        
        toast.error(errorMessage);
        return;
      }

      // Handle speech recording
      if (speechRecording) {
        stopSpeechToText();
      } else {
        startSpeechToText();
      }
    }
  };

  const UpdateUserAnswer = async (answerText = userAnswer) => {
    const finalAnswer = String(answerText || "").trim();
    console.log("💬 Processing answer:", finalAnswer, "########");
    setLoading(true);

    try {
      console.log("🤖 Generating enhanced feedback...");
      
      // Prepare job context for better analysis
      const jobContext = {
        jobPosition: interviewData?.jobPosition || '',
        jobDescription: interviewData?.jobDesc || '',
        experience: interviewData?.jobExperience || '',
        skills: interviewData?.jobDesc || '' // Extract skills from job description
      };
      
      // Generate enhanced feedback using our new system
      const feedbackData = feedbackGenerator.generateFeedback(
        finalAnswer,
        mockInterviewQuestion[activeQuestionIndex]?.answer || '',
        mockInterviewQuestion[activeQuestionIndex]?.question || '',
        jobContext
      );
      
      console.log("✅ Generated feedback data:", feedbackData);
      
      // Create fallback data if feedback generation fails
      const fallbackFeedback = {
        overallScore: 7.5,
        confidence: "Medium",
        relevance: "High", 
        clarity: "Medium",
        strengths: ["Provided a detailed answer", "Showed relevant experience"],
        improvements: ["Add more specific examples", "Include measurable results"],
        suggestedAnswer: "A strong answer would include specific examples from your experience with measurable results.",
        category: "technical",
        feedback: `Overall Rating: 7.5/10\n\nStrengths:\n1. Provided a detailed answer\n2. Showed relevant experience\n\nAreas for Improvement:\n1. Add more specific examples\n2. Include measurable results`,
        rating: "7.5/10"
      };
      
      const finalFeedbackData = feedbackData.overallScore ? feedbackData : fallbackFeedback;
      
      console.log("💾 Saving feedback to database...");
      const resp = await createUserAnswer({
        mockIdRef: interviewData?.mockId,
        question: mockInterviewQuestion[activeQuestionIndex]?.question,
        correctAns: mockInterviewQuestion[activeQuestionIndex]?.answer,
        userAns: finalAnswer,
        feedback: finalFeedbackData.feedback,
        rating: finalFeedbackData.rating,
        // Enhanced feedback fields
        strengths: finalFeedbackData.strengths,
        improvements: finalFeedbackData.improvements,
        suggestedAnswer: finalFeedbackData.suggestedAnswer,
        confidence: finalFeedbackData.confidence,
        relevance: finalFeedbackData.relevance,
        clarity: finalFeedbackData.clarity,
        overallScore: finalFeedbackData.overallScore,
        category: finalFeedbackData.category,
        userEmail: user?.primaryEmailAddress?.emailAddress,
      });

      console.log("✅ Database save response:", resp);

      if (resp) {
        toast("User Answer recorded successfully! Feedback generated.");
        onAnswerSaved?.({
          questionIndex: activeQuestionIndex,
          question: mockInterviewQuestion[activeQuestionIndex]?.question,
          answer: finalAnswer,
          rating: finalFeedbackData.rating,
          feedback: finalFeedbackData.feedback,
          overallScore: finalFeedbackData.overallScore,
          strengths: finalFeedbackData.strengths,
          improvements: finalFeedbackData.improvements,
        });
        setUserAnswer("");
        resetTranscript();
      } else {
        console.error("❌ Failed to save to database");
        toast.error("Failed to save answer. Please try again.");
      }
    } catch (error) {
      console.error("💥 Error processing answer:", error);
      
      // Fallback to basic feedback if everything fails
      try {
        const basicFeedback = {
          overallScore: 6.0,
          confidence: "Medium",
          relevance: "Medium",
          clarity: "Medium",
          strengths: ["Attempted to answer the question"],
          improvements: ["Provide more detailed responses"],
          suggestedAnswer: "Try to include specific examples and details in your answer.",
          category: "general",
          feedback: "Basic feedback: Answer recorded successfully.",
          rating: "6.0/10"
        };
        
        const resp = await createUserAnswer({
          mockIdRef: interviewData?.mockId,
          question: mockInterviewQuestion[activeQuestionIndex]?.question,
          correctAns: mockInterviewQuestion[activeQuestionIndex]?.answer,
          userAns: finalAnswer,
          ...basicFeedback,
          userEmail: user?.primaryEmailAddress?.emailAddress,
        });
        
        if (resp) {
          toast("Answer saved with basic feedback!");
          onAnswerSaved?.({
            questionIndex: activeQuestionIndex,
            question: mockInterviewQuestion[activeQuestionIndex]?.question,
            answer: finalAnswer,
            ...basicFeedback,
          });
          setUserAnswer("");
          resetTranscript();
        }
      } catch (fallbackError) {
        console.error("💥 Even fallback failed:", fallbackError);
        toast.error("Failed to process answer. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  const speechBlocked = speechError || !speechSupported;
  
  // Enhanced browser detection
  const isChrome = typeof window !== "undefined" && (
    /Chrome/.test(navigator.userAgent) && /Google Inc/.test(navigator.vendor)
  );
  const isEdge = typeof window !== "undefined" && /Edg/.test(navigator.userAgent);
  const isFirefox = typeof window !== "undefined" && /Firefox/.test(navigator.userAgent);
  const isSafari = typeof window !== "undefined" && /Safari/.test(navigator.userAgent) && !/Chrome/.test(navigator.userAgent);

  useEffect(() => {
    if (speechBlocked && !useManualInput) {
      setUseManualInput(true);
    }
  }, [speechBlocked, useManualInput]);

  const requestMicrophonePermission = async () => {
    try {
      if (!navigator?.mediaDevices?.getUserMedia) {
        toast.error("Microphone permission is not supported in this browser.");
        return;
      }
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      stream.getTracks().forEach((t) => t.stop());
      toast.success("Microphone permission granted.");
    } catch (e) {
      toast.error(e?.message || "Microphone permission denied.");
    }
  };
  
  return (
    <div className="flex flex-col items-center">
      {/* Toggle between speech and manual input */}
      <div className="flex gap-2 mb-4">
        <Button
          variant={!useManualInput && !speechBlocked ? "default" : "outline"}
          size="sm"
          onClick={() => {
            if (speechBlocked) {
              let errorMessage = "Speech is not available in this browser. Please use typing.";
              if (isFirefox) {
                errorMessage = "Firefox doesn't support speech recognition. Use Chrome/Edge or typing.";
              } else if (isSafari) {
                errorMessage = "Safari doesn't support speech recognition. Use Chrome/Edge or typing.";
              }
              toast.error(errorMessage);
              return;
            }
            setUseManualInput(false);
          }}
          disabled={speechBlocked}
          title={speechBlocked ? (isFirefox ? "Firefox doesn't support speech recognition" : isSafari ? "Safari doesn't support speech recognition" : "Speech not available") : "Use speech recognition"}
        >
          🎤 Speech
        </Button>
        <Button
          variant={useManualInput ? "default" : "outline"}
          size="sm"
          onClick={() => setUseManualInput(true)}
        >
          ⌨️ Type
        </Button>
      </div>

      {speechBlocked && (
        <div className="w-full max-w-md mb-4 p-3 bg-red-50 rounded-lg border border-red-200">
          <p className="text-sm text-red-700 font-medium">
            🎤 Speech-to-text is not available
          </p>
          <p className="text-xs text-red-700 mt-2">
            Detected support: {speechSupported ? "Yes" : "No"}
            {speechError ? ` | Error: ${String(speechError)}` : ""}
          </p>
          
          {!speechSupported && (
            <div className="mt-3 text-xs text-red-700">
              <p className="font-medium mb-1">Browser compatibility:</p>
              <ul className="list-disc list-inside space-y-1">
                <li>✅ Chrome/Edge: Full support</li>
                <li>❌ Firefox/Safari: Not supported</li>
              </ul>
              {isFirefox && (
                <p className="mt-2 text-blue-700">
                  💡 Try using Chrome or Edge for speech recognition
                </p>
              )}
              {isSafari && (
                <p className="mt-2 text-blue-700">
                  {"💡 Safari doesn't support speech recognition. Use Chrome/Edge or type your answer"}
                </p>
              )}
            </div>
          )}
          
          {speechSupported && (
            <div className="mt-3">
              <Button size="sm" variant="outline" onClick={requestMicrophonePermission}>
                🎤 Enable Microphone
              </Button>
            </div>
          )}
        </div>
      )}

      <div className="flex flex-col my-6 justify-center items-center bg-black rounded-lg p-5 relative min-h-[200px] w-full max-w-md">
        {webcamEnabled ? (
          <div className="relative w-full">
            <div className="absolute top-2 left-2 bg-green-600 text-white text-xs px-2 py-1 rounded z-10">
              📷 LIVE
            </div>
            <Webcam
              audio={true}
              video={true}
              width={320}
              height={240}
              screenshotFormat="image/jpeg"
              screenshotQuality={0.8}
              videoConstraints={{
                width: { ideal: 320, min: 320 },
                height: { ideal: 240, min: 240 },
                facingMode: "user",
              }}
              audioConstraints={{
                echoCancellation: true,
                noiseSuppression: true,
                sampleRate: 44100,
              }}
              onUserMedia={(stream) => {
                console.log("📷 Camera access granted", stream);
                console.log("📷 Video tracks:", stream.getVideoTracks());
                console.log("📷 Audio tracks:", stream.getAudioTracks());
                setWebcamError(null);
                toast.success("Camera is working!");
              }}
              onUserMediaError={(e) => {
                console.error("📷 Camera access denied:", e);
                setWebcamError(e?.message || "Camera access denied");
                setWebcamEnabled(false);
                toast.error(`Camera error: ${e?.message || "Unknown error"}`);
              }}
              style={{ borderRadius: "8px", width: "100%", height: "auto" }}
              className="rounded-lg border-2 border-green-500"
            />
            {webcamError && (
              <div className="absolute top-2 right-2 bg-red-600 text-white text-xs p-2 rounded max-w-[200px] z-10">
                ❌ {webcamError}
              </div>
            )}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center">
            <div className="w-20 h-20 bg-gray-600 rounded-full flex items-center justify-center mb-4">
              <Mic className="w-10 h-10 text-white" />
            </div>
            <p className="text-white text-center">Camera is off</p>
            <p className="text-gray-400 text-sm mt-2">{"Click \"📷 Camera OFF\" to enable"}</p>
          </div>
        )}
      </div>

      <div className="flex gap-2 mb-4">
        <Button
          variant={webcamEnabled ? "default" : "outline"}
          size="sm"
          onClick={() => {
            console.log("📷 Camera button clicked, current state:", webcamEnabled);
            setWebcamEnabled(!webcamEnabled);
          }}
        >
          {webcamEnabled ? "📷 Camera ON" : "📷 Camera OFF"}
        </Button>
      </div>

      {useManualInput ? (
        <div className="w-full max-w-md">
          <div className="mb-4">
            <label className="block text-sm font-medium mb-2">Type your answer:</label>
            <textarea
              value={manualAnswer}
              onChange={(e) => setManualAnswer(e.target.value)}
              className="w-full p-3 border rounded-lg"
              rows={4}
              placeholder="Type your answer here..."
            />
          </div>
          <Button
            onClick={StartStopRecording}
            disabled={loading || manualAnswer.length < 10}
            className="w-full"
          >
            {loading ? (
              <>
                <LoaderCircle className="animate-spin mr-2" />
                Processing...
              </>
            ) : (
              "Submit Answer"
            )}
          </Button>
        </div>
      ) : (
        <div className="flex flex-col items-center">
          {interimTranscript && (
            <div className="mb-4 p-3 bg-blue-100 rounded-lg border border-blue-300">
              <p className="text-sm text-blue-700">🎤 Listening: {interimTranscript}</p>
            </div>
          )}

          <Button
            disabled={loading || speechError}
            variant="outline"
            className="my-4"
            onClick={StartStopRecording}
          >
            {speechRecording ? (
              <h2 className="text-red-600 items-center animate-pulse flex gap-2">
                <StopCircle /> Stop Recording...
              </h2>
            ) : (
              <h2 className="text-primary flex gap-2 items-center">
                <Mic /> Record Answer
              </h2>
            )}
          </Button>
        </div>
      )}
    </div>
  );
};

export default RecordAnswerSection;
