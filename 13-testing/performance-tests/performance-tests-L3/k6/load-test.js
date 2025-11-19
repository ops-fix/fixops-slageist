import http from 'k6/http';
import { check, sleep } from 'k6';
import { Counter, Rate, Trend } from 'k6/metrics';

// Custom metrics
export const errorCount = new Counter('errors');
export const errorRate = new Rate('error_rate');
export const responseTime = new Trend('response_time');

// Load configuration
export const options = {
  stages: [
    { duration: '2m', target: 100 },
    { duration: '5m', target: 100 },
    { duration: '2m', target: 200 },
    { duration: '5m', target: 200 },
    { duration: '2m', target: 300 },
    { duration: '5m', target: 300 },
    { duration: '3m', target: 0 },
  ],
  thresholds: {
    http_req_duration: ['p(95)<500'],
    http_req_failed: ['rate<0.01'],
    error_rate: ['rate<0.05'],
  },
};

const users = JSON.parse(open('./test-data/users.json'));
const primaryUser = users[0];
const testPrompts = JSON.parse(open('./test-data/prompts.json'));

function authenticate() {
  const authPayload = {
    email: __ENV.AUTH_EMAIL || primaryUser.email,
    password: __ENV.AUTH_PASSWORD || primaryUser.password,
  };
  const authResponse = http.post(`${__ENV.BASE_URL}/auth/login`, JSON.stringify(authPayload), {
    headers: { 'Content-Type': 'application/json' },
  });

  check(authResponse, {
    'auth status is 200': (r) => r.status === 200,
    'auth response has token': (r) => !!r.json('token'),
  });

  return authResponse.json('token');
}

export default function main() {
  const token = authenticate();
  const headers = {
    Authorization: `Bearer ${token}`,
    'Content-Type': 'application/json',
  };

  testUserManagement(headers);
  testAIModelRequests(headers);
  testDataQueries(headers);

  sleep(1);
}

function testUserManagement(headers) {
  const createUserPayload = {
    email: `user-${Math.random()}@example.com`,
    name: `Test User ${Date.now()}`,
    tenantId: 'tenant-test',
  };

  const startTime = Date.now();
  const createResponse = http.post(`${__ENV.BASE_URL}/users`, JSON.stringify(createUserPayload), {
    headers,
  });
  const endTime = Date.now();

  const isSuccess = check(createResponse, {
    'create user status is 201': (r) => r.status === 201,
    'create user response has id': (r) => !!r.json('id'),
  });

  if (!isSuccess) {
    errorCount.add(1);
    errorRate.add(1);
  } else {
    errorRate.add(0);
  }

  responseTime.add(endTime - startTime);

  if (isSuccess) {
    const userId = createResponse.json('id');
    const getUserResponse = http.get(`${__ENV.BASE_URL}/users/${userId}`, { headers });

    check(getUserResponse, {
      'get user status is 200': (r) => r.status === 200,
      'get user response has correct id': (r) => r.json('id') === userId,
    });
  }
}

function testAIModelRequests(headers) {
  const prompt = testPrompts[Math.floor(Math.random() * testPrompts.length)];
  const aiRequestPayload = {
    model: 'gpt-3.5-turbo',
    prompt: prompt.content,
    maxTokens: 150,
    temperature: 0.7,
  };

  const startTime = Date.now();
  const aiResponse = http.post(`${__ENV.BASE_URL}/ai/generate`, JSON.stringify(aiRequestPayload), {
    headers,
  });
  const endTime = Date.now();

  const isSuccess = check(aiResponse, {
    'AI request status is 200': (r) => r.status === 200,
    'AI response has content': (r) => !!r.json('content'),
    'AI response time under 3s': (r) => r.timings.duration < 3000,
  });

  if (!isSuccess) {
    errorCount.add(1);
    errorRate.add(1);
  } else {
    errorRate.add(0);
  }

  responseTime.add(endTime - startTime);
}

function testDataQueries(headers) {
  const queryParams = {
    limit: 20,
    offset: Math.floor(Math.random() * 100),
    sortBy: 'createdAt',
    order: 'desc',
  };

  const queryString = Object.keys(queryParams)
    .map((key) => `${key}=${queryParams[key]}`)
    .join('&');

  const queryResponse = http.get(`${__ENV.BASE_URL}/data/queries?${queryString}`, { headers });

  check(queryResponse, {
    'query status is 200': (r) => r.status === 200,
    'query response has data': (r) => Array.isArray(r.json('data')),
    'query response time under 1s': (r) => r.timings.duration < 1000,
  });
}

export function stressTest() {
  const token = authenticate();
  const headers = {
    Authorization: `Bearer ${token}`,
    'Content-Type': 'application/json',
  };

  const requests = [];
  for (let i = 0; i < 10; i += 1) {
    requests.push([
      'POST',
      `${__ENV.BASE_URL}/ai/generate`,
      JSON.stringify({
        model: 'gpt-4',
        prompt: 'Generate a complex analysis report',
        maxTokens: 1000,
      }),
      { headers },
    ]);
  }

  const responses = http.batch(requests);

  responses.forEach((response, index) => {
    check(response, {
      [`batch request ${index} status is 200`]: (r) => r.status === 200,
    });
  });
}
