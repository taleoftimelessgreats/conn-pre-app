import type { ModuleDef } from '../../engine/types';
import type { Cast } from './cast';
import { DataEngineeringStage } from './Stage';
import { applications, cost, cover, interviews, intro, journey, route } from './scenes/act1';
import { building, live } from './scenes/act2';
import { booking, database, insert, onboarding, update } from './scenes/act3';

/**
 * Module 01: Data Engineering.
 * To add a scene (e.g. SELECT, DELETE, an ETL pipeline): write a SceneDef that
 * says where the persistent cast stands per beat, add a Layer for anything
 * scene-only, and append it here. The engine handles navigation, beats,
 * replay, the index, and URL state.
 */
export const dataEngineering: ModuleDef<Cast> = {
  id: 'data-engineering',
  title: 'Data Engineering',
  subtitle: 'One ride across Hyderabad, from a missed interview to INSERT and UPDATE.',
  upcoming: ['SELECT · reading data back', 'DELETE · removing rows', 'JOINs · riders meet drivers', 'ETL pipelines · rides to dashboards'],
  scenes: [cover, intro, applications, interviews, route, journey, cost, building, live, onboarding, database, insert, booking, update],
  Stage: DataEngineeringStage,
};
