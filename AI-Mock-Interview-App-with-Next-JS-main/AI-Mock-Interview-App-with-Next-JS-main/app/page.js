"use client";

import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";

export default function Home() {
  const router = useRouter();

  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-8">
      <h1 className="text-4xl font-bold mb-4">AI Mock Interview</h1>
      <p className="text-gray-600 mb-8 text-center max-w-md">
        Practice your interview skills with AI-powered questions and feedback
      </p>
      <Button onClick={() => router.push("/dashboard")}>
        Get Started
      </Button>
    </div>
  );
}
