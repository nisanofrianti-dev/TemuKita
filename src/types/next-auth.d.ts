import { DefaultSession } from "next-auth";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      role: "USER" | "ADMIN";
      nimNip: string;
      faculty: string;
      studyProgram: string;
    } & DefaultSession["user"];
  }

  interface User {
    role: "USER" | "ADMIN";
    nimNip: string;
    faculty: string;
    studyProgram: string;
  }
}

