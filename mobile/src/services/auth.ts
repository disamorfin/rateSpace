import type {
  User,
  AuthToken,
  RegisterData,
} from "../types/auth";

const API_URL =
  process.env.EXPO_PUBLIC_API_URL ??
  "http://127.0.0.1:8000";

async function getError(response: Response): Promise<string> {
  try {
    const data = await response.json();

    if (typeof data.detail === "string") {
      return data.detail;
    }
  } catch {
    // Ответ сервера не является JSON
  }

  return `HTTP ошибка: ${response.status}`;
}

export async function registerUser(
  data: RegisterData
): Promise<User> {
  const response = await fetch(`${API_URL}/auth/register`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    throw new Error(await getError(response));
  }

  return response.json();
}

export async function loginUser(
  username: string,
  password: string
): Promise<AuthToken> {
  const formData = new URLSearchParams();

  formData.append("username", username);
  formData.append("password", password);

  const response = await fetch(`${API_URL}/auth/login`, {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: formData.toString(),
  });

  if (!response.ok) {
    throw new Error(await getError(response));
  }

  return response.json();
}

export async function getMe(token: string): Promise<User> {
  const response = await fetch(`${API_URL}/auth/me`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    throw new Error(await getError(response));
  }

  return response.json();
}
