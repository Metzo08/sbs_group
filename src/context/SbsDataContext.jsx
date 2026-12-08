import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import {
  SBS_COMPANY,
  SBS_KEY_FIGURES,
  SBS_DOMAINS,
  SBS_ORGANIZATION,
  SBS_OWN_CAPABILITIES,
  SBS_ECOSYSTEM_ENTITIES,
  SBS_PARTNERS,
  SBS_PROJECT_CATEGORIES,
  SBS_PROJECTS,
  SBS_WORK_TOOLS,
  SBS_OFFICE_SLIDES,
  SBS_STAFF_TEAM,
} from '../data/sbsData';

const INITIAL_STATE = {
  source: 'static-initial',
  loading: true,
  company: SBS_COMPANY,
  keyFigures: SBS_KEY_FIGURES,
  domains: SBS_DOMAINS,
  organization: SBS_ORGANIZATION,
  ownCapabilities: SBS_OWN_CAPABILITIES,
  entities: SBS_ECOSYSTEM_ENTITIES,
  partners: SBS_PARTNERS,
  projectCategories: SBS_PROJECT_CATEGORIES,
  projects: SBS_PROJECTS,
  workTools: SBS_WORK_TOOLS,
  officeSlides: SBS_OFFICE_SLIDES,
  staffTeam: SBS_STAFF_TEAM,
};

const SbsDataContext = createContext({
  ...INITIAL_STATE,
  refreshContent: async () => {},
});

export function SbsDataProvider({ children }) {
  const [data, setData] = useState(INITIAL_STATE);

  const refreshContent = useCallback(async () => {
    try {
      const res = await fetch('/api/content', { cache: 'no-store' });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = await res.json();
      if (json && json.ok) {
        setData({
          source: json.source || 'postgresql-17',
          loading: false,
          company: json.company || SBS_COMPANY,
          keyFigures: json.keyFigures || SBS_KEY_FIGURES,
          domains: json.domains || SBS_DOMAINS,
          organization: json.organization || SBS_ORGANIZATION,
          ownCapabilities: json.ownCapabilities || SBS_OWN_CAPABILITIES,
          entities: json.entities || SBS_ECOSYSTEM_ENTITIES,
          partners: json.partners || SBS_PARTNERS,
          projectCategories: json.projectCategories || SBS_PROJECT_CATEGORIES,
          projects: json.projects || SBS_PROJECTS,
          workTools: json.workTools || SBS_WORK_TOOLS,
          officeSlides: json.officeSlides || SBS_OFFICE_SLIDES,
          staffTeam: json.staffTeam || SBS_STAFF_TEAM,
        });
        return;
      }
    } catch {
      // Fallback silencieux sur les données initiales si l'API est hors-ligne
    }
    setData((prev) => ({ ...prev, loading: false }));
  }, []);

  useEffect(() => {
    refreshContent();
  }, [refreshContent]);

  return (
    <SbsDataContext.Provider value={{ ...data, refreshContent }}>
      {children}
    </SbsDataContext.Provider>
  );
}

export function useSbsData() {
  return useContext(SbsDataContext);
}
