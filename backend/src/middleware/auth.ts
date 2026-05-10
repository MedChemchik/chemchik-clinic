import { Request, Response, NextFunction } from "express";
import { getAuth, clerkClient } from "@clerk/express";

export type Role = "doctor" | "patient";

export interface AuthUser {
  clerkId: string;
  role: Role;
  name: string;
  email: string;
  specialty?: string;
  familyDoctorClerkId?: string;
}

export interface AuthenticatedRequest extends Request {
  user?: AuthUser;
}

function readString(source: unknown, key: string): string | undefined {
  if (source && typeof source === "object" && key in source) {
    const value = (source as Record<string, unknown>)[key];
    return typeof value === "string" ? value : undefined;
  }
  return undefined;
}

export async function requireAuth(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  const { userId } = getAuth(req);
  if (!userId) {
    res.status(401).json({ message: "Unauthorized" });
    return;
  }

  try {
    const user = await clerkClient.users.getUser(userId);

    const publicRole = readString(user.publicMetadata, "role");
    const unsafeRole = readString(user.unsafeMetadata, "role");
    const rawRole = (publicRole ?? unsafeRole ?? "").toLowerCase();
    const role: Role = rawRole === "doctor" ? "doctor" : "patient";

    const email = user.primaryEmailAddress?.emailAddress ?? "";
    const name =
      user.fullName?.trim() ||
      [user.firstName, user.lastName].filter(Boolean).join(" ").trim() ||
      email;

    const specialty =
      readString(user.publicMetadata, "specialty") ??
      readString(user.unsafeMetadata, "specialty");
    const familyDoctorClerkId =
      readString(user.publicMetadata, "familyDoctorClerkId") ??
      readString(user.unsafeMetadata, "familyDoctorClerkId");

    req.user = {
      clerkId: userId,
      role,
      name,
      email,
      specialty,
      familyDoctorClerkId,
    };
    next();
  } catch (error) {
    res.status(401).json({ message: "Unauthorized" });
  }
}

export function requireRole(role: Role) {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
    if (req.user?.role !== role) {
      res.status(403).json({ message: "Forbidden" });
      return;
    }
    next();
  };
}
