import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, act } from "@testing-library/react";

/**
 * Cover for the two things that make the live course list safe to depend on:
 *
 *  1. The request is shared. Four components mount `useActiveCourseTitles()`
 *     on the home page (hero form, stats counter, inquiry popup, sticky CTA);
 *     each one firing its own `/courses` request was four identical calls per
 *     page load.
 *
 *  2. The stats counter picks the number up when it arrives late. `value`
 *     starts as the static fallback length and changes once the fetch lands;
 *     `AnimatedNumber`'s `hasAnimated` guard used to block the re-run, so
 *     "Courses Offered" stayed stuck on the fallback — the very drift the
 *     hook was added to remove.
 *
 * `pending` is module state, so each test re-imports the module fresh.
 */

type ObserverCallback = (entries: { isIntersecting: boolean }[]) => void;

// A real IntersectionObserver reports immediately on `observe()` if the
// element is already in view. That matters here: the fix re-creates the
// observer when `value` changes, and relies on that initial report to
// re-animate for an element the reader is already looking at.
let inView = false;
let callbacks: ObserverCallback[] = [];

class MockIntersectionObserver {
  private cb: ObserverCallback;
  constructor(cb: ObserverCallback) {
    this.cb = cb;
    callbacks.push(cb);
  }
  observe() {
    if (inView) this.cb([{ isIntersecting: true }]);
  }
  unobserve() {}
  disconnect() {
    callbacks = callbacks.filter((c) => c !== this.cb);
  }
}

const scrollIntoView = () => {
  inView = true;
  callbacks.forEach((cb) => cb([{ isIntersecting: true }]));
};

const coursesResponse = (titles: string[]) => ({
  ok: true,
  json: () => Promise.resolve({ data: titles.map((title) => ({ title })) }),
});

beforeEach(() => {
  vi.resetModules();
  inView = false;
  callbacks = [];
  vi.stubGlobal("IntersectionObserver", MockIntersectionObserver);
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

describe("useActiveCourseTitles", () => {
  it("issues one /courses request however many components use it", async () => {
    const fetchMock = vi.fn(() => Promise.resolve(coursesResponse(["React JS", "SQL"])));
    vi.stubGlobal("fetch", fetchMock);

    const { useActiveCourseTitles } = await import("@/hooks/useActiveCourseTitles");

    function Titles() {
      return <span>{useActiveCourseTitles().join(",")}</span>;
    }

    await act(async () => {
      render(
        <>
          <Titles />
          <Titles />
          <Titles />
        </>
      );
    });

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(screen.getAllByText("React JS,SQL")).toHaveLength(3);
  });

  it("keeps the static fallback when the fetch fails, and lets a later mount retry", async () => {
    const fetchMock = vi
      .fn()
      .mockRejectedValueOnce(new Error("offline"))
      .mockResolvedValueOnce(coursesResponse(["Power BI"]));
    vi.stubGlobal("fetch", fetchMock);

    const { useActiveCourseTitles } = await import("@/hooks/useActiveCourseTitles");
    const { siteConfig } = await import("@/config/site");

    function Titles() {
      return <span data-testid="titles">{useActiveCourseTitles().join(",")}</span>;
    }

    await act(async () => {
      render(<Titles />);
    });
    expect(screen.getByTestId("titles")).toHaveTextContent(siteConfig.courses.join(","));

    // A failure must not be cached forever.
    await act(async () => {
      render(<Titles />);
    });
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(screen.getAllByTestId("titles")[1]).toHaveTextContent("Power BI");
  });
});

describe("StatsCounter", () => {
  it("re-counts to the fetched course count after animating the fallback", async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });

    // The fetch is held open so the counter animates the static fallback
    // first — the order a real visitor hits when the section is already on
    // screen as the page settles.
    let land: (res: unknown) => void = () => {};
    const landed = new Promise((resolve) => {
      land = resolve;
    });
    vi.stubGlobal("fetch", vi.fn(() => landed));

    const { default: StatsCounter } = await import("@/components/home/StatsCounter");
    const { siteConfig } = await import("@/config/site");
    // Three live courses against a longer static fallback, so a stuck
    // counter is visibly wrong rather than coincidentally right.
    const fallbackCount = siteConfig.courses.length;
    expect(fallbackCount).toBeGreaterThan(3);

    await act(async () => {
      render(<StatsCounter />);
    });

    await act(async () => {
      scrollIntoView();
      await vi.advanceTimersByTimeAsync(2500);
    });
    expect(screen.getByText(`${fallbackCount}+`)).toBeInTheDocument();

    await act(async () => {
      land(coursesResponse(["A", "B", "C"]));
      await landed;
    });
    await act(async () => {
      await vi.advanceTimersByTimeAsync(2500);
    });

    expect(screen.getByText("3+")).toBeInTheDocument();
    expect(screen.queryByText(`${fallbackCount}+`)).not.toBeInTheDocument();
  });
});
