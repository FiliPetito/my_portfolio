import firebase from 'firebase/compat/app';
import Timestamp = firebase.firestore.Timestamp;

export type EducationStatus = 'in_progress' | 'completed' | 'transferred' | 'not_completed';

export interface DurationModel {
  startDate: Timestamp;
  endDate?: Timestamp | null;
}

export interface Section {
  name: string;
  href: string;
}

export interface Experience extends DurationModel {
  address: string;
  companyName: string;
  description: string;
  role: string;
  activities?: string[]; // facoltativo: le esperienze già salvate non ce l'hanno
  skills: string[];
  isStage: boolean;
}

export interface Project extends DurationModel {
  name: string;
  description?: string | null;
  technologies: string[];
  href: string;
}

export interface Skill {
  type: string;
  elements: string[];
}

export interface EducationModel extends DurationModel {
  id: string;
  type: 'university' | 'high_school';
  institution: string;
  location: string;
  course: string;
  duration: DurationModel;
  status: EducationStatus;
  description?: string;
  projects?: string[];
}

export interface CertificationModel {
  name: string;
  issuer: string;
  date: Timestamp;
}

export interface ProfileContent {
  name: string;
  surname: string;
  email: string;
  phoneNumber: string;
  address: string;
  aboutMe?: string[] | null;
  sections?: Section[] | null;
  technologies?: string[] | null;
  experiences?: Experience[] | null;
  projects?: Project[] | null;
  skills?: Skill[] | null;
  education?: EducationModel[] | null;
  certification?: CertificationModel[] | null;
  site: string;
}
