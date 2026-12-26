export class ApiError extends Error {
  constructor(message, status, data) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.data = data;
  }
}

function messageFrom(data, status) {
  if (typeof data === "string" && data.trim()) return data.trim();
  if (data && Array.isArray(data.errors) && data.errors.length) {
    return data.errors
      .map((entry) => {
        const field = entry.field || entry.property || "field";
        const text = entry.defaultMessage || entry.message || "invalid";
        return `${field}: ${text}`;
      })
      .join(". ");
  }
  if (data?.message && data.message !== "No message available") return data.message;
  if (data?.detail) return data.detail;
  if (data?.error) return `${data.error} (${status})`;
  return `Request failed (${status})`;
}

export async function api(path, options = {}) {
  const headers = { ...(options.headers || {}) };
  if (options.body != null && !headers["Content-Type"]) {
    headers["Content-Type"] = "application/json";
  }

  let response;
  try {
    response = await fetch(`/backend${path}`, { ...options, headers });
  } catch {
    throw new ApiError(
      "The banking API is not reachable. Start it from the banking folder on port 8089.",
      0,
      null
    );
  }

  const text = await response.text();
  let data = null;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = text;
    }
  }

  if (!response.ok) {
    throw new ApiError(messageFrom(data, response.status), response.status, data);
  }
  return data;
}

export function localDateTime(date = new Date()) {
  const pad = (value) => String(value).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
}

export function balanceRuleMessage(error) {
  if (error?.status === 500 || /balance|maintain|valid details/i.test(error?.message || "")) {
    return "The bank declined this. A withdrawal or transfer must leave at least ₹1,000 in the source account.";
  }
  return error?.message || "Request failed.";
}
