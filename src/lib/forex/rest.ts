import type { Candle, Timeframe } from "@/lib/binance/types";

const FRANKFURTER_BASE = "https://api.frankfurter.app";

// Pares forex soportados con sus metadatos
export interface ForexPair {
    symbol: string;
    from: string;
    to: string;
    label: string;
    flag: string;
  }

export const FOREX_PAIRS: ForexPair[] = [
    { symbol: "USDCOP", from: "USD", to: "COP", label: "Dolar / Peso Colombiano", flag: "CO" },
    { symbol: "USDMXN", from: "USD", to: "MXN", label: "Dolar / Peso Mexicano",   flag: "MX" },
    { symbol: "USDARS", from: "USD", to: "ARS", label: "Dolar / Peso Argentino",  flag: "AR" },
    { symbol: "USDBRL", from: "USD", to: "BRL", label: "Dolar / Real Brasileno",  flag: "BR" },
    { symbol: "EURUSD", from: "EUR", to: "USD", label: "Euro / Dolar",            flag: "EU" },
  ];

export function isForexSymbol(symbol: string): boolean {
    return FOREX_PAIRS.some((p) => p.symbol === symbol);
  }

export function getForexPair(symbol: string): ForexPair | undefined {
    return FOREX_PAIRS.find((p) => p.symbol === symbol);
  }

function timeframeToDays(tf: Timeframe): number {
    const map: Partial<Record<Timeframe, number>> = {
          "1m":  3,   "5m":  7,  "15m": 14,  "30m": 30,
          "1h":  60,  "2h":  90, "4h":  120, "6h":  180,
          "8h":  240, "12h": 365,"1d":  730, "3d":  1095,
          "1w":  1825,"1M":  3650,
        };
    return map[tf] ?? 365;
  }

export async function fetchForexKlines(
    from: string,
    to: string,
    timeframe: Timeframe,
  ): Promise<Candle[]> {
    const days = timeframeToDays(timeframe);
    const endDate = new Date();
    const startDate = new Date();
    startDate.setDate(endDate.getDate() - days);

    const fmt = (d: Date) => d.toISOString().split("T")[0];
    const url = `${FRANKFURTER_BASE}/${fmt(startDate)}..${fmt(endDate)}?from=${from}&to=${to}`;

    const res = await fetch(url, { cache: "no-store" });
    if (!res.ok) throw new Error(`forex klines ${res.status}`);

    const data = (await res.json()) as {
          rates: Record<string, Record<string, number>>;
        };

    const entries = Object.entries(data.rates).sort(([a], [b]) =>
                                                        a.localeCompare(b),
                                                      );

    return entries.map(([dateStr, rates]) => {
          const price = rates[to];
          const time = Math.floor(new Date(dateStr + "T12:00:00Z").getTime() / 1000);
          return {
                  time,
                  open: price,
                  high: price,
                  low: price,
                  close: price,
                  volume: 0,
                  isFinal: true,
                };
        });
  }

export async function fetchForexCurrentRate(
    from: string,
    to: string,
  ): Promise<number> {
    const url = `${FRANKFURTER_BASE}/latest?from=${from}&to=${to}`;
    const res = await fetch(url, { cache: "no-store" });
    if (!res.ok) throw new Error(`forex latest ${res.status}`);
    const data = (await res.json()) as { rates: Record<string, number> };
    return data.rates[to];
  }
