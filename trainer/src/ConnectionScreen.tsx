import { useState } from "react";

type ConnectionScreenProps = {
  onConnect: (apiBase: string, accessCode: string) => void;
};

export function ConnectionScreen({ onConnect }: ConnectionScreenProps) {
  const [apiBase, setApiBase] = useState("http://localhost:3001");
  const [accessCode, setAccessCode] = useState("");

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (apiBase.trim() && accessCode.trim()) {
      onConnect(apiBase.trim(), accessCode.trim());
    }
  };

  return (
    <div style={{ maxWidth: 500, margin: "100px auto", padding: 24 }}>
      <h1>Подключение к тренажёру</h1>
      <form onSubmit={handleSubmit}>
        <div style={{ marginBottom: 16 }}>
          <label style={{ display: "block", marginBottom: 8 }}>
            Адрес API:
            <input
              type="text"
              value={apiBase}
              onChange={(event) => setApiBase(event.target.value)}
              style={{ width: "100%", padding: 8, marginTop: 4 }}
              placeholder="http://localhost:3001"
            />
          </label>
        </div>
        <div style={{ marginBottom: 16 }}>
          <label style={{ display: "block", marginBottom: 8 }}>
            Код доступа:
            <input
              type="password"
              value={accessCode}
              onChange={(event) => setAccessCode(event.target.value)}
              style={{ width: "100%", padding: 8, marginTop: 4 }}
              placeholder="Введите код"
            />
          </label>
        </div>
        <button
          type="submit"
          style={{ padding: "12px 24px", fontSize: "1em", cursor: "pointer" }}
        >
          Подключиться
        </button>
      </form>
    </div>
  );
}