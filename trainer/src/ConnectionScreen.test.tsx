import { describe, expect, it, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { ConnectionScreen } from "./ConnectionScreen";

describe("ConnectionScreen", () => {
  it("вызывает onConnect с введёнными данными", () => {
    const onConnect = vi.fn();
    render(<ConnectionScreen onConnect={onConnect} />);

    const apiInput = screen.getByLabelText(/адрес api/i) as HTMLInputElement;
    const codeInput = screen.getByLabelText(/код доступа/i) as HTMLInputElement;
    const button = screen.getByRole("button", { name: /подключиться/i });

    fireEvent.change(apiInput, { target: { value: "http://localhost:3001" } });
    fireEvent.change(codeInput, { target: { value: "DEMO-A6" } });
    fireEvent.click(button);

    expect(onConnect).toHaveBeenCalledWith("http://localhost:3001", "DEMO-A6");
  });
});
