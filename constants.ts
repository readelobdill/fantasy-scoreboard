
import { Team } from './types';

export const FANTASY_TEAMS: Team[] = [
  { id: '1', name: 'Adam & Alex', countries: ['Canada', 'Slovenia', 'New Zealand', 'Estonia', 'Albania'] },
  { id: '2', name: 'Nate & Kari', countries: ['China', 'South Korea', 'Hungary', 'Belgium', 'Latvia'] },
  { id: '3', name: 'Dan & Liz', countries: ['Sweden', 'Finland', 'Spain', 'Bulgaria', 'Kazakhstan'] },
  { id: '4', name: 'Bryan & Michaela', countries: ['Italy', 'Switzerland', 'Australia', 'Slovakia', 'Brazil'] },
  { id: '5', name: 'Tyler & Kim', countries: ['Japan', 'Austria', 'Great Britain', 'Poland', 'Denmark'] },
  { id: '6', name: 'Reade & Olivia', countries: ['France', 'Netherlands', 'Ukraine', 'Czechia', 'Jamaica'] }
];

export const POINT_VALUES = {
  GOLD: 5,
  SILVER: 3,
  BRONZE: 1
};

export const ALL_UNIQUE_COUNTRIES = Array.from(
  new Set(FANTASY_TEAMS.flatMap(team => team.countries))
);
