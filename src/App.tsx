import { WizardProvider } from "./state/WizardContext";
import { Wizard } from "./wizard/Wizard";

export default function App() {
  return (
    <WizardProvider>
      <Wizard />
    </WizardProvider>
  );
}
