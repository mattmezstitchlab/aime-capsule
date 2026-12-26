import { AIIntentResult, WeddingDataState } from '../engine/types';
import {
  computeBudgetTotals,
  computeCagnotteTotals,
  computeContractTotals,
  computeGuestStats,
} from '../engine/calculations';

export async function analyzeIntentWithAI(
  intent: string,
  wedding: WeddingDataState
): Promise<AIIntentResult> {
  const guests = computeGuestStats(wedding);
  const budget = computeBudgetTotals(wedding);
  const cagnotte = computeCagnotteTotals(wedding);
  const contracts = computeContractTotals(wedding);

  try {
    const response = await fetch('/api/ai/intent', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        intent,
        context: {
          coupleNames: wedding.profile.coupleNames,
          dateLabel: wedding.profile.dateLabel,
          venue: wedding.profile.venue,
          guestsConfirmed: guests.confirmed,
          guestsTotal: guests.total,
          guestsPending: guests.pending,
          budgetCap: budget.cap,
          budgetActual: budget.actual,
          budgetRemaining: budget.remaining,
          cagnotteConfirmed: cagnotte.confirmed,
          cagnotteTarget: cagnotte.target,
          contractsSigned: contracts.signed,
          contractsTotal: contracts.total,
          delayedVendors: wedding.vendors.filter((v) => v.status === 'delayed').map((v) => v.name),
        },
      }),
    });

    const data = await response.json();
    if (!response.ok) {
      return {
        summary: '',
        targetAgents: [],
        cyclePhase: 'COMPRENDRE',
        proposedActions: [],
        deterministicNotes: [],
        mode: 'error',
        errorMessage: data?.error || 'Le moteur IA serveur n’a pas pu répondre.',
      };
    }

    return {
      ...data,
      mode: 'gemini',
    };
  } catch (err) {
    return {
      summary: '',
      targetAgents: [],
      cyclePhase: 'COMPRENDRE',
      proposedActions: [],
      deterministicNotes: [],
      mode: 'error',
      errorMessage:
        err instanceof Error
          ? `Erreur réseau : ${err.message}`
          : 'Impossible de joindre le moteur IA serveur.',
    };
  }
}
