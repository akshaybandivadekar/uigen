import { describe, test, expect, vi, beforeEach } from "vitest";
import { renderHook, act } from "@testing-library/react";

const mockPush = vi.fn();
vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: mockPush }),
}));

const mockSignInAction = vi.fn();
const mockSignUpAction = vi.fn();
vi.mock("@/actions", () => ({
  signIn: (...args: any[]) => mockSignInAction(...args),
  signUp: (...args: any[]) => mockSignUpAction(...args),
}));

const mockGetAnonWorkData = vi.fn();
const mockClearAnonWork = vi.fn();
vi.mock("@/lib/anon-work-tracker", () => ({
  getAnonWorkData: () => mockGetAnonWorkData(),
  clearAnonWork: () => mockClearAnonWork(),
}));

const mockGetProjects = vi.fn();
vi.mock("@/actions/get-projects", () => ({
  getProjects: () => mockGetProjects(),
}));

const mockCreateProject = vi.fn();
vi.mock("@/actions/create-project", () => ({
  createProject: (...args: any[]) => mockCreateProject(...args),
}));

import { useAuth } from "@/hooks/use-auth";

beforeEach(() => {
  vi.clearAllMocks();
});

describe("useAuth", () => {
  describe("initial state", () => {
    test("returns isLoading as false initially", () => {
      const { result } = renderHook(() => useAuth());
      expect(result.current.isLoading).toBe(false);
    });

    test("returns signIn and signUp functions", () => {
      const { result } = renderHook(() => useAuth());
      expect(typeof result.current.signIn).toBe("function");
      expect(typeof result.current.signUp).toBe("function");
    });
  });

  describe("signIn", () => {
    test("calls signInAction with email and password", async () => {
      mockSignInAction.mockResolvedValue({ success: false, error: "bad" });
      const { result } = renderHook(() => useAuth());

      await act(() => result.current.signIn("test@example.com", "password123"));

      expect(mockSignInAction).toHaveBeenCalledWith(
        "test@example.com",
        "password123"
      );
    });

    test("returns the result from signInAction", async () => {
      const expected = { success: false, error: "Invalid credentials" };
      mockSignInAction.mockResolvedValue(expected);
      const { result } = renderHook(() => useAuth());

      let returnValue: any;
      await act(async () => {
        returnValue = await result.current.signIn("a@b.com", "pw");
      });

      expect(returnValue).toEqual(expected);
    });

    test("sets isLoading true during sign in and false after", async () => {
      let resolveSignIn: (v: any) => void;
      mockSignInAction.mockReturnValue(
        new Promise((r) => (resolveSignIn = r))
      );

      const { result } = renderHook(() => useAuth());
      expect(result.current.isLoading).toBe(false);

      let signInPromise: Promise<any>;
      act(() => {
        signInPromise = result.current.signIn("a@b.com", "pw");
      });

      expect(result.current.isLoading).toBe(true);

      await act(async () => {
        resolveSignIn!({ success: false });
        await signInPromise!;
      });

      expect(result.current.isLoading).toBe(false);
    });

    test("sets isLoading false even when signInAction throws", async () => {
      mockSignInAction.mockRejectedValue(new Error("Network error"));
      const { result } = renderHook(() => useAuth());

      await act(async () => {
        await expect(
          result.current.signIn("a@b.com", "pw")
        ).rejects.toThrow("Network error");
      });

      expect(result.current.isLoading).toBe(false);
    });

    test("navigates to anon work project on success with anon data", async () => {
      mockSignInAction.mockResolvedValue({ success: true });
      mockGetAnonWorkData.mockReturnValue({
        messages: [{ role: "user", content: "hello" }],
        fileSystemData: { "/": {} },
      });
      mockCreateProject.mockResolvedValue({ id: "proj-anon" });

      const { result } = renderHook(() => useAuth());
      await act(() => result.current.signIn("a@b.com", "pw"));

      expect(mockCreateProject).toHaveBeenCalledWith(
        expect.objectContaining({
          messages: [{ role: "user", content: "hello" }],
          data: { "/": {} },
        })
      );
      expect(mockClearAnonWork).toHaveBeenCalled();
      expect(mockPush).toHaveBeenCalledWith("/proj-anon");
    });

    test("navigates to most recent project when no anon work", async () => {
      mockSignInAction.mockResolvedValue({ success: true });
      mockGetAnonWorkData.mockReturnValue(null);
      mockGetProjects.mockResolvedValue([
        { id: "proj-1" },
        { id: "proj-2" },
      ]);

      const { result } = renderHook(() => useAuth());
      await act(() => result.current.signIn("a@b.com", "pw"));

      expect(mockPush).toHaveBeenCalledWith("/proj-1");
    });

    test("creates a new project when no anon work and no existing projects", async () => {
      mockSignInAction.mockResolvedValue({ success: true });
      mockGetAnonWorkData.mockReturnValue(null);
      mockGetProjects.mockResolvedValue([]);
      mockCreateProject.mockResolvedValue({ id: "proj-new" });

      const { result } = renderHook(() => useAuth());
      await act(() => result.current.signIn("a@b.com", "pw"));

      expect(mockCreateProject).toHaveBeenCalledWith(
        expect.objectContaining({
          messages: [],
          data: {},
        })
      );
      expect(mockPush).toHaveBeenCalledWith("/proj-new");
    });

    test("does not navigate when signIn fails", async () => {
      mockSignInAction.mockResolvedValue({
        success: false,
        error: "Invalid",
      });
      const { result } = renderHook(() => useAuth());

      await act(() => result.current.signIn("a@b.com", "pw"));

      expect(mockPush).not.toHaveBeenCalled();
      expect(mockGetAnonWorkData).not.toHaveBeenCalled();
    });

    test("skips anon work when messages array is empty", async () => {
      mockSignInAction.mockResolvedValue({ success: true });
      mockGetAnonWorkData.mockReturnValue({
        messages: [],
        fileSystemData: {},
      });
      mockGetProjects.mockResolvedValue([{ id: "proj-1" }]);

      const { result } = renderHook(() => useAuth());
      await act(() => result.current.signIn("a@b.com", "pw"));

      expect(mockCreateProject).not.toHaveBeenCalled();
      expect(mockPush).toHaveBeenCalledWith("/proj-1");
    });
  });

  describe("signUp", () => {
    test("calls signUpAction with email and password", async () => {
      mockSignUpAction.mockResolvedValue({ success: false, error: "exists" });
      const { result } = renderHook(() => useAuth());

      await act(() => result.current.signUp("new@example.com", "pass456"));

      expect(mockSignUpAction).toHaveBeenCalledWith("new@example.com", "pass456");
    });

    test("returns the result from signUpAction", async () => {
      const expected = { success: true };
      mockSignUpAction.mockResolvedValue(expected);
      mockGetAnonWorkData.mockReturnValue(null);
      mockGetProjects.mockResolvedValue([]);
      mockCreateProject.mockResolvedValue({ id: "x" });

      const { result } = renderHook(() => useAuth());
      let returnValue: any;
      await act(async () => {
        returnValue = await result.current.signUp("a@b.com", "pw");
      });

      expect(returnValue).toEqual(expected);
    });

    test("sets isLoading false even when signUpAction throws", async () => {
      mockSignUpAction.mockRejectedValue(new Error("Server error"));
      const { result } = renderHook(() => useAuth());

      await act(async () => {
        await expect(
          result.current.signUp("a@b.com", "pw")
        ).rejects.toThrow("Server error");
      });

      expect(result.current.isLoading).toBe(false);
    });

    test("navigates after successful signUp (same post-sign-in flow)", async () => {
      mockSignUpAction.mockResolvedValue({ success: true });
      mockGetAnonWorkData.mockReturnValue(null);
      mockGetProjects.mockResolvedValue([{ id: "proj-existing" }]);

      const { result } = renderHook(() => useAuth());
      await act(() => result.current.signUp("a@b.com", "pw"));

      expect(mockPush).toHaveBeenCalledWith("/proj-existing");
    });

    test("does not navigate when signUp fails", async () => {
      mockSignUpAction.mockResolvedValue({
        success: false,
        error: "Email taken",
      });
      const { result } = renderHook(() => useAuth());

      await act(() => result.current.signUp("a@b.com", "pw"));

      expect(mockPush).not.toHaveBeenCalled();
    });
  });
});
