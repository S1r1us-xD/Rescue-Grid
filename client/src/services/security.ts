import { api } from "./api";

export async function testXSS(input: string) {
  const { data } = await api.post("/security/xss-test", { input });
  return data;
}

export async function testInjection(input: string) {
  const { data } = await api.post("/security/injection-test", { input });
  return data;
}

export async function testRateLimit() {
  const { data } = await api.post("/security/rate-limit-test");
  return data;
}
