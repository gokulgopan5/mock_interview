import { queryRef, executeQuery, mutationRef, executeMutation, validateArgs } from 'firebase/data-connect';

export const connectorConfig = {
  connector: 'example',
  service: 'ai-mock-interview-app-with-next-js-main',
  location: 'us-east4'
};

export const createUserRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return mutationRef(dcInstance, 'CreateUser', inputVars);
}
createUserRef.operationName = 'CreateUser';

export function createUser(dcOrVars, vars) {
  return executeMutation(createUserRef(dcOrVars, vars));
}

export const getInterviewScenariosRef = (dc) => {
  const { dc: dcInstance} = validateArgs(connectorConfig, dc, undefined);
  dcInstance._useGeneratedSdk();
  return queryRef(dcInstance, 'GetInterviewScenarios');
}
getInterviewScenariosRef.operationName = 'GetInterviewScenarios';

export function getInterviewScenarios(dc) {
  return executeQuery(getInterviewScenariosRef(dc));
}

export const createMockInterviewRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return mutationRef(dcInstance, 'CreateMockInterview', inputVars);
}
createMockInterviewRef.operationName = 'CreateMockInterview';

export function createMockInterview(dcOrVars, vars) {
  return executeMutation(createMockInterviewRef(dcOrVars, vars));
}

export const getMockInterviewsForUserRef = (dc) => {
  const { dc: dcInstance} = validateArgs(connectorConfig, dc, undefined);
  dcInstance._useGeneratedSdk();
  return queryRef(dcInstance, 'GetMockInterviewsForUser');
}
getMockInterviewsForUserRef.operationName = 'GetMockInterviewsForUser';

export function getMockInterviewsForUser(dc) {
  return executeQuery(getMockInterviewsForUserRef(dc));
}

