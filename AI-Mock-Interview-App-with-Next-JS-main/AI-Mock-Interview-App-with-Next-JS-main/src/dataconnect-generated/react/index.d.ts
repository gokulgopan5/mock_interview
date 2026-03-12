import { CreateUserData, CreateUserVariables, GetInterviewScenariosData, CreateMockInterviewData, CreateMockInterviewVariables, GetMockInterviewsForUserData } from '../';
import { UseDataConnectQueryResult, useDataConnectQueryOptions, UseDataConnectMutationResult, useDataConnectMutationOptions} from '@tanstack-query-firebase/react/data-connect';
import { UseQueryResult, UseMutationResult} from '@tanstack/react-query';
import { DataConnect } from 'firebase/data-connect';
import { FirebaseError } from 'firebase/app';


export function useCreateUser(options?: useDataConnectMutationOptions<CreateUserData, FirebaseError, CreateUserVariables>): UseDataConnectMutationResult<CreateUserData, CreateUserVariables>;
export function useCreateUser(dc: DataConnect, options?: useDataConnectMutationOptions<CreateUserData, FirebaseError, CreateUserVariables>): UseDataConnectMutationResult<CreateUserData, CreateUserVariables>;

export function useGetInterviewScenarios(options?: useDataConnectQueryOptions<GetInterviewScenariosData>): UseDataConnectQueryResult<GetInterviewScenariosData, undefined>;
export function useGetInterviewScenarios(dc: DataConnect, options?: useDataConnectQueryOptions<GetInterviewScenariosData>): UseDataConnectQueryResult<GetInterviewScenariosData, undefined>;

export function useCreateMockInterview(options?: useDataConnectMutationOptions<CreateMockInterviewData, FirebaseError, CreateMockInterviewVariables>): UseDataConnectMutationResult<CreateMockInterviewData, CreateMockInterviewVariables>;
export function useCreateMockInterview(dc: DataConnect, options?: useDataConnectMutationOptions<CreateMockInterviewData, FirebaseError, CreateMockInterviewVariables>): UseDataConnectMutationResult<CreateMockInterviewData, CreateMockInterviewVariables>;

export function useGetMockInterviewsForUser(options?: useDataConnectQueryOptions<GetMockInterviewsForUserData>): UseDataConnectQueryResult<GetMockInterviewsForUserData, undefined>;
export function useGetMockInterviewsForUser(dc: DataConnect, options?: useDataConnectQueryOptions<GetMockInterviewsForUserData>): UseDataConnectQueryResult<GetMockInterviewsForUserData, undefined>;
