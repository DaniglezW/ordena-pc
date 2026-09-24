import {
  createContext,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { createDefaultConfig } from "../config/defaults";
import type { AppConfig } from "../types";

const STEPS = [
  "Inicio",
  "Origen",
  "Qué organizar",
  "Destino",
  "Acción",
  "Exclusiones",
  "Seguridad",
  "Descargar",
] as const;

interface WizardState {
  step: number;
  config: AppConfig;
  steps: typeof STEPS;
  setStep: (step: number) => void;
  setConfig: (updater: AppConfig | ((current: AppConfig) => AppConfig)) => void;
  next: () => void;
  back: () => void;
}

const WizardContext = createContext<WizardState | null>(null);

export function WizardProvider({ children }: { children: ReactNode }) {
  const [step, setStep] = useState(0);
  const [config, setConfigState] = useState<AppConfig>(createDefaultConfig);

  const value = useMemo<WizardState>(
    () => ({
      step,
      config,
      steps: STEPS,
      setStep,
      setConfig: (updater) => {
        setConfigState((current) =>
          typeof updater === "function" ? updater(current) : updater,
        );
      },
      next: () => setStep((current) => Math.min(current + 1, STEPS.length - 1)),
      back: () => setStep((current) => Math.max(current - 1, 0)),
    }),
    [step, config],
  );

  return <WizardContext.Provider value={value}>{children}</WizardContext.Provider>;
}

export function useWizard() {
  const ctx = useContext(WizardContext);
  if (!ctx) throw new Error("WizardContext missing");
  return ctx;
}
