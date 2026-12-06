import { Response } from "express";
import { clerkClient } from "@clerk/express";

interface NewAccount {
  clerkId: string;
  name: string;
  email: string;
}

interface ClerkApiError {
  status: number;
  errors: { code: string; message: string; longMessage?: string }[];
}

function isClerkApiError(error: unknown): error is ClerkApiError {
  return (
    error instanceof Error &&
    "status" in error &&
    "errors" in error &&
    Array.isArray(error.errors)
  );
}

const REQUIRED_FIELDS = [
  "firstName",
  "lastName",
  "email",
  "username",
  "password",
] as const;

export function readText(body: unknown, key: string): string | undefined {
  const value = (body as Record<string, unknown> | undefined)?.[key];
  return typeof value === "string" && value.trim() ? value.trim() : undefined;
}

/**
 * Creates the Clerk login, then the MongoDB profile through `createProfile`.
 * If the profile cannot be saved, the Clerk login is removed again.
 */
export async function createAccount<T>(
  res: Response,
  body: unknown,
  publicMetadata: { role: "doctor" | "patient"; [key: string]: unknown },
  createProfile: (account: NewAccount) => Promise<T>
): Promise<void> {
  const missing = REQUIRED_FIELDS.filter((field) => !readText(body, field));
  if (missing.length > 0) {
    res
      .status(400)
      .json({ message: `Missing required fields: ${missing.join(", ")}` });
    return;
  }

  const firstName = readText(body, "firstName")!;
  const lastName = readText(body, "lastName")!;
  const email = readText(body, "email")!.toLowerCase();

  let clerkId: string;
  try {
    const user = await clerkClient.users.createUser({
      firstName,
      lastName,
      emailAddress: [email],
      username: readText(body, "username")!,
      // Not trimmed: spaces are valid in passwords
      password: (body as { password: string }).password,
      publicMetadata,
    });
    clerkId = user.id;
  } catch (error) {
    if (isClerkApiError(error)) {
      if (error.errors.some((e) => e.code === "form_identifier_exists")) {
        res.status(409).json({ message: "Email or username already in use" });
        return;
      }
      if (error.status === 400 || error.status === 422) {
        const details = error.errors.map((e) => e.longMessage ?? e.message);
        res.status(400).json({ message: details.join(" ") });
        return;
      }
    }
    console.error("Clerk user creation failed:", error);
    res.status(502).json({ message: "Could not create the login account" });
    return;
  }

  try {
    const profile = await createProfile({
      clerkId,
      name: `${firstName} ${lastName}`,
      email,
    });
    res.status(201).json(profile);
  } catch (error) {
    console.error("Profile creation failed, removing Clerk user:", error);
    try {
      await clerkClient.users.deleteUser(clerkId);
    } catch (cleanupError) {
      console.error(`Could not remove Clerk user ${clerkId}:`, cleanupError);
    }
    res.status(500).json({ message: "Server error" });
  }
}
