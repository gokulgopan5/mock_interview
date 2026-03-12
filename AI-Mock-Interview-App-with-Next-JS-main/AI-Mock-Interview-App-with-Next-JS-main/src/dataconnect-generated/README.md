# Generated TypeScript README
This README will guide you through the process of using the generated JavaScript SDK package for the connector `example`. It will also provide examples on how to use your generated SDK to call your Data Connect queries and mutations.

**If you're looking for the `React README`, you can find it at [`dataconnect-generated/react/README.md`](./react/README.md)**

***NOTE:** This README is generated alongside the generated SDK. If you make changes to this file, they will be overwritten when the SDK is regenerated.*

# Table of Contents
- [**Overview**](#generated-javascript-readme)
- [**Accessing the connector**](#accessing-the-connector)
  - [*Connecting to the local Emulator*](#connecting-to-the-local-emulator)
- [**Queries**](#queries)
  - [*GetInterviewScenarios*](#getinterviewscenarios)
  - [*GetMockInterviewsForUser*](#getmockinterviewsforuser)
- [**Mutations**](#mutations)
  - [*CreateUser*](#createuser)
  - [*CreateMockInterview*](#createmockinterview)

# Accessing the connector
A connector is a collection of Queries and Mutations. One SDK is generated for each connector - this SDK is generated for the connector `example`. You can find more information about connectors in the [Data Connect documentation](https://firebase.google.com/docs/data-connect#how-does).

You can use this generated SDK by importing from the package `@dataconnect/generated` as shown below. Both CommonJS and ESM imports are supported.

You can also follow the instructions from the [Data Connect documentation](https://firebase.google.com/docs/data-connect/web-sdk#set-client).

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig } from '@dataconnect/generated';

const dataConnect = getDataConnect(connectorConfig);
```

## Connecting to the local Emulator
By default, the connector will connect to the production service.

To connect to the emulator, you can use the following code.
You can also follow the emulator instructions from the [Data Connect documentation](https://firebase.google.com/docs/data-connect/web-sdk#instrument-clients).

```typescript
import { connectDataConnectEmulator, getDataConnect } from 'firebase/data-connect';
import { connectorConfig } from '@dataconnect/generated';

const dataConnect = getDataConnect(connectorConfig);
connectDataConnectEmulator(dataConnect, 'localhost', 9399);
```

After it's initialized, you can call your Data Connect [queries](#queries) and [mutations](#mutations) from your generated SDK.

# Queries

There are two ways to execute a Data Connect Query using the generated Web SDK:
- Using a Query Reference function, which returns a `QueryRef`
  - The `QueryRef` can be used as an argument to `executeQuery()`, which will execute the Query and return a `QueryPromise`
- Using an action shortcut function, which returns a `QueryPromise`
  - Calling the action shortcut function will execute the Query and return a `QueryPromise`

The following is true for both the action shortcut function and the `QueryRef` function:
- The `QueryPromise` returned will resolve to the result of the Query once it has finished executing
- If the Query accepts arguments, both the action shortcut function and the `QueryRef` function accept a single argument: an object that contains all the required variables (and the optional variables) for the Query
- Both functions can be called with or without passing in a `DataConnect` instance as an argument. If no `DataConnect` argument is passed in, then the generated SDK will call `getDataConnect(connectorConfig)` behind the scenes for you.

Below are examples of how to use the `example` connector's generated functions to execute each query. You can also follow the examples from the [Data Connect documentation](https://firebase.google.com/docs/data-connect/web-sdk#using-queries).

## GetInterviewScenarios
You can execute the `GetInterviewScenarios` query using the following action shortcut function, or by calling `executeQuery()` after calling the following `QueryRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
getInterviewScenarios(): QueryPromise<GetInterviewScenariosData, undefined>;

interface GetInterviewScenariosRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (): QueryRef<GetInterviewScenariosData, undefined>;
}
export const getInterviewScenariosRef: GetInterviewScenariosRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `QueryRef` function.
```typescript
getInterviewScenarios(dc: DataConnect): QueryPromise<GetInterviewScenariosData, undefined>;

interface GetInterviewScenariosRef {
  ...
  (dc: DataConnect): QueryRef<GetInterviewScenariosData, undefined>;
}
export const getInterviewScenariosRef: GetInterviewScenariosRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the getInterviewScenariosRef:
```typescript
const name = getInterviewScenariosRef.operationName;
console.log(name);
```

### Variables
The `GetInterviewScenarios` query has no variables.
### Return Type
Recall that executing the `GetInterviewScenarios` query returns a `QueryPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `GetInterviewScenariosData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
export interface GetInterviewScenariosData {
  interviewScenarios: ({
    id: UUIDString;
    name: string;
    description: string;
    category: string;
    estimatedDuration?: number | null;
  } & InterviewScenario_Key)[];
}
```
### Using `GetInterviewScenarios`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, getInterviewScenarios } from '@dataconnect/generated';


// Call the `getInterviewScenarios()` function to execute the query.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await getInterviewScenarios();

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await getInterviewScenarios(dataConnect);

console.log(data.interviewScenarios);

// Or, you can use the `Promise` API.
getInterviewScenarios().then((response) => {
  const data = response.data;
  console.log(data.interviewScenarios);
});
```

### Using `GetInterviewScenarios`'s `QueryRef` function

```typescript
import { getDataConnect, executeQuery } from 'firebase/data-connect';
import { connectorConfig, getInterviewScenariosRef } from '@dataconnect/generated';


// Call the `getInterviewScenariosRef()` function to get a reference to the query.
const ref = getInterviewScenariosRef();

// You can also pass in a `DataConnect` instance to the `QueryRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = getInterviewScenariosRef(dataConnect);

// Call `executeQuery()` on the reference to execute the query.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeQuery(ref);

console.log(data.interviewScenarios);

// Or, you can use the `Promise` API.
executeQuery(ref).then((response) => {
  const data = response.data;
  console.log(data.interviewScenarios);
});
```

## GetMockInterviewsForUser
You can execute the `GetMockInterviewsForUser` query using the following action shortcut function, or by calling `executeQuery()` after calling the following `QueryRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
getMockInterviewsForUser(): QueryPromise<GetMockInterviewsForUserData, undefined>;

interface GetMockInterviewsForUserRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (): QueryRef<GetMockInterviewsForUserData, undefined>;
}
export const getMockInterviewsForUserRef: GetMockInterviewsForUserRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `QueryRef` function.
```typescript
getMockInterviewsForUser(dc: DataConnect): QueryPromise<GetMockInterviewsForUserData, undefined>;

interface GetMockInterviewsForUserRef {
  ...
  (dc: DataConnect): QueryRef<GetMockInterviewsForUserData, undefined>;
}
export const getMockInterviewsForUserRef: GetMockInterviewsForUserRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the getMockInterviewsForUserRef:
```typescript
const name = getMockInterviewsForUserRef.operationName;
console.log(name);
```

### Variables
The `GetMockInterviewsForUser` query has no variables.
### Return Type
Recall that executing the `GetMockInterviewsForUser` query returns a `QueryPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `GetMockInterviewsForUserData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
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
```
### Using `GetMockInterviewsForUser`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, getMockInterviewsForUser } from '@dataconnect/generated';


// Call the `getMockInterviewsForUser()` function to execute the query.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await getMockInterviewsForUser();

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await getMockInterviewsForUser(dataConnect);

console.log(data.mockInterviews);

// Or, you can use the `Promise` API.
getMockInterviewsForUser().then((response) => {
  const data = response.data;
  console.log(data.mockInterviews);
});
```

### Using `GetMockInterviewsForUser`'s `QueryRef` function

```typescript
import { getDataConnect, executeQuery } from 'firebase/data-connect';
import { connectorConfig, getMockInterviewsForUserRef } from '@dataconnect/generated';


// Call the `getMockInterviewsForUserRef()` function to get a reference to the query.
const ref = getMockInterviewsForUserRef();

// You can also pass in a `DataConnect` instance to the `QueryRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = getMockInterviewsForUserRef(dataConnect);

// Call `executeQuery()` on the reference to execute the query.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeQuery(ref);

console.log(data.mockInterviews);

// Or, you can use the `Promise` API.
executeQuery(ref).then((response) => {
  const data = response.data;
  console.log(data.mockInterviews);
});
```

# Mutations

There are two ways to execute a Data Connect Mutation using the generated Web SDK:
- Using a Mutation Reference function, which returns a `MutationRef`
  - The `MutationRef` can be used as an argument to `executeMutation()`, which will execute the Mutation and return a `MutationPromise`
- Using an action shortcut function, which returns a `MutationPromise`
  - Calling the action shortcut function will execute the Mutation and return a `MutationPromise`

The following is true for both the action shortcut function and the `MutationRef` function:
- The `MutationPromise` returned will resolve to the result of the Mutation once it has finished executing
- If the Mutation accepts arguments, both the action shortcut function and the `MutationRef` function accept a single argument: an object that contains all the required variables (and the optional variables) for the Mutation
- Both functions can be called with or without passing in a `DataConnect` instance as an argument. If no `DataConnect` argument is passed in, then the generated SDK will call `getDataConnect(connectorConfig)` behind the scenes for you.

Below are examples of how to use the `example` connector's generated functions to execute each mutation. You can also follow the examples from the [Data Connect documentation](https://firebase.google.com/docs/data-connect/web-sdk#using-mutations).

## CreateUser
You can execute the `CreateUser` mutation using the following action shortcut function, or by calling `executeMutation()` after calling the following `MutationRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
createUser(vars: CreateUserVariables): MutationPromise<CreateUserData, CreateUserVariables>;

interface CreateUserRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (vars: CreateUserVariables): MutationRef<CreateUserData, CreateUserVariables>;
}
export const createUserRef: CreateUserRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `MutationRef` function.
```typescript
createUser(dc: DataConnect, vars: CreateUserVariables): MutationPromise<CreateUserData, CreateUserVariables>;

interface CreateUserRef {
  ...
  (dc: DataConnect, vars: CreateUserVariables): MutationRef<CreateUserData, CreateUserVariables>;
}
export const createUserRef: CreateUserRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the createUserRef:
```typescript
const name = createUserRef.operationName;
console.log(name);
```

### Variables
The `CreateUser` mutation requires an argument of type `CreateUserVariables`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:

```typescript
export interface CreateUserVariables {
  displayName: string;
  email: string;
  password: string;
}
```
### Return Type
Recall that executing the `CreateUser` mutation returns a `MutationPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `CreateUserData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
export interface CreateUserData {
  user_insert: User_Key;
}
```
### Using `CreateUser`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, createUser, CreateUserVariables } from '@dataconnect/generated';

// The `CreateUser` mutation requires an argument of type `CreateUserVariables`:
const createUserVars: CreateUserVariables = {
  displayName: ..., 
  email: ..., 
  password: ..., 
};

// Call the `createUser()` function to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await createUser(createUserVars);
// Variables can be defined inline as well.
const { data } = await createUser({ displayName: ..., email: ..., password: ..., });

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await createUser(dataConnect, createUserVars);

console.log(data.user_insert);

// Or, you can use the `Promise` API.
createUser(createUserVars).then((response) => {
  const data = response.data;
  console.log(data.user_insert);
});
```

### Using `CreateUser`'s `MutationRef` function

```typescript
import { getDataConnect, executeMutation } from 'firebase/data-connect';
import { connectorConfig, createUserRef, CreateUserVariables } from '@dataconnect/generated';

// The `CreateUser` mutation requires an argument of type `CreateUserVariables`:
const createUserVars: CreateUserVariables = {
  displayName: ..., 
  email: ..., 
  password: ..., 
};

// Call the `createUserRef()` function to get a reference to the mutation.
const ref = createUserRef(createUserVars);
// Variables can be defined inline as well.
const ref = createUserRef({ displayName: ..., email: ..., password: ..., });

// You can also pass in a `DataConnect` instance to the `MutationRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = createUserRef(dataConnect, createUserVars);

// Call `executeMutation()` on the reference to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeMutation(ref);

console.log(data.user_insert);

// Or, you can use the `Promise` API.
executeMutation(ref).then((response) => {
  const data = response.data;
  console.log(data.user_insert);
});
```

## CreateMockInterview
You can execute the `CreateMockInterview` mutation using the following action shortcut function, or by calling `executeMutation()` after calling the following `MutationRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
createMockInterview(vars: CreateMockInterviewVariables): MutationPromise<CreateMockInterviewData, CreateMockInterviewVariables>;

interface CreateMockInterviewRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (vars: CreateMockInterviewVariables): MutationRef<CreateMockInterviewData, CreateMockInterviewVariables>;
}
export const createMockInterviewRef: CreateMockInterviewRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `MutationRef` function.
```typescript
createMockInterview(dc: DataConnect, vars: CreateMockInterviewVariables): MutationPromise<CreateMockInterviewData, CreateMockInterviewVariables>;

interface CreateMockInterviewRef {
  ...
  (dc: DataConnect, vars: CreateMockInterviewVariables): MutationRef<CreateMockInterviewData, CreateMockInterviewVariables>;
}
export const createMockInterviewRef: CreateMockInterviewRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the createMockInterviewRef:
```typescript
const name = createMockInterviewRef.operationName;
console.log(name);
```

### Variables
The `CreateMockInterview` mutation requires an argument of type `CreateMockInterviewVariables`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:

```typescript
export interface CreateMockInterviewVariables {
  interviewScenarioId: UUIDString;
  audioRecordingUrl?: string | null;
  videoRecordingUrl?: string | null;
  transcript?: string | null;
  feedbackSummary: string;
  overallRating: number;
}
```
### Return Type
Recall that executing the `CreateMockInterview` mutation returns a `MutationPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `CreateMockInterviewData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
export interface CreateMockInterviewData {
  mockInterview_insert: MockInterview_Key;
}
```
### Using `CreateMockInterview`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, createMockInterview, CreateMockInterviewVariables } from '@dataconnect/generated';

// The `CreateMockInterview` mutation requires an argument of type `CreateMockInterviewVariables`:
const createMockInterviewVars: CreateMockInterviewVariables = {
  interviewScenarioId: ..., 
  audioRecordingUrl: ..., // optional
  videoRecordingUrl: ..., // optional
  transcript: ..., // optional
  feedbackSummary: ..., 
  overallRating: ..., 
};

// Call the `createMockInterview()` function to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await createMockInterview(createMockInterviewVars);
// Variables can be defined inline as well.
const { data } = await createMockInterview({ interviewScenarioId: ..., audioRecordingUrl: ..., videoRecordingUrl: ..., transcript: ..., feedbackSummary: ..., overallRating: ..., });

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await createMockInterview(dataConnect, createMockInterviewVars);

console.log(data.mockInterview_insert);

// Or, you can use the `Promise` API.
createMockInterview(createMockInterviewVars).then((response) => {
  const data = response.data;
  console.log(data.mockInterview_insert);
});
```

### Using `CreateMockInterview`'s `MutationRef` function

```typescript
import { getDataConnect, executeMutation } from 'firebase/data-connect';
import { connectorConfig, createMockInterviewRef, CreateMockInterviewVariables } from '@dataconnect/generated';

// The `CreateMockInterview` mutation requires an argument of type `CreateMockInterviewVariables`:
const createMockInterviewVars: CreateMockInterviewVariables = {
  interviewScenarioId: ..., 
  audioRecordingUrl: ..., // optional
  videoRecordingUrl: ..., // optional
  transcript: ..., // optional
  feedbackSummary: ..., 
  overallRating: ..., 
};

// Call the `createMockInterviewRef()` function to get a reference to the mutation.
const ref = createMockInterviewRef(createMockInterviewVars);
// Variables can be defined inline as well.
const ref = createMockInterviewRef({ interviewScenarioId: ..., audioRecordingUrl: ..., videoRecordingUrl: ..., transcript: ..., feedbackSummary: ..., overallRating: ..., });

// You can also pass in a `DataConnect` instance to the `MutationRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = createMockInterviewRef(dataConnect, createMockInterviewVars);

// Call `executeMutation()` on the reference to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeMutation(ref);

console.log(data.mockInterview_insert);

// Or, you can use the `Promise` API.
executeMutation(ref).then((response) => {
  const data = response.data;
  console.log(data.mockInterview_insert);
});
```

