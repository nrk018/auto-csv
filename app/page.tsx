"use client";
import Image from "next/image";
import { Tabs } from "@/components/ui/Tabs";
import { LeaderboardTab } from "@/components/LeaderboardTab";

export default function Home() {
  return (
    <div className="min-h-screen w-full bg-background text-foreground">
      <section className="container mx-auto px-6 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-10 items-center">
          <div className="flex justify-center md:justify-start">
            <Image
              src="/logo.png"
              alt="AUTO CSV File Generator logo"
              width={240}
              height={240}
              className="object-contain"
            />
          </div>
          <div>
            <h1 className="text-4xl md:text-5xl font-bold tracking-tight">AUTO CSV File Generator</h1>
            <p className="mt-4 text-lg text-black/70 dark:text-white/70">
              Easily generate and export leaderboard CSV files for your Supabase database —
              designed for quick updates and perfect data structure.
            </p>
          </div>
        </div>
      </section>

      <section className="container mx-auto px-6 pb-24">
        <Tabs
          tabs={[
            { id: "individuals", label: "Individuals" },
            { id: "teams", label: "Teams" },
            { id: "domains", label: "Domains" },
            { id: "less-ai", label: "Less AI" },
          ]}
        >
          <div data-tab="individuals">
            <LeaderboardTab
              title="Individuals"
              fileName="leaderboard_individuals.csv"
              headers={["rank", "name", "team", "domain", "points"]}
              integerFields={["rank", "points"]}
            />
          </div>
          <div data-tab="teams">
            <LeaderboardTab
              title="Teams"
              fileName="leaderboard_teams.csv"
              headers={["rank", "teamName", "domain", "project", "points"]}
              integerFields={["rank", "points"]}
            />
          </div>
          <div data-tab="domains">
            <LeaderboardTab
              title="Domains"
              fileName="leaderboard_domains.csv"
              headers={["rank", "domain", "totalPoints"]}
              integerFields={["rank", "totalPoints"]}
            />
          </div>
          <div data-tab="less-ai">
            <LeaderboardTab
              title="Less AI"
              fileName="leaderboard_less_ai.csv"
              headers={["rank", "name", "team", "points"]}
              integerFields={["rank", "points"]}
            />
          </div>
        </Tabs>
      </section>
    </div>
  );
}
