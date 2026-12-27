const origin = "https://leetcode.com";
const fallback = origin + "/problemset/?daily=1";

export async function GET() {
  let destination = fallback;
  try {
    const response = await fetch(origin + "/graphql/", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ query: "{ activeDailyCodingChallengeQuestion { link } }" }),
      next: { revalidate: 300 },
      signal: AbortSignal.timeout(3500),
    });
    if (response.ok) {
      const payload = await response.json();
      const path = payload.data?.activeDailyCodingChallengeQuestion?.link;
      if (typeof path === "string" && /^\/problems\/[a-z\d-]+\/?$/i.test(path)) {
        destination = origin + path;
      }
    }
  } catch {
    // LeetCode's problem set remains available if its daily endpoint is down.
  }
  return Response.redirect(destination, 307);
}
