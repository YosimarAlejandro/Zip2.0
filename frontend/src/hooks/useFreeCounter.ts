import { useState } from "react";

const STORAGE_KEY = "zipflow-free-counter-v2";
export const FREE_ATTEMPTS_BATCH = 3;

interface FreeCounterData {
    remaining: number;
    totalCompleted: number;
}

function readInitialCounter(): FreeCounterData {
    try {
        const stored = localStorage.getItem(STORAGE_KEY);
        if (!stored) {
            const initial: FreeCounterData = {
                remaining: FREE_ATTEMPTS_BATCH,
                totalCompleted: 0,
            };
            localStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
            return initial;
        }
        const parsed = JSON.parse(stored) as Partial<FreeCounterData>;
        return {
            remaining:
                typeof parsed.remaining === "number"
                    ? Math.max(0, parsed.remaining)
                    : FREE_ATTEMPTS_BATCH,
            totalCompleted:
                typeof parsed.totalCompleted === "number"
                    ? Math.max(0, parsed.totalCompleted)
                    : 0,
        };
    } catch {
        return { remaining: FREE_ATTEMPTS_BATCH, totalCompleted: 0 };
    }
}

export default function useFreeCounter() {
    const [counter, setCounter] = useState<FreeCounterData>(readInitialCounter);

    const persist = (next: FreeCounterData) => {
        setCounter(next);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    };

    const consumeAttempt = () => {
        persist({
            remaining: Math.max(0, counter.remaining - 1),
            totalCompleted: counter.totalCompleted + 1,
        });
    };

    const unlockMore = (bonus = FREE_ATTEMPTS_BATCH) => {
        persist({
            remaining: bonus,
            totalCompleted: counter.totalCompleted,
        });
    };

    return {
        remaining: counter.remaining,
        totalCompleted: counter.totalCompleted,
        consumeAttempt,
        unlockMore,
        hasRemaining: counter.remaining > 0,
        needsReward: counter.remaining <= 0,
    };
}
