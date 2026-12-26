import React, { useState } from 'react';
import {
  Send,
  X,
  RotateCcw,
  Play,
  List,
  AlertTriangle,
  Plus,
  ChevronDown,
  ChevronUp,
  Users,
} from 'lucide-react';
import { SCENARIOS } from '../data/demoWedding';
import { computeBudgetSavingsPlan, formatEur } from '../engine/calculations';
import {
  AIIntentResult,
  AgentDefinition,
  AgentId,
  EngineSnapshot,
  RosaceMode,
  ScenarioId,
} from '../engine/types';
import { analyzeIntentWithAI } from '../services/aiClient';
import { CONNECTOR_REGISTRY } from '../services/connectors';
import { AimeFormula } from '../engine/formulaEngine';
import { WeddingProjectRecord } from '../engine/projectFactory';
import { AgentIcon } from './AgentIcons';
import { FormulaPanel } from './FormulaPanel';
import { TwinRosaceSummary } from '../engine/consequenceSimulator';
import { GenesisBriefInput, GenesisScenarioId } from '../engine/genesisEngine';
import { DecisionPreference } from '../engine/types';
import { ProjectPanel } from './ProjectPanel';
import { VaultPanel } from './VaultPanel';
import { MissionPanel } from './MissionPanel';
import { MissionSpec } from '../engine/mission/types';

export type CapsuleSheet = 'ai' | 'add' | 'me' | null;

const EXAMPLE_INTENTS = [
  'Optimise le placement des invités.',
  'Trouve une solution pour réduire le budget de 2 000 €.',
  'Préviens les prestataires du changement d’horaire.',
  'Organise mon mariage.',
];

interface CapsulePanelProps {
  sheet: Exclude<CapsuleSheet, null>;
  snapshot: EngineSnapshot;
  linearMode: boolean;
  isRunningScenario: boolean;
  onClose: () => void;
  onToggleLinearMode: () => void;
  onRunScenario: (scenarioId: ScenarioId) => void;
  onSelectAgent: (id: AgentId) => void;
  onHighlightAgents: (ids: AgentId[]) => void;
  onAddGuest: (name: string, group: 'Famille Camille' | 'Famille Gabriel' | 'Amis' | 'Témoins') => void;
  onAddBudgetLine: (category: string, vendor: string, amount: number) => void;
  onAddContribution: (contributor: string, amount: number, purpose: string) => void;
  onAddMemory: (title: string, author: string) => void;
  onResetDemo: () => void;
  onRecordAICall: (intent: string, result: AIIntentResult) => void;
  // Automatismes & Multi-Projets props
  formulas: AimeFormula[];
  addMode: 'item' | 'formulas' | 'projects';
  selectedCompositionAgents: AgentId[];
  onChangeAddMode: (mode: 'item' | 'formulas' | 'projects') => void;
  onToggleCompositionAgent: (id: AgentId) => void;
  onSetCompositionAgents: (ids: AgentId[]) => void;
  onSaveFormula: (formula: AimeFormula) => void;
  onToggleFormulaEnabled: (id: string) => void;
  onDeleteFormula: (id: string) => void;
  onRunFormula: (formula: AimeFormula, mode: 'simulate' | 'live') => { logs: string[]; status: string };
  projects: WeddingProjectRecord[];
  activeProjectId: string;
  onCreateProject: (
    input: GenesisBriefInput,
    scenarioId?: GenesisScenarioId,
    acceptedPreferences?: DecisionPreference[]
  ) => void;
  onPreviewGenesis?: (summary: TwinRosaceSummary | null) => void;
  onSwitchProject: (id: string) => void;
  onRenameProject: (id: string, nextName: string) => void;
  onDeleteProject: (id: string) => void;
  rosaceMode: RosaceMode;
  onChangeRosaceMode: (mode: RosaceMode) => void;
  onOpenExperiences: () => void;
  activeProject: WeddingProjectRecord | null;
  onExportVault: (vaultJson: string, projectName: string) => void;
  onImportVault: (imported: WeddingProjectRecord) => void;
  onVaultFeedback: (message: string | null) => void;
  mission: MissionSpec | null;
  onExportMission: (missionJson: string, name: string) => void;
  onMissionFeedback: (message: string | null) => void;
}

/**
 * Non-overlapping contextual panel for AI, +, and ME rendered strictly inside Zone 2
 * so the Rosace remains 100% visible at all times.
 */
export function CapsulePanel({
  sheet,
  snapshot,
  linearMode,
  isRunningScenario,
  onClose,
  onToggleLinearMode,
  onRunScenario,
  onSelectAgent,
  onHighlightAgents,
  onAddGuest,
  onAddBudgetLine,
  onAddContribution,
  onAddMemory,
  onResetDemo,
  onRecordAICall,
  formulas,
  addMode,
  selectedCompositionAgents,
  onChangeAddMode,
  onToggleCompositionAgent,
  onSetCompositionAgents,
  onSaveFormula,
  onToggleFormulaEnabled,
  onDeleteFormula,
  onRunFormula,
  projects,
  activeProjectId,
  onCreateProject,
  onPreviewGenesis,
  onSwitchProject,
  onRenameProject,
  onDeleteProject,
  rosaceMode,
  onChangeRosaceMode,
  onOpenExperiences,
  activeProject,
  onExportVault,
  onImportVault,
  onVaultFeedback,
  mission,
  onExportMission,
  onMissionFeedback,
}: CapsulePanelProps) {
  const [intentInput, setIntentInput] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiResult, setAiResult] = useState<AIIntentResult | null>(null);
  const [showAdvancedSettings, setShowAdvancedSettings] = useState(false);

  const [addType, setAddType] = useState<'guest' | 'budget' | 'contribution' | 'memory'>('guest');
  const [guestName, setGuestName] = useState('');
  const [guestGroup, setGuestGroup] = useState<'Famille Camille' | 'Famille Gabriel' | 'Amis' | 'Témoins'>('Amis');
  const [budgetCat, setBudgetCat] = useState('');
  const [budgetVendor, setBudgetVendor] = useState('');
  const [budgetAmount, setBudgetAmount] = useState('');
  const [contribName, setContribName] = useState('');
  const [contribAmount, setContribAmount] = useState('');
  const [contribPurpose, setContribPurpose] = useState('Cagnotte libre');
  const [memoryTitle, setMemoryTitle] = useState('');
  const [memoryAuthor, setMemoryAuthor] = useState('Camille');
  const [addFeedback, setAddFeedback] = useState<string | null>(null);

  const handleSubmitIntent = async (textOverride?: string) => {
    const query = (textOverride ?? intentInput).trim();
    if (!query || aiLoading) return;
    setIntentInput(query);
    setAiLoading(true);
    setAiResult(null);

    const res = await analyzeIntentWithAI(query, snapshot.wedding);
    setAiResult(res);
    setAiLoading(false);

    if (res.mode === 'gemini') {
      onRecordAICall(query, res);
      if (res.targetAgents.length > 0) {
        onHighlightAgents(res.targetAgents);
      }
    }
  };

  const handleQuickAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setAddFeedback(null);
    if (addType === 'guest') {
      if (!guestName.trim()) return;
      onAddGuest(guestName.trim(), guestGroup);
      setGuestName('');
      setAddFeedback('Invité ajouté à la rosace.');
    } else if (addType === 'budget') {
      const amt = Number(budgetAmount);
      if (!budgetCat.trim() || !amt || amt <= 0) return;
      onAddBudgetLine(budgetCat.trim(), budgetVendor.trim() || 'À définir', amt);
      setBudgetCat('');
      setBudgetVendor('');
      setBudgetAmount('');
      setAddFeedback('Dépense ajoutée au budget.');
    } else if (addType === 'contribution') {
      const amt = Number(contribAmount);
      if (!contribName.trim() || !amt || amt <= 0) return;
      onAddContribution(contribName.trim(), amt, contribPurpose.trim() || 'Cagnotte libre');
      setContribName('');
      setContribAmount('');
      setAddFeedback('Contribution simulée ajoutée.');
    } else if (addType === 'memory') {
      if (!memoryTitle.trim()) return;
      onAddMemory(memoryTitle.trim(), memoryAuthor.trim() || 'Invité');
      setMemoryTitle('');
      setAddFeedback('Souvenir ajouté.');
    }
  };

  const savingsPlan = computeBudgetSavingsPlan(snapshot.wedding, 2000);

  return (
    <section
      role="region"
      aria-label={
        sheet === 'ai'
          ? 'Assistant AI et scénarios collectifs'
          : sheet === 'add'
          ? 'Ajouter un élément au mariage'
          : 'Paramètres Camille & Gabriel'
      }
      className="aime-surface flex h-full min-h-0 flex-col overflow-hidden rounded-2xl"
    >
      {/* Compact Header */}
      <div className="flex shrink-0 items-center justify-between gap-2 border-b border-[var(--border-subtle)] px-4 py-2.5">
        <div className="min-w-0">
          <h2 className="truncate text-sm font-semibold text-[var(--text-primary)] sm:text-base">
            {sheet === 'ai'
              ? 'Demander à AIME'
              : sheet === 'add'
              ? addMode === 'formulas'
                ? 'Automatismes'
                : addMode === 'projects'
                ? 'Mariages & Projets'
                : 'Ajouter un élément'
              : snapshot.wedding.profile.coupleNames}
          </h2>
          <p className="truncate text-[11px] text-[var(--text-muted)] aime-tabular">
            {sheet === 'ai'
              ? 'Dites ce que vous souhaitez faire.'
              : sheet === 'add'
              ? addMode === 'formulas'
                ? 'Composer une fois, réutiliser à l’infini'
                : addMode === 'projects'
                ? 'Vos mariages, chacun dans son espace'
                : 'Ajoutez ce dont vous avez besoin'
              : `${snapshot.wedding.profile.dateLabel} · ${snapshot.wedding.profile.venue} · ${snapshot.wedding.profile.expectedGuests} inv. · ${formatEur(snapshot.wedding.profile.budgetCap)}`}
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Fermer et agrandir la rosace"
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[var(--border-subtle)] text-[var(--text-secondary)] transition hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Scrollable Body — solely this area scrolls */}
      <div className="aime-scroll min-h-0 flex-1 overflow-y-auto px-4 py-3 space-y-4">
        {sheet === 'ai' && (
          <>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSubmitIntent();
              }}
              className="flex items-center gap-2"
            >
              <input
                type="text"
                value={intentInput}
                onChange={(e) => setIntentInput(e.target.value)}
                placeholder="Ex. : Réduire le budget de 2 000 €…"
                className="min-h-[42px] min-w-0 flex-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-solid)] px-3 py-2 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] aime-focus-field"
              />
              <button
                type="submit"
                disabled={aiLoading || !intentInput.trim()}
                className="inline-flex min-h-[42px] shrink-0 items-center justify-center gap-1.5 rounded-xl bg-[var(--text-primary)] px-3.5 text-xs font-semibold text-[var(--surface-solid)] transition hover:opacity-90 disabled:opacity-45 whitespace-nowrap"
              >
                <Send className="h-3.5 w-3.5" />
                {aiLoading ? 'Analyse…' : 'Envoyer'}
              </button>
            </form>

            <div className="flex flex-wrap gap-1.5">
              {EXAMPLE_INTENTS.map((ex) => (
                <button
                  key={ex}
                  type="button"
                  onClick={() => handleSubmitIntent(ex)}
                  className="min-h-[34px] rounded-lg border border-[var(--border-subtle)] px-2.5 py-1 text-left text-xs text-[var(--text-secondary)] transition hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
                >
                  {ex}
                </button>
              ))}
            </div>

            {aiResult && aiResult.mode === 'error' && (
              <div className="rounded-xl border border-[#DC3545]/35 bg-[#DC3545]/8 p-3 text-xs text-[var(--text-primary)]">
                <div className="flex items-center gap-1.5 font-semibold text-[#C92A2A] dark:text-[#FB7185]">
                  <AlertTriangle className="h-3.5 w-3.5" />
                  Réponse IA indisponible
                </div>
                <p className="mt-1 text-[var(--text-secondary)]">{aiResult.errorMessage}</p>
                <p className="mt-2 text-[var(--text-muted)]">
                  Estimation locale déterministe (-2 000 €) :{' '}
                  {savingsPlan.suggestions.map((s) => `${s.item} (-${formatEur(s.saving)})`).join(' · ')}.
                </p>
              </div>
            )}

            {aiResult && aiResult.mode === 'gemini' && (
              <div className="space-y-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-muted)]/55 p-3">
                <div className="flex items-baseline justify-between gap-2">
                  <p className="text-xs font-semibold text-[var(--text-primary)]">Plan proposé (Gemini réel)</p>
                  <span className="font-mono text-[10px] text-[var(--text-muted)]">{aiResult.cyclePhase}</span>
                </div>
                <p className="text-xs leading-relaxed text-[var(--text-secondary)]">{aiResult.summary}</p>
                {aiResult.targetAgents.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {aiResult.targetAgents.map((id) => {
                      const ag: AgentDefinition | undefined = snapshot.agents[id];
                      if (!ag) return null;
                      return (
                        <button
                          key={id}
                          type="button"
                          onClick={() => onSelectAgent(id)}
                          className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-[var(--border-strong)] bg-[var(--surface-solid)] px-2.5 py-1 text-xs font-medium text-[var(--text-primary)]"
                        >
                          <AgentIcon id={id} size={13} />
                          {ag.name}
                        </button>
                      );
                    })}
                  </div>
                )}
                {aiResult.proposedActions.length > 0 && (
                  <div className="divide-y divide-[var(--border-subtle)]">
                    {aiResult.proposedActions.map((act, idx) => (
                      <div key={idx} className="py-2 text-xs">
                        <p className="font-medium text-[var(--text-primary)]">
                          {act.title}
                          {act.requiresHumanValidation && (
                            <span className="ml-1.5 text-[#C96D07] dark:text-[#FBBF24]">· Validation requise</span>
                          )}
                        </p>
                        <p className="text-[var(--text-muted)]">{act.detail}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            <div className="border-t border-[var(--border-subtle)] pt-3 space-y-2">
              <div className="flex items-baseline justify-between">
                <h3 className="text-xs font-semibold text-[var(--text-muted)]">
                  Tester un scénario collectif (simulé)
                </h3>
                {isRunningScenario && (
                  <span className="font-mono text-[10px] text-[#0E7C6B] dark:text-[#61E9C8]">En cours…</span>
                )}
              </div>
              <div className="divide-y divide-[var(--border-subtle)]">
                {SCENARIOS.map((sc) => (
                  <div key={sc.id} className="flex items-center justify-between gap-2 py-2">
                    <div className="min-w-0">
                      <p className="truncate text-xs font-semibold text-[var(--text-primary)]">
                        {sc.code}. {sc.title}
                      </p>
                      <p className="truncate text-[11px] text-[var(--text-muted)]">{sc.subtitle}</p>
                    </div>
                    <button
                      type="button"
                      disabled={isRunningScenario}
                      onClick={() => onRunScenario(sc.id)}
                      className="inline-flex min-h-[34px] shrink-0 items-center gap-1 rounded-lg border border-[var(--border-subtle)] px-2.5 py-1 text-xs font-medium text-[var(--text-primary)] transition hover:border-[var(--border-strong)] disabled:opacity-45 whitespace-nowrap"
                    >
                      <Play className="h-3 w-3" /> Lancer
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}

        {sheet === 'add' && (
          <div className="space-y-3">
            <div className="flex items-center gap-1 rounded-lg bg-[var(--surface-muted)] p-1">
              <button
                type="button"
                onClick={() => onChangeAddMode('projects')}
                className={`min-h-[34px] flex-1 rounded-md px-2 py-1 text-xs font-medium transition whitespace-nowrap ${
                  addMode === 'projects'
                    ? 'bg-[var(--surface-solid)] text-[var(--text-primary)] shadow-sm'
                    : 'text-[var(--text-secondary)]'
                }`}
              >
                Projets
              </button>
              <button
                type="button"
                onClick={() => onChangeAddMode('item')}
                className={`min-h-[34px] flex-1 rounded-md px-2 py-1 text-xs font-medium transition whitespace-nowrap ${
                  addMode === 'item'
                    ? 'bg-[var(--surface-solid)] text-[var(--text-primary)] shadow-sm'
                    : 'text-[var(--text-secondary)]'
                }`}
              >
                Ajouter
              </button>
              <button
                type="button"
                onClick={() => onChangeAddMode('formulas')}
                className={`min-h-[34px] flex-1 rounded-md px-2 py-1 text-xs font-medium transition whitespace-nowrap ${
                  addMode === 'formulas'
                    ? 'bg-[var(--surface-solid)] text-[var(--text-primary)] shadow-sm'
                    : 'text-[var(--text-secondary)]'
                }`}
              >
                Automatismes
              </button>
            </div>

            {addMode === 'projects' ? (
              <ProjectPanel
                projects={projects}
                activeProjectId={activeProjectId}
                onCreateProject={onCreateProject}
                onPreviewGenesis={onPreviewGenesis}
                onSwitchProject={onSwitchProject}
                onRenameProject={onRenameProject}
                onDeleteProject={onDeleteProject}
              />
            ) : addMode === 'formulas' ? (
              <FormulaPanel
                formulas={formulas}
                agents={snapshot.agents}
                selectedCompositionAgents={selectedCompositionAgents}
                onToggleCompositionAgent={onToggleCompositionAgent}
                onSetCompositionAgents={onSetCompositionAgents}
                onSaveFormula={onSaveFormula}
                onToggleFormulaEnabled={onToggleFormulaEnabled}
                onDeleteFormula={onDeleteFormula}
                onRunFormula={onRunFormula}
              />
            ) : (
              <form onSubmit={handleQuickAddSubmit} className="space-y-3">
            <div className="flex items-center gap-1 rounded-lg bg-[var(--surface-muted)] p-1">
              {([
                ['guest', 'Invité'],
                ['budget', 'Dépense'],
                ['contribution', 'Cagnotte'],
                ['memory', 'Souvenir'],
              ] as const).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => {
                    setAddType(key);
                    setAddFeedback(null);
                  }}
                  className={`min-h-[34px] flex-1 rounded-md px-2 py-1 text-xs font-medium transition whitespace-nowrap ${
                    addType === key
                      ? 'bg-[var(--surface-solid)] text-[var(--text-primary)] shadow-sm'
                      : 'text-[var(--text-secondary)]'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            {addType === 'guest' && (
              <div className="space-y-2.5">
                <input
                  type="text"
                  required
                  value={guestName}
                  onChange={(e) => setGuestName(e.target.value)}
                  placeholder="Prénom et nom de l’invité"
                  className="min-h-[42px] w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-solid)] px-3 text-sm text-[var(--text-primary)]"
                />
                <select
                  value={guestGroup}
                  onChange={(e) => setGuestGroup(e.target.value as typeof guestGroup)}
                  className="min-h-[42px] w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-solid)] px-3 text-sm text-[var(--text-primary)]"
                >
                  <option value="Famille Camille">Famille Camille</option>
                  <option value="Famille Gabriel">Famille Gabriel</option>
                  <option value="Témoins">Témoins</option>
                  <option value="Amis">Amis</option>
                </select>
              </div>
            )}

            {addType === 'budget' && (
              <div className="space-y-2.5">
                <input
                  type="text"
                  required
                  value={budgetCat}
                  onChange={(e) => setBudgetCat(e.target.value)}
                  placeholder="Poste (ex. : Guirlandes guinguette)"
                  className="min-h-[42px] w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-solid)] px-3 text-sm text-[var(--text-primary)]"
                />
                <div className="grid grid-cols-2 gap-2.5">
                  <input
                    type="text"
                    value={budgetVendor}
                    onChange={(e) => setBudgetVendor(e.target.value)}
                    placeholder="Prestataire"
                    className="min-h-[42px] rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-solid)] px-3 text-sm text-[var(--text-primary)]"
                  />
                  <input
                    type="number"
                    min="1"
                    required
                    value={budgetAmount}
                    onChange={(e) => setBudgetAmount(e.target.value)}
                    placeholder="Montant (€)"
                    className="min-h-[42px] rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-solid)] px-3 text-sm text-[var(--text-primary)] aime-tabular"
                  />
                </div>
              </div>
            )}

            {addType === 'contribution' && (
              <div className="space-y-2.5">
                <input
                  type="text"
                  required
                  value={contribName}
                  onChange={(e) => setContribName(e.target.value)}
                  placeholder="Nom du contributeur"
                  className="min-h-[42px] w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-solid)] px-3 text-sm text-[var(--text-primary)]"
                />
                <div className="grid grid-cols-2 gap-2.5">
                  <input
                    type="number"
                    min="1"
                    required
                    value={contribAmount}
                    onChange={(e) => setContribAmount(e.target.value)}
                    placeholder="Montant (€)"
                    className="min-h-[42px] rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-solid)] px-3 text-sm text-[var(--text-primary)] aime-tabular"
                  />
                  <input
                    type="text"
                    value={contribPurpose}
                    onChange={(e) => setContribPurpose(e.target.value)}
                    placeholder="Affectation"
                    className="min-h-[42px] rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-solid)] px-3 text-sm text-[var(--text-primary)]"
                  />
                </div>
              </div>
            )}

            {addType === 'memory' && (
              <div className="space-y-2.5">
                <input
                  type="text"
                  required
                  value={memoryTitle}
                  onChange={(e) => setMemoryTitle(e.target.value)}
                  placeholder="Titre du souvenir"
                  className="min-h-[42px] w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-solid)] px-3 text-sm text-[var(--text-primary)]"
                />
                <input
                  type="text"
                  value={memoryAuthor}
                  onChange={(e) => setMemoryAuthor(e.target.value)}
                  placeholder="Auteur"
                  className="min-h-[42px] w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-solid)] px-3 text-sm text-[var(--text-primary)]"
                />
              </div>
            )}

            <button
              type="submit"
              className="inline-flex min-h-[42px] w-full items-center justify-center gap-1.5 rounded-xl bg-[var(--text-primary)] text-sm font-semibold text-[var(--surface-solid)] transition hover:opacity-90"
            >
              <Plus className="h-4 w-4" /> Enregistrer
            </button>

            {addFeedback && (
              <p className="text-center text-xs font-medium text-[#0E7C6B] dark:text-[#61E9C8]">
                {addFeedback}
              </p>
            )}
              </form>
            )}
          </div>
        )}

        {sheet === 'me' && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  onToggleLinearMode();
                  onClose();
                }}
                className="flex min-h-[42px] items-center justify-center gap-2 rounded-xl border border-[var(--border-subtle)] px-3 text-xs font-medium text-[var(--text-primary)] transition hover:border-[var(--border-strong)]"
              >
                <List className="h-4 w-4" />
                {linearMode ? 'Vue rosace' : 'Vue liste'}
              </button>
            </div>

            {/* Participatory experiences launcher */}
            <div className="border-t border-[var(--border-subtle)] pt-3 space-y-2">
              <p className="text-[11px] font-semibold text-[var(--text-muted)]">Partager mon mariage</p>
              <button
                type="button"
                onClick={onOpenExperiences}
                className="flex min-h-[42px] w-full items-center justify-center gap-2 rounded-xl border border-[var(--border-strong)] bg-[var(--surface-solid)] px-3 text-xs font-semibold text-[var(--text-primary)] transition hover:opacity-90"
              >
                <Users className="h-4 w-4" />
                Aperçu : mariés, invités et prestataires
              </button>
            </div>

            {/* Mémoire portable chiffrée — export / restauration du projet actif */}
            <VaultPanel
              project={activeProject}
              onExport={onExportVault}
              onImport={onImportVault}
              onFeedback={onVaultFeedback}
            />

            {/* Technical connectors & transparency grouped under Réglages avancés */}
            <div className="border-t border-[var(--border-subtle)] pt-2">
              <button
                type="button"
                onClick={() => setShowAdvancedSettings((v) => !v)}
                className="flex min-h-[40px] w-full items-center justify-between text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              >
                <span>Réglages avancés</span>
                {showAdvancedSettings ? (
                  <ChevronUp className="h-4 w-4" />
                ) : (
                  <ChevronDown className="h-4 w-4" />
                )}
              </button>

              {showAdvancedSettings && (
                <div className="mt-2 space-y-3">
              <button
                type="button"
                onClick={() => {
                  onResetDemo();
                  onClose();
                }}
                className="flex min-h-[42px] items-center justify-center gap-2 rounded-xl border border-[var(--border-subtle)] px-3 text-xs font-medium text-[var(--text-secondary)] transition hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
              >
                <RotateCcw className="h-4 w-4" />
                Réinitialiser démo
              </button>
            {/* Accessible mode switcher moved out of Zone 1 (Rosace handles primary navigation) */}
            <div className="border-t border-[var(--border-subtle)] pt-3 space-y-2">
              <p className="text-[11px] font-semibold text-[var(--text-muted)]">
                Autres façons de voir le mariage
              </p>
              <div
                role="tablist"
                aria-label="Modes de la rosace"
                className="flex items-center gap-1 rounded-lg bg-[var(--surface-muted)] p-1"
              >
                {(
                  [
                    { id: 'global', label: 'Ensemble' },
                    { id: 'agent', label: 'Détail' },
                    { id: 'impact', label: 'Et si…' },
                    { id: 'jour_j', label: 'Jour J' },
                  ] as const
                ).map((m) => {
                  const active = rosaceMode === m.id;
                  return (
                    <button
                      key={m.id}
                      role="tab"
                      type="button"
                      aria-selected={active}
                      onClick={() => {
                        onChangeRosaceMode(m.id);
                        if (m.id === 'global') onClose();
                      }}
                      className={`min-h-[34px] flex-1 rounded-md px-2 py-1 text-xs font-medium transition whitespace-nowrap ${
                        active
                          ? 'bg-[var(--surface-solid)] text-[var(--text-primary)] shadow-sm font-semibold'
                          : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                      }`}
                    >
                      {m.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Mission portable (versionnée, déterministe) */}
            <MissionPanel
              mission={mission}
              onExport={onExportMission}
              onFeedback={onMissionFeedback}
            />


                  <div className="divide-y divide-[var(--border-subtle)]">
                  {CONNECTOR_REGISTRY.map((c) => (
                    <div key={c.id} className="flex items-start justify-between gap-3 py-2.5">
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-[var(--text-primary)]">{c.name}</p>
                        <p className="text-[11px] text-[var(--text-muted)]">{c.description}</p>
                      </div>
                      <span
                        className={`shrink-0 text-[11px] font-medium whitespace-nowrap ${
                          c.status === 'operationnel'
                            ? 'text-[#0E7C6B] dark:text-[#61E9C8]'
                            : c.status === 'connecte'
                            ? 'text-[#0077C2] dark:text-[#50BFFF]'
                            : c.status === 'simule'
                            ? 'text-[#C96D07] dark:text-[#FBBF24]'
                            : 'text-[var(--text-muted)]'
                        }`}
                      >
                        {c.statusLabel}
                      </span>
                    </div>
                  ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

interface CapsuleBarProps {
  activeSheet: CapsuleSheet;
  pendingValidations: number;
  onSetSheet: (sheet: CapsuleSheet) => void;
  /** Affichage « héros » (landing) — plus grand, plus monumental, même composant. */
  hero?: boolean;
}

/** Marque centrale officielle de la capsule : rosace colorée + cercle de compas. */
export function CapsuleMark({ size = 26, ringColor }: { size?: number; ringColor?: string }) {
  return (
    <svg
      viewBox="0 0 32 32"
      width={size}
      height={size}
      aria-hidden="true"
      fill="none"
      strokeWidth="1.7"
      strokeLinecap="round"
    >
      <defs>
        <linearGradient id="capsuleGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#61E9C8" />
          <stop offset="40%" stopColor="#50BFFF" />
          <stop offset="75%" stopColor="#B5A2FF" />
          <stop offset="100%" stopColor="#F68BC9" />
        </linearGradient>
      </defs>
      <circle cx="16" cy="16" r="13.5" stroke="url(#capsuleGrad)" strokeWidth="2.4" />
      <circle cx="16" cy="16" r="9.5" stroke="url(#capsuleGrad)" strokeOpacity="0.72" />
      <circle cx="16" cy="16" r="5.6" stroke="url(#capsuleGrad)" strokeOpacity="0.45" />
      <path d="M16 12.2v7.6M12.2 16h7.6" stroke="url(#capsuleGrad)" strokeWidth="2.2" />
    </svg>
  );
}

/**
 * In-flow Zone 3 universal capsule bar : never overlaps any button, form, or text.
 */
export function CapsuleBar({ activeSheet, pendingValidations, onSetSheet, hero = false }: CapsuleBarProps) {
  const size = hero
    ? {
        navPad: 'px-3 pt-2 pb-3 sm:px-6',
        mark: 40,
        pill: 'p-1.5',
        segMinH: 'min-h-[64px]',
        segMinW: 'min-w-[108px]',
        segPx: 'px-7',
        text: 'text-base',
        midMinW: 'min-w-[86px]',
        midPx: 'px-5',
        gap: 'gap-3',
      }
    : {
        navPad: 'px-3 pt-2 pb-2',
        mark: 38,
        pill: 'p-1',
        segMinH: 'min-h-[44px]',
        segMinW: 'min-w-[74px]',
        segPx: 'px-5',
        text: 'text-sm',
        midMinW: 'min-w-[58px]',
        midPx: 'px-4',
        gap: 'gap-0',
      };
  const pillClass = hero
    ? 'bg-[#0C1423]/92 border border-white/15 shadow-[0_18px_60px_-12px_rgba(0,0,0,0.65)] backdrop-blur-sm'
    : 'aime-surface';
  const segOn = hero ? 'bg-white text-[#0B1320]' : 'bg-[var(--text-primary)] text-[var(--surface-solid)]';
  const segOff = hero ? 'text-white hover:bg-white/10' : 'text-[var(--text-primary)] hover:bg-[var(--surface-muted)]';
  const separator = hero ? 'bg-white/20' : 'bg-[var(--border-subtle)]';
  return (
    <nav
      aria-label="Capsule universelle AIME"
      className={`pb-safe flex shrink-0 items-center justify-center ${size.navPad}`}
    >
      <div className={`aime-device-capsule inline-flex items-center rounded-full ${size.pill} ${size.gap} ${pillClass}`}>
        <button
          type="button"
          onClick={() => onSetSheet(activeSheet === 'ai' ? null : 'ai')}
          aria-label="AI — Comprendre"
          aria-pressed={activeSheet === 'ai'}
          className={`aime-device-wing ${size.segMinH} ${size.segMinW} ${size.segPx} rounded-full ${size.text} font-semibold tracking-wide transition whitespace-nowrap aime-focus-ring ${
            activeSheet === 'ai'
              ? segOn
              : segOff
          }`}
        >
          AI
        </button>

        <span className={`w-px ${separator} ${hero ? 'h-8' : 'h-5'}`} aria-hidden="true" />

        <button
          type="button"
          onClick={() => onSetSheet(activeSheet === 'add' ? null : 'add')}
          aria-label="Rosace — Composer"
          aria-pressed={activeSheet === 'add'}
          title="Rosace — Composer"
          className={`aime-device-core flex ${size.segMinH} ${size.midMinW} ${size.midPx} items-center justify-center rounded-full transition aime-focus-ring ${
            activeSheet === 'add'
              ? segOn
              : segOff
          }`}
        >
          <CapsuleMark size={size.mark} ringColor={activeSheet === 'add' ? 'currentColor' : undefined} />
        </button>

        <span className={`w-px ${separator} ${hero ? 'h-8' : 'h-5'}`} aria-hidden="true" />

        <button
          type="button"
          onClick={() => onSetSheet(activeSheet === 'me' ? null : 'me')}
          aria-label="ME — Maîtriser"
          aria-pressed={activeSheet === 'me'}
          className={`aime-device-wing ${size.segMinH} ${size.segMinW} ${size.segPx} rounded-full ${size.text} font-semibold tracking-wide transition whitespace-nowrap aime-focus-ring ${
            activeSheet === 'me'
              ? segOn
              : segOff
          }`}
        >
          ME
          {pendingValidations > 0 && (
            <span
              className="ml-1.5 font-mono text-[11px] font-semibold text-[#C96D07] dark:text-[#FBBF24] aime-tabular"
              aria-label={`${pendingValidations} validations en attente`}
            >
              {pendingValidations}
            </span>
          )}
        </button>
      </div>
    </nav>
  );
}
