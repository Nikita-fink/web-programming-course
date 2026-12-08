import type { TrainingSet, Answer, Task } from "./domain";

export type ApiSet = { id: string; title: string; taskCount: number };
export type ApiAttempt = {
  id: string;
  setId: string;
  status: "in-progress" | "submitted";
  answers: Answer[];
  tasks?: Task[];
};
export type ApiResult = {
  attemptId: string;
  status: "graded" | "pending-review";
  score: number | null;
  maxScore: number;
  items: ResultItem[];
};
export type ResultItem = {
  taskId: string;
  status: "correct" | "incorrect" | "unanswered" | "pending-review";
  score: number | null;
  maxScore: number;
  feedback?: string;
};
export type AvailableSets = {
  sets: ApiSet[];
  currentAttemptId: string | null;
};

async function checkResponse(response: Response): Promise<unknown> {
  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`);
  }
  return response.json();
}

export async function fetchAvailableSets(
  apiBase: string,
  accessCode: string
): Promise<AvailableSets> {
  const response = await fetch(`${apiBase}/api/available-sets`, {
    headers: { "X-Access-Code": accessCode },
  });
  return (await checkResponse(response)) as AvailableSets;
}

export async function fetchSetById(
  apiBase: string,
  id: string,
  accessCode: string
): Promise<TrainingSet> {
  const response = await fetch(`${apiBase}/api/sets/${id}`, {
    headers: { "X-Access-Code": accessCode },
  });
  return (await checkResponse(response)) as TrainingSet;
}

export async function createAttempt(
  apiBase: string,
  setId: string,
  accessCode: string
): Promise<ApiAttempt> {
  const response = await fetch(`${apiBase}/api/attempts`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Access-Code": accessCode,
    },
    body: JSON.stringify({ setId }),
  });
  return (await checkResponse(response)) as ApiAttempt;
}

export async function fetchAttempt(
  apiBase: string,
  id: string,
  accessCode: string
): Promise<ApiAttempt> {
  const response = await fetch(`${apiBase}/api/attempts/${id}`, {
    headers: { "X-Access-Code": accessCode },
  });
  return (await checkResponse(response)) as ApiAttempt;
}

export async function saveAnswer(
  apiBase: string,
  attemptId: string,
  answer: Answer,
  accessCode: string
): Promise<ApiAttempt> {
  const response = await fetch(
    `${apiBase}/api/attempts/${attemptId}/answers/${answer.taskId}`,
    {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        "X-Access-Code": accessCode,
      },
      body: JSON.stringify(answer),
    }
  );
  return (await checkResponse(response)) as ApiAttempt;
}

export async function deleteAnswer(
  apiBase: string,
  attemptId: string,
  taskId: string,
  accessCode: string
): Promise<ApiAttempt> {
  const response = await fetch(
    `${apiBase}/api/attempts/${attemptId}/answers/${taskId}`,
    {
      method: "DELETE",
      headers: { "X-Access-Code": accessCode },
    }
  );
  return (await checkResponse(response)) as ApiAttempt;
}

export async function submitAttempt(
  apiBase: string,
  attemptId: string,
  accessCode: string
): Promise<ApiResult> {
  const response = await fetch(
    `${apiBase}/api/attempts/${attemptId}/submit`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Access-Code": accessCode,
      },
      body: JSON.stringify({}),
    }
  );
  return (await checkResponse(response)) as ApiResult;
}

export async function fetchResult(
  apiBase: string,
  attemptId: string,
  accessCode: string
): Promise<ApiResult> {
  const response = await fetch(
    `${apiBase}/api/attempts/${attemptId}/result`,
    {
      headers: { "X-Access-Code": accessCode },
    }
  );
  return (await checkResponse(response)) as ApiResult;
}
