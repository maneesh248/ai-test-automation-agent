"use client";

import React, { useEffect, useState } from "react";
import axios from "axios";
import { useUser } from "@clerk/nextjs"; // client‑side hook
import { UserDetailsContext } from "@/context/userDetailContex";

/**
 * Provider component runs on the client, fetches the signed‑in Clerk user
 * and creates a corresponding record in the Neon database via `/api/users`.
 */
export default function Provider({
    children,
}: Readonly<{ children: React.ReactNode }>) {

    const { user, isLoaded } = useUser(); // client‑side user data
    const [userDetail, setUserDetail] = useState<any>(null);

    useEffect(() => {
        // Wait until Clerk has finished loading the user state
        if (!isLoaded) return;
        (async () => {
            if (!user) {
                console.warn("Provider: No signed‑in user");
                return;
            }

            const payload = {
                name: user.firstName ?? "",
                email: user.primaryEmailAddress?.emailAddress ?? "",
            };

            // Guard against empty email (DB column is NOT NULL + UNIQUE)
            if (!payload.email) {
                console.error("Provider: Missing email, aborting request");
                return;
            }

            try {
                const result = await axios.post("/api/users", payload);
                // API returns either an array (new user) or an object (existing user)
                // Normalise to always have a single user object
                const dbUser = Array.isArray(result.data)
                    ? result.data[0]
                    : result.data;
                console.log("User synced:", dbUser);
                setUserDetail(dbUser);
            } catch (err) {
                console.error("Provider failed", err);
            }
        })();
    }, [isLoaded, user]);

    // Optionally render a loading UI while !ready or !isLoaded
    return (
        <UserDetailsContext.Provider value={{ user: user ?? null, details: userDetail, setDetails: setUserDetail }}>
            {children}
        </UserDetailsContext.Provider>
    );
}
