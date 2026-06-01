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
    const [ready, setReady] = useState(false);
    const [userDetail, setUserDetail] = useState(null);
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
                console.log(" User created", result.data);
                setReady(true);
            } catch (err) {
                console.error("Provider failed", err);
            }
        })();
    }, [isLoaded, user]);

    // Optionally render a loading UI while !ready or !isLoaded
    return (
        <UserDetailsContext.Provider value={{ user: user ?? null, details: userDetail }}>
            {children}
        </UserDetailsContext.Provider>
    );
}
