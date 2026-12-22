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
  about_me: string;
  sections: Section[];
  technologies: string[];
}

