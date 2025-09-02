/**
 * WARNING: This file connects this app to Create's internal auth system. Do
 * not attempt to edit it. Do not import @auth/create or @auth/create
 * anywhere else or it may break. This is an internal package.
 */
import CreateAuth from "@auth/create";
import Credentials from "@auth/core/providers/credentials";

export const { auth } = CreateAuth({
  providers: [
    Credentials({
      credentials: {
        email: {
          label: "Email",
          type: "email",
        },
        password: {
          label: "Password",
          type: "password",
        },
      },
      authorize: async (credentials) => {
        if (!credentials?.email || !credentials?.password) {
          return null;
        }

        // For demo purposes, check against hardcoded demo accounts
        const demoAccounts = [
          {
            email: "alice@example.com",
            username: "alice",
            password: "password",
            id: "1",
            name: "Alice Demo",
          },
          {
            email: "bob@example.com",
            username: "bob",
            password: "password",
            id: "2",
            name: "Bob Demo",
          },
          {
            email: "carol@example.com",
            username: "carol",
            password: "password",
            id: "3",
            name: "Carol Demo",
          },
          {
            email: "readonly_alice@demo.com",
            username: "readonly_alice",
            password: "password",
            id: "4",
            name: "Alice Readonly",
          },
          {
            email: "readonly_bob@demo.com",
            username: "readonly_bob",
            password: "password",
            id: "5",
            name: "Bob Readonly",
          },
          {
            email: "readonly_carol@demo.com",
            username: "readonly_carol",
            password: "password",
            id: "6",
            name: "Carol Readonly",
          },
        ];

        const account = demoAccounts.find(
          (acc) =>
            (acc.email === credentials.email ||
              acc.username === credentials.email) &&
            acc.password === credentials.password,
        );

        if (account) {
          return {
            id: account.id,
            email: account.email,
            name: account.name,
          };
        }

        return null;
      },
    }),
  ],
  pages: {
    signIn: "/account/signin",
    signOut: "/account/logout",
  },
});
