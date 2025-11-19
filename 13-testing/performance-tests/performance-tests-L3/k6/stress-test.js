import http from 'k6/http';
import { check } from 'k6';
import { Rate } from 'k6/metrics';

export const errorRate = new Rate('stress_error_rate');

export const options = {
  stages: [
    { duration: '1m', target: 200 },
    { duration: '2m', target: 400 },
    { duration: '3m', target: 600 },
    { duration: '3m', target: 0 },
  ],
  thresholds: {
    http_req_failed: ['rate<0.02'],
    stress_error_rate: ['rate<0.05'],
  },
};

const users = JSON.parse(open('./test-data/users.json'));
const stressUser = users[0];

function authenticate() {
  const authPayload = {
    email: __ENV.AUTH_EMAIL || stressUser.email,
    password: __ENV.AUTH_PASSWORD || stressUser.password,
  };

  const response = http.post(`${__ENV.BASE_URL}/auth/login`, JSON.stringify(authPayload), {
    headers: { 'Content-Type': 'application/json' },
  });

  check(response, {
    'stress auth success': r => r.status === 200 && !!r.json('token'),
  });

  return response.json('token');
}

export default function stressScenario() {
  const token = authenticate();
  const headers = {
    Authorization: `Bearer ${token}`,
    'Content-Type': 'application/json',
  };

  const response = http.post(
    `${__ENV.BASE_URL}/ai/generate`,
    JSON.stringify({
      model: 'gpt-4',
      prompt: 'Generate a complex analysis report',
      maxTokens: 1000,
    }),
    { headers }
  );

  const ok = check(response, {
    'stress response status 200': r => r.status === 200,
    'stress response has content': r => !!r.json('content'),
  });

  errorRate.add(!ok);
}
