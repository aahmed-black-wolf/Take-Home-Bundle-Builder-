"use client";

import { create } from "zustand";
import { buildSeedState, lineKey, NO_VARIANT, sanitizePersisted } from "@/lib/catalog";
import type { Catalog } from "@/lib/types";

const STORAGE_KEY = "wyze-bundle-builder/v1";

interface SavedSystem {
  quantities: Record<string, number>;
  planId: string | null;
  activeVariant: Record<string, string>;
}

interface BundleState {
  /** Quantity per `${productId}:${variantId}` line. */
  quantities: Record<string, number>;
  /** Single-select plan id. */
  planId: string | null;
  /** Active variant chip per product — drives the card's stepper binding. */
  activeVariant: Record<string, string>;
  /** Currently expanded accordion step. */
  openStepId: string | null;
  /** True once selection has been restored/seeded on the client. */
  hydrated: boolean;
  /** Timestamp of the last explicit "Save my system" action. */
  lastSavedAt: number | null;

  hydrate: (catalog: Catalog) => void;
  setQuantity: (productId: string, variantId: string, qty: number) => void;
  increment: (productId: string, variantId: string) => void;
  decrement: (productId: string, variantId: string) => void;
  setActiveVariant: (productId: string, variantId: string) => void;
  selectPlan: (planId: string) => void;
  setOpenStep: (stepId: string) => void;
  toggleStep: (stepId: string) => void;
  saveSystem: () => void;
  resetToSeed: (catalog: Catalog) => void;
}

function readSaved(): SavedSystem | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as SavedSystem) : null;
  } catch {
    return null;
  }
}

export const useBundleStore = create<BundleState>((set, get) => ({
  quantities: {},
  planId: null,
  activeVariant: {},
  openStepId: "cameras",
  hydrated: false,
  lastSavedAt: null,

  hydrate: (catalog) => {
    if (get().hydrated) return;
    const seed = buildSeedState(catalog);
    // Sanitize against the catalog so a stale/foreign payload can't break render.
    const saved = sanitizePersisted(catalog, readSaved());
    if (saved) {
      set({
        quantities: saved.quantities,
        planId: saved.planId,
        // Keep seed defaults for any product the saved state didn't track.
        activeVariant: { ...seed.activeVariant, ...saved.activeVariant },
        hydrated: true,
      });
    } else {
      set({
        quantities: seed.quantities,
        planId: seed.planId,
        activeVariant: seed.activeVariant,
        hydrated: true,
      });
    }
  },

  setQuantity: (productId, variantId, qty) => {
    const key = lineKey(productId, variantId);
    const next = { ...get().quantities };
    if (qty <= 0) {
      delete next[key];
    } else {
      next[key] = qty;
    }
    set({ quantities: next });
  },

  increment: (productId, variantId) => {
    const key = lineKey(productId, variantId);
    set({ quantities: { ...get().quantities, [key]: (get().quantities[key] ?? 0) + 1 } });
  },

  decrement: (productId, variantId) => {
    const key = lineKey(productId, variantId);
    const current = get().quantities[key] ?? 0;
    const next = { ...get().quantities };
    if (current <= 1) {
      delete next[key];
    } else {
      next[key] = current - 1;
    }
    set({ quantities: next });
  },

  setActiveVariant: (productId, variantId) =>
    set({ activeVariant: { ...get().activeVariant, [productId]: variantId } }),

  selectPlan: (planId) => set({ planId }),

  setOpenStep: (stepId) => set({ openStepId: stepId }),

  toggleStep: (stepId) =>
    set({ openStepId: get().openStepId === stepId ? null : stepId }),

  saveSystem: () => {
    if (typeof window === "undefined") return;
    const { quantities, planId, activeVariant } = get();
    const payload: SavedSystem = { quantities, planId, activeVariant };
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    set({ lastSavedAt: Date.now() });
  },

  resetToSeed: (catalog) => {
    if (typeof window !== "undefined") {
      window.localStorage.removeItem(STORAGE_KEY);
    }
    const seed = buildSeedState(catalog);
    set({
      quantities: seed.quantities,
      planId: seed.planId,
      activeVariant: seed.activeVariant,
      lastSavedAt: null,
    });
  },
}));

export { NO_VARIANT };
