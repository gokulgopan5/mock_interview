import { ConnectorConfig, DataConnect, QueryRef, QueryPromise, MutationRef, MutationPromise } from 'firebase/data-connect';

export const connectorConfig: ConnectorConfig;

export type TimestampString = string;
export type UUIDString = string;
export type Int64String = string;
export type DateString = string;




export interface CreateMockInterviewData {
  mockInterview_insert: MockInterview_Key;
}

export interface CreateMockInterviewVariables {
  interviewScenarioId: UUIDString;
  audioRecordingUrl?: string | null;
  videoRecordingUrl?: string | null;
  transcript?: string | null;
  feedbackSummary: string;
  overallRating: number;
}

export interface CreateUserData {
  user_insert: User_Key;
}

export interface CreateUserVariables {
  displayName: string;
  email: string;
  password: string;
}

export interface FeedbackItem_Key {
  id: UUIDString;
  __typename?: 'FeedbackItem_Key';
}

export interface GetInterviewScenariosData {
  interviewScenarios: ({
    id: UUIDString;
    name: string;
    description: string;
    category: string;
    estimatedDuration?: number | null;
  } & InterviewScenario_Key)[];
}

export interface GetMockInterviewsForUserData {
  mockInterviews: ({
    id: UUIDString;
    interviewScenario: {
      name: string;
      description: string;
      category: string;
      estimatedDuration?: number | null;
    };
      conductedAt: TimestampString;
      feedbackSummary: string;
      overallRating: number;
  } & MockInterview_Key)[];
}

export interface InterviewScenario_Key {
  id: UUIDString;
  __typename?: 'InterviewScenario_Key';
}

export interface JobPosting_Key {
  id: UUIDString;
  __typename?: 'JobPosting_Key';
}

export interface MockInterview_Key {
  id: UUIDString;
  __typename?: 'MockInterview_Key';
}

export interface User_Key {
  id: UUIDString;
  __typename?: 'User_Key';
}

interface CreateUserRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: CreateUserVariables): MutationRef<CreateUserData, CreateUserVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: CreateUserVariables): MutationRef<CreateUserData, CreateUserVariables>;
  operationName: string;
}
export const createUserRef: CreateUserRef;

export function createUser(vars: CreateUserVariables): MutationPromise<CreateUserData, CreateUserVariables>;
export function createUser(dc: DataConnect, vars: CreateUserVariables): MutationPromise<CreateUserData, CreateUserVariables>;

interface GetInterviewScenariosRef {
  /* Allow users to create refs without passing in DataConnect */
  (): QueryRef<GetInterviewScenariosData, undefined>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect): QueryRef<GetInterviewScenariosData, undefined>;
  operationName: string;
}
export const getInterviewScenariosRef: GetInterviewScenariosRef;

export function getInterviewScenarios(): QueryPromise<GetInterviewScenariosData, undefined>;
export function getInterviewScenarios(dc: DataConnect): QueryPromise<GetInterviewScenariosData, undefined>;

interface CreateMockInterviewRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: CreateMockInterviewVariables): MutationRef<CreateMockInterviewData, CreateMockInterviewVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: CreateMockInterviewVariables): MutationRef<CreateMockInterviewData, CreateMockInterviewVariables>;
  operationName: string;
}
export const createMockInterviewRef: CreateMockInterviewRef;

export function createMockInterview(vars: CreateMockInterviewVariables): MutationPromise<CreateMockInterviewData, CreateMockInterviewVariables>;
export function createMockInterview(dc: DataConnect, vars: CreateMockInterviewVariables): MutationPromise<CreateMockInterviewData, CreateMockInterviewVariables>;

interface GetMockInterviewsForUserRef {
  /* Allow users to create refs without passing in DataConnect */
  (): QueryRef<GetMockInterviewsForUserData, undefined>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect): QueryRef<GetMockInterviewsForUserData, undefined>;
  operationName: string;
}
export const getMockInterviewsForUserRef: GetMockInterviewsForUserRef;

export function getMockInterviewsForUser(): QueryPromise<GetMockInterviewsForUserData, undefined>;
export function getMockInterviewsForUser(dc: DataConnect): QueryPromise<GetMockInterviewsForUserData, undefined>;

