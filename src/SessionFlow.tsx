import { useState } from "react";
import {
  Award, Bot, Boxes, BrainCircuit, Code2, Cpu, Database, FileText, FolderCode, Gauge,
  ListChecks, MessageSquare, MonitorPlay, Network, Package, Play, Search, Terminal,
  Users, Wrench, type LucideIcon,
} from "lucide-react";
import type { ScheduleSession } from "./siteConfig";

type Step = [string, LucideIcon, string];
const flows: Record<ScheduleSession["icon"], [Step, Step, Step, Step]> = {
  setup: [
    ["Python", Terminal, "Check that Python runs in your development environment."],
    ["Libraries", Package, "Install the packages needed for the workshop."],
    ["Setup", Wrench, "Connect the interpreter and libraries in one workspace."],
    ["Test run", Play, "Run a small example to verify the setup."],
  ],
  brain: [
    ["Data", Database, "Prepare examples for the model to learn from."],
    ["Labels", ListChecks, "Pair each example with the expected answer."],
    ["Train", BrainCircuit, "Adjust model weights to reduce prediction errors."],
    ["Predict", Gauge, "Test the model on examples it has never seen."],
  ],
  code: [
    ["Query", Search, "Start with a question the project should answer."],
    ["Docs", FileText, "Use source documents as a knowledge base."],
    ["Retrieve", Database, "Find passages that match the question."],
    ["Answer", MessageSquare, "Generate a response grounded in those passages."],
  ],
  bot: [
    ["Goal", ListChecks, "Define the task the agent should complete."],
    ["Tools", Wrench, "Give the agent access to tools such as document search."],
    ["Agent", Bot, "Choose a tool and use its result to plan the next step."],
    ["Result", Network, "Check whether the agent completed the original task."],
  ],
  cpu: [
    ["Brief", FileText, "Choose a problem statement and define the goal."],
    ["Code", Code2, "Bring the model and application code together."],
    ["Build", Cpu, "Integrate the project and test its main workflow."],
    ["Demo", MonitorPlay, "Prepare a working example for the judges."],
  ],
  award: [
    ["Project", FolderCode, "Present the completed hackathon project."],
    ["Demo", Boxes, "Show the solution working on an example."],
    ["Review", Users, "Explain your approach and answer the judges’ questions."],
    ["Results", Award, "The final results will be announced online after judging."],
  ],
};

export function SessionFlow({ session }: { session: ScheduleSession }) {
  const steps = flows[session.icon];
  const [choice, setChoice] = useState<number | null>(null);
  return (
    <div className="session-flow">
      <div className="flow-map" role="group" aria-label={session.title + " workflow"}>
        <svg viewBox="0 0 100 140" preserveAspectRatio="none" aria-hidden="true">
          <path d="M26 33H29Q31 33 31 41V55Q31 63 33 63H37 M26 107H29Q31 107 31 99V85Q31 77 33 77H37 M63 70H74" />
        </svg>
        {steps.map(([name, Icon], i) => (
          <button key={name} type="button" aria-pressed={choice === i}
            onClick={() => setChoice(choice === i ? null : i)}>
            <Icon size={21} aria-hidden="true" />{name}
          </button>
        ))}
      </div>
      <p className="flow-detail" aria-live="polite">
        {choice === null ? session.description : <><b>{steps[choice][0]}</b> · {steps[choice][2]}</>}
      </p>
    </div>
  );
}
