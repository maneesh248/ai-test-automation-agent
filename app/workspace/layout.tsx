"use client";

import WorkspaceHeader from "@/components/custom/WorkspaceHeader";
import React from "react";

type WorkspaceLayoutProps = {
    children: React.ReactNode;
};

export default function WorkspaceLayout({ children }: WorkspaceLayoutProps) {
    return <div>
        <WorkspaceHeader />
        {children}</div>;
}
