import { useEffect, useState } from "react";
import type { AimeFormula } from "@/os/engine/formulaEngine";
import { createInitialFormulas } from "@/os/data/initialFormulas";
import { seedPerson, seedSpaces } from "@/os/universal/seed";
import type { CircleResult, CollectiveSpace, PersonCapsule, PersonDocument } from "@/os/universal/types";

const KEY = "aime-universal-v1";

export interface UniversalPersisted {
  person: PersonCapsule;
  spaces: CollectiveSpace[];
  formulas: AimeFormula[];
  traces: Array<Pick<CircleResult, "id" | "objective" | "contextId" | "epistemic" | "measure" | "stoppedReason" | "formulaId"> & { at: string }>;
}

function fresh(): UniversalPersisted {
  return {
    person: seedPerson(),
    spaces: seedSpaces(),
    formulas: createInitialFormulas(),
    traces: [],
  };
}

function load(): UniversalPersisted {
  if (typeof localStorage === "undefined") return fresh();
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return fresh();
    const parsed = JSON.parse(raw) as UniversalPersisted;
    if (!parsed?.person?.id || !Array.isArray(parsed.spaces)) return fresh();
    return {
      person: parsed.person,
      spaces: parsed.spaces,
      formulas: Array.isArray(parsed.formulas) && parsed.formulas.length ? parsed.formulas : createInitialFormulas(),
      traces: Array.isArray(parsed.traces) ? parsed.traces.slice(0, 24) : [],
    };
  } catch {
    return fresh();
  }
}

export function useAimeStore() {
  const [data, setData] = useState<UniversalPersisted>(fresh);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setData(load());
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem(KEY, JSON.stringify(data));
    } catch {
      /* quota */
    }
  }, [data, ready]);

  const updatePerson = (person: PersonCapsule) => setData((d) => ({ ...d, person }));

  const updateSpace = (space: CollectiveSpace) =>
    setData((d) => ({ ...d, spaces: d.spaces.map((s) => (s.id === space.id ? space : s)) }));

  const setFormulas = (formulas: AimeFormula[]) => setData((d) => ({ ...d, formulas }));

  const pushTrace = (trace: UniversalPersisted["traces"][number]) =>
    setData((d) => ({ ...d, traces: [trace, ...d.traces].slice(0, 24) }));

  const resetDemo = () => {
    const next = fresh();
    setData(next);
  };

  const removeDocument = (id: string) =>
    setData((d) => ({ ...d, person: { ...d.person, documents: d.person.documents.filter((doc) => doc.id !== id) } }));

  const revokeShare = (docId: string, spaceId: string) =>
    setData((d) => ({
      ...d,
      person: {
        ...d.person,
        documents: d.person.documents.map((doc) =>
          doc.id === docId ? { ...doc, shareWithSpaceIds: doc.shareWithSpaceIds.filter((s) => s !== spaceId), version: doc.version + 1 } : doc
        ),
      },
    }));

  const addDocument = (doc: PersonDocument) =>
    setData((d) => ({ ...d, person: { ...d.person, documents: [doc, ...d.person.documents] } }));

  return {
    ready,
    data,
    updatePerson,
    updateSpace,
    setFormulas,
    pushTrace,
    resetDemo,
    removeDocument,
    revokeShare,
    addDocument,
  };
}
