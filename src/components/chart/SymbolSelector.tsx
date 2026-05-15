"use client";

import { useEffect, useState, useMemo } from "react";
import { Search, ChevronDown } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { fetchExchangeSymbols } from "@/lib/binance/rest";
import { FOREX_PAIRS } from "@/lib/forex/rest";
import { useChartStore } from "@/lib/store/chart-store";
import { cn } from "@/lib/utils";
import type { SymbolInfo } from "@/lib/binance/types";

export function SymbolSelector() {
  const symbol = useChartStore((s) => s.symbol);
  const setSymbol = useChartStore((s) => s.setSymbol);
  const addToWatchlist = useChartStore((s) => s.addToWatchlist);
  const open = useChartStore((s) => s.symbolDialogOpen);
  const setOpen = useChartStore((s) => s.setSymbolDialogOpen);

  const [query, setQuery] = useState("");
  const [allSymbols, setAllSymbols] = useState<SymbolInfo[]>([]);

  useEffect(() => {
    if (open && allSymbols.length === 0) {
      fetchExchangeSymbols().then(setAllSymbols).catch(console.error);
    }
  }, [open, allSymbols.length]);

  const filteredForex = useMemo(() => {
    const q = query.trim().toUpperCase();
    if (!q) return FOREX_PAIRS;
    return FOREX_PAIRS.filter(
      (p) =>
        p.symbol.includes(q) ||
        p.from.includes(q) ||
        p.to.includes(q) ||
        p.label.toUpperCase().includes(q),
    );
  }, [query]);

  const filtered = useMemo(() => {
    const q = query.trim().toUpperCase();
    if (!q) return allSymbols.slice(0, 100);
    return allSymbols
      .filter(
        (s) =>
          s.symbol.includes(q) ||
          s.baseAsset.includes(q) ||
          s.quoteAsset.includes(q),
      )
      .slice(0, 100);
  }, [query, allSymbols]);

  const handleSelect = (sym: string) => {
    setSymbol(sym);
    addToWatchlist(sym);
    setOpen(false);
    setQuery("");
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger className="group flex items-center gap-2 rounded px-3 py-1.5 text-sm font-semibold hover:bg-tv-panel-hover">
        <Search className="h-3.5 w-3.5 text-tv-text-muted group-hover:text-tv-text" />
        <span className="tabular-nums">{symbol}</span>
        <ChevronDown className="h-3.5 w-3.5 text-tv-text-muted" />
      </DialogTrigger>
      <DialogContent className="max-w-md gap-0 bg-tv-panel p-0">
        <DialogHeader className="border-b border-tv-border px-4 py-3">
          <DialogTitle className="text-sm font-medium">Buscar simbolo</DialogTitle>
        </DialogHeader>
        <div className="border-b border-tv-border p-3">
          <Input
            autoFocus
            placeholder="BTC, ETH, SOL, USD/COP..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="bg-tv-bg"
          />
        </div>
        <ScrollArea className="h-[400px]">
          <div className="flex flex-col">
            {/* Seccion Forex / Fiat */}
            {filteredForex.length > 0 && (
              <>
                <div className="border-b border-tv-border bg-tv-bg px-4 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-tv-text-muted">
                  Forex / Fiat
                </div>
                {filteredForex.map((p) => (
                  <button
                    key={p.symbol}
                    onClick={() => handleSelect(p.symbol)}
                    className={cn(
                      "flex items-center justify-between border-b border-tv-border px-4 py-2 text-left text-xs hover:bg-tv-panel-hover",
                      p.symbol === symbol && "bg-tv-panel-hover",
                    )}
                  >
                    <div className="flex items-center gap-3">
                      <span className="font-semibold text-tv-text">{p.from}</span>
                      <span className="text-tv-text-muted">/ {p.to}</span>
                      <span className="text-tv-text-muted text-[10px]">{p.label}</span>
                    </div>
                    <span className="text-tv-text-muted">{p.symbol}</span>
                  </button>
                ))}
              </>
            )}

            {/* Seccion Crypto (Binance) */}
            {filtered.length > 0 && (
              <>
                <div className="border-b border-tv-border bg-tv-bg px-4 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-tv-text-muted">
                  Crypto — Binance
                </div>
                {filtered.map((s) => (
                  <button
                    key={s.symbol}
                    onClick={() => handleSelect(s.symbol)}
                    className={cn(
                      "flex items-center justify-between border-b border-tv-border px-4 py-2 text-left text-xs hover:bg-tv-panel-hover",
                      s.symbol === symbol && "bg-tv-panel-hover",
                    )}
                  >
                    <div className="flex items-center gap-3">
                      <span className="font-semibold text-tv-text">{s.baseAsset}</span>
                      <span className="text-tv-text-muted">/ {s.quoteAsset}</span>
                    </div>
                    <span className="text-tv-text-muted">{s.symbol}</span>
                  </button>
                ))}
              </>
            )}

            {filteredForex.length === 0 && filtered.length === 0 && (
              <div className="p-4 text-center text-xs text-tv-text-muted">
                Sin resultados
              </div>
            )}
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}
