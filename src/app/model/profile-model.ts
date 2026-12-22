export interface Section {
  name: string;
  href: string;
}

export interface ProfileContent {
  name: string;
  surname: string;
  email: string;
  phoneNumber: string;
  address: string;
  aboutMe: string[];
  sections: Section[];
  technologies: string[];
}

