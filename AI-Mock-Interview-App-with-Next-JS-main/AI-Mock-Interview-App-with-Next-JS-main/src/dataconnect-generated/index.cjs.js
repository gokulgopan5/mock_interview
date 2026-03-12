const { queryRef, executeQuery, mutationRef, executeMutation, validateArgs } = require('firebase/data-connect');

const connectorConfig = {
  connector: 'example',
  service: 'ai-mock-interview-app-with-next-js-main',
  location: 'us-east4'
};
exports.connectorConfig = connectorConfig;

const createUserRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return mutationRef(dcInstance, 'CreateUser', inputVars);
}
createUserRef.operationName = 'CreateUser';
exports.createUserRef = createUserRef;

exports.createUser = function createUser(dcOrVars, vars) {
  return executeMutation(createUserRef(dcOrVars, vars));
};

const getInterviewScenariosRef = (dc) => {
  const { dc: dcInstance} = validateArgs(connectorConfig, dc, undefined);
  dcInstance._useGeneratedSdk();
  return queryRef(dcInstance, 'GetInterviewScenarios');
}
getInterviewScenariosRef.operationName = 'GetInterviewScenarios';
exports.getInterviewScenariosRef = getInterviewScenariosRef;

exports.getInterviewScenarios = function getInterviewScenarios(dc) {
  return executeQuery(getInterviewScenariosRef(dc));
};

const createMockInterviewRef = (dcOrVars, vars) => {
  const { dc: dcInstance, vars: inputVars} = validateArgs(connectorConfig, dcOrVars, vars, true);
  dcInstance._useGeneratedSdk();
  return mutationRef(dcInstance, 'CreateMockInterview', inputVars);
}
createMockInterviewRef.operationName = 'CreateMockInterview';
exports.createMockInterviewRef = createMockInterviewRef;

exports.createMockInterview = function createMockInterview(dcOrVars, vars) {
  return executeMutation(createMockInterviewRef(dcOrVars, vars));
};

const getMockInterviewsForUserRef = (dc) => {
  const { dc: dcInstance} = validateArgs(connectorConfig, dc, undefined);
  dcInstance._useGeneratedSdk();
  return queryRef(dcInstance, 'GetMockInterviewsForUser');
}
getMockInterviewsForUserRef.operationName = 'GetMockInterviewsForUser';
exports.getMockInterviewsForUserRef = getMockInterviewsForUserRef;

exports.getMockInterviewsForUser = function getMockInterviewsForUser(dc) {
  return executeQuery(getMockInterviewsForUserRef(dc));
};
