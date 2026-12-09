import { useEffect, useState } from "react";

type AuthScope = "login" | "register";

interface RateLimitState {
    attempts: number;
    lockedUntil: number;
}

const STORAGE_PREFIX = "zipflow-auth-rl-v1-";

function readState(scope: AuthScope): RateLimitState {
    try {
        const raw = localStorage.getItem(`${STORAGE_PREFIX}${scope}`);
        if (!raw) return { attempts: 0, lockedUntil: 0 };
        const parsed = JSON.parse(raw) as Partial<RateLimitState>;
        return {
            attempts: typeof parsed.attempts === "number" ? Math.max(0, parsed.attempts) : 0,
            lockedUntil: typeof parsed.lockedUntil === "number" ? parsed.lockedUntil : 0,
        };
    } catch {
        return { attempts: 0, lockedUntil: 0 };
    }
}

function getLockDurationSeconds(attempts: number): number {
    if (attempts >= 10) return 900; // 15 min
    if (attempts >= 8) return 300; // 5 min
    if (attempts >= 5) return 60; // 1 min
    return 0;
}

export default function useAuthRateLimit(scope: AuthScope) {
    const [state, setState] = useState<RateLimitState>(() => readState(scope));
    const [now, setNow] = useState(() => Date.now());

    const remainingSeconds = Math.max(
        0,
        Math.ceil((state.lockedUntil - now) / 1000)
    );
    const isLocked = remainingSeconds > 0;

    useEffect(() => {
        if (!isLocked) return;
        const timer = window.setInterval(() => {
            setNow(Date.now());
        }, 1000);
        return () => window.clearInterval(timer);
    }, [isLocked]);

    const saveState = (next: RateLimitState) => {
        setState(next);
        setNow(Date.now());
        localStorage.setItem(`${STORAGE_PREFIX}${scope}`, JSON.stringify(next));
    };

    const recordFailure = (): number => {
        const nextAttempts = state.attempts + 1;
        const lockSecs = getLockDurationSeconds(nextAttempts);
        const lockedUntil = lockSecs > 0 ? Date.now() + lockSecs * 1000 : 0;
        saveState({ attempts: nextAttempts, lockedUntil });
        return lockSecs;
    };

    const triggerBotLock = () => {
        saveState({
            attempts: 12,
            lockedUntil: Date.now() + 900 * 1000,
        });
    };

    const resetAttempts = () => {
        saveState({ attempts: 0, lockedUntil: 0 });
    };

    return {
        attempts: state.attempts,
        isLocked,
        remainingSeconds,
        attemptsLeftBeforeLock: Math.max(0, 5 - state.attempts),
        recordFailure,
        triggerBotLock,
        resetAttempts,
    };
}
