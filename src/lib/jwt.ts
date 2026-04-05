import { SignJWT, jwtVerify } from "jose";

export interface JWTPayload {
  sub: string; // salesperson id
  email: string;
  name: string;
  department: string;
  isManager: boolean;
}

const getSecret = () => {
  const secret = process.env.JWT_SECRET;
  if (!secret) throw new Error("JWT_SECRET is not set");
  return new TextEncoder().encode(secret);
};

export const TOKEN_EXPIRY_SECONDS = 86400;

export async function signToken(payload: JWTPayload): Promise<string> {
  return new SignJWT({ ...payload })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${TOKEN_EXPIRY_SECONDS}s`)
    .sign(getSecret());
}

export async function verifyToken(token: string): Promise<JWTPayload> {
  const { payload } = await jwtVerify(token, getSecret());
  return {
    sub: payload.sub as string,
    email: payload.email as string,
    name: payload.name as string,
    department: payload.department as string,
    isManager: payload.isManager as boolean,
  };
}
