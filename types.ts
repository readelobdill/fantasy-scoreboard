
export interface MedalStats {
  gold: number;
  silver: number;
  bronze: number;
}

export interface CountryMedals extends MedalStats {
  name: string;
}

export interface Team {
  id: string;
  name: string;
  countries: string[];
}

export interface TeamScore {
  team: Team;
  totalPoints: number;
  medalCount: MedalStats;
  countryBreakdown: CountryMedals[];
}

export interface GroundingSource {
  title?: string;
  uri?: string;
}

export interface MedalFetchResult {
  data: CountryMedals[];
  sources: GroundingSource[];
  eventName: string;
}
