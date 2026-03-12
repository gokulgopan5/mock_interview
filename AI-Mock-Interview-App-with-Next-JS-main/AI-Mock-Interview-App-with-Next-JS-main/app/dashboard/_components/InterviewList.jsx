"use client";
import { getMockInterviewsByUser } from "@/utils/firebase-db";
import React, { useEffect, useState } from "react";
import InterviewItemCard from "./InterviewItemCard"

// Mock user for development without Clerk
const mockUser = {
  id: "demo-user",
  primaryEmailAddress: {
    emailAddress: "demo@example.com"
  }
};

const InterviewList = () => {
  const user = mockUser;
  const [InterviewList, setInterviewList] = useState([]);
  useEffect(() => {
    GetInterviewList();
  }, []);
  const GetInterviewList = async () => {
    const result = await getMockInterviewsByUser(user?.primaryEmailAddress?.emailAddress);
    
    console.log(
      "🚀 ~ file: InterviewList.jsx:14 ~ GetInterviewList ~ result:",
      result
    );
    setInterviewList(result);
  };
  return (
    <div>
      <h2 className="font-medium text-xl">Previous Mock Interview</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 my-3">
        {InterviewList&&InterviewList.map((interview,index)=>(
            <InterviewItemCard interview={interview} key={index}/>
        ))}
      </div>
    </div>
  );
};

export default InterviewList;
